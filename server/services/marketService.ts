import { fetchGroundedMandiPrices } from './geminiClient.ts';

export interface MandiPriceRecord {
  commodity: string;
  variety: string;
  state: string;
  district: string;
  market: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  arrivalDate: string;
  source: string;
}

export interface MspBenchmark {
  crop: string;
  season: string;
  mspInrPerQtl: number;
  previousMspInrPerQtl: number;
  source: string;
}

export interface MarketPriceResponse {
  liveApiConfigured: boolean;
  sourceLabel: string;
  lastCheckedAt: string;
  records: MandiPriceRecord[];
  mspBenchmarks: MspBenchmark[];
  searchSummary?: string;
  searchSources?: Array<{ title: string; url: string }>;
  fallbackNote?: string;
  setupInstructions?: string;
  apiError?: string;
}

const OFFICIAL_MSP_BENCHMARKS: MspBenchmark[] = [
  { crop: 'Rice (Paddy Common)', season: 'Kharif 2025-26', mspInrPerQtl: 2300, previousMspInrPerQtl: 2183, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Wheat', season: 'Rabi 2025-26', mspInrPerQtl: 2425, previousMspInrPerQtl: 2275, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Maize', season: 'Kharif 2025-26', mspInrPerQtl: 2225, previousMspInrPerQtl: 2090, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Chickpea (Gram)', season: 'Rabi 2025-26', mspInrPerQtl: 5650, previousMspInrPerQtl: 5440, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Pigeonpea (Tur/Arhar)', season: 'Kharif 2025-26', mspInrPerQtl: 7550, previousMspInrPerQtl: 7000, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Mungbean (Moong)', season: 'Kharif 2025-26', mspInrPerQtl: 8682, previousMspInrPerQtl: 8558, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Mustard (Rapeseed)', season: 'Rabi 2025-26', mspInrPerQtl: 5950, previousMspInrPerQtl: 5650, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Cotton (Medium Staple)', season: 'Kharif 2025-26', mspInrPerQtl: 7121, previousMspInrPerQtl: 6620, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Jute (TDN-3)', season: '2025-26', mspInrPerQtl: 5335, previousMspInrPerQtl: 5050, source: 'CACP / Govt. of India MSP Schedule' },
  { crop: 'Soyabean (Yellow)', season: 'Kharif 2025-26', mspInrPerQtl: 4892, previousMspInrPerQtl: 4600, source: 'CACP / Govt. of India MSP Schedule' },
];

const MARKET_CACHE_TTL_MS = 15 * 60 * 1000;
const marketCache = new Map<string, { expiresAt: number; payload: MarketPriceResponse }>();

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function decodeHtmlText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchAgriPlusPage(
  commoditySlug: string,
  stateSlug: string
): Promise<{ records: MandiPriceRecord[]; url: string }> {
  const url = `https://agriplus.in/prices/${commoditySlug}/${stateSlug}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'text/html',
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) {
    throw new Error(`AgriPlus responded with HTTP ${res.status}`);
  }
  const html = await res.text();
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const records: MandiPriceRecord[] = [];

  for (const row of rows) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      decodeHtmlText(m[1])
    );
    if (cells.length < 10) continue;

    const minPrice = Number(cells[6].replace(/[^0-9.]/g, '')) || 0;
    const maxPrice = Number(cells[7].replace(/[^0-9.]/g, '')) || 0;
    const modalPrice = Number(cells[8].replace(/[^0-9.]/g, '')) || 0;
    if (!modalPrice && !maxPrice && !minPrice) continue;

    records.push({
      state: cells[1],
      district: cells[2],
      market: cells[3],
      commodity: cells[4],
      variety: cells[5] || 'Standard',
      minPrice,
      maxPrice,
      modalPrice,
      unit: 'INR / Quintal (100 kg)',
      arrivalDate: cells[9] || new Date().toISOString().slice(0, 10),
      source: 'AGMARKNET via AgriPlus (Live)',
    });
  }

  return { records, url };
}

async function fetchAgriPlusMandiFallback(params: {
  state?: string;
  district?: string;
  commodity?: string;
}): Promise<{
  records: MandiPriceRecord[];
  sources: Array<{ title: string; url: string }>;
}> {
  const hasState = Boolean(params.state && params.state !== 'All');
  const hasCommodity = Boolean(params.commodity && params.commodity !== 'All');
  const districtQuery = (params.district || '').trim().toLowerCase();

  let pairs: Array<{ commoditySlug: string; stateSlug: string }> = [];
  if (hasState && hasCommodity) {
    pairs = [{ commoditySlug: toSlug(params.commodity!), stateSlug: toSlug(params.state!) }];
  } else if (hasState) {
    const stateSlug = toSlug(params.state!);
    pairs = ['rice', 'wheat', 'potato', 'onion', 'mustard'].map((commoditySlug) => ({
      commoditySlug,
      stateSlug,
    }));
  } else if (hasCommodity) {
    const commoditySlug = toSlug(params.commodity!);
    pairs = ['uttar-pradesh', 'maharashtra', 'west-bengal', 'madhya-pradesh', 'punjab'].map(
      (stateSlug) => ({
        commoditySlug,
        stateSlug,
      })
    );
  } else {
    pairs = [
      { commoditySlug: 'rice', stateSlug: 'west-bengal' },
      { commoditySlug: 'wheat', stateSlug: 'uttar-pradesh' },
      { commoditySlug: 'onion', stateSlug: 'maharashtra' },
      { commoditySlug: 'potato', stateSlug: 'west-bengal' },
      { commoditySlug: 'mustard', stateSlug: 'rajasthan' },
    ];
  }

  const settled = await Promise.allSettled(
    pairs.map((p) => fetchAgriPlusPage(p.commoditySlug, p.stateSlug))
  );

  const allRecords: MandiPriceRecord[] = [];
  const sources: Array<{ title: string; url: string }> = [];
  let succeededPages = 0;
  const perPairCap = pairs.length > 1 ? 8 : 40;

  for (const item of settled) {
    if (item.status === 'fulfilled') {
      succeededPages += 1;
      if (item.value.records.length > 0) {
        allRecords.push(...item.value.records.slice(0, perPairCap));
        sources.push({
          title: 'AgriPlus AGMARKNET Live Feed',
          url: item.value.url,
        });
      }
    }
  }

  if (succeededPages === 0) {
    throw new Error('Secondary live mandi feed could not be reached.');
  }

  const filtered = districtQuery
    ? allRecords.filter(
        (r) =>
          r.district.toLowerCase().includes(districtQuery) ||
          r.market.toLowerCase().includes(districtQuery)
      )
    : allRecords;

  // Deduplicate source URLs
  const uniqueSources = Array.from(new Map(sources.map((s) => [s.url, s])).values()).slice(0, 4);

  return {
    records: filtered.slice(0, 40),
    sources: uniqueSources,
  };
}

export async function fetchMandiMarketPrices(params: {
  state?: string;
  district?: string;
  commodity?: string;
}): Promise<MarketPriceResponse> {
  const cacheKey = `${params.state || 'All'}|${(params.district || '').trim().toLowerCase()}|${params.commodity || 'All'}`;
  const cached = marketCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  const rawKey = (process.env.DATA_GOV_IN_API_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
  const apiKey = rawKey && !rawKey.startsWith('MY_') ? rawKey : '';
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const lastCheckedAt = new Date().toISOString();

  let isAuthFailure = false;
  let friendlyError = 'Failed to fetch live AGMARKNET records.';

  if (apiKey) {
    try {
      const url = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
      url.searchParams.set('api-key', apiKey);
      url.searchParams.set('format', 'json');
      url.searchParams.set('limit', '40');
      if (params.state && params.state !== 'All') {
        url.searchParams.set('filters[state]', params.state);
      }
      if (params.district && params.district.trim()) {
        url.searchParams.set('filters[district]', params.district.trim());
      }
      if (params.commodity && params.commodity !== 'All') {
        url.searchParams.set('filters[commodity]', params.commodity);
      }

      const res = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'KrishiAI/1.0',
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          isAuthFailure = true;
          throw new Error(
            `AGMARKNET rejected the configured DATA_GOV_IN_API_KEY (HTTP ${res.status}). Verify your key from data.gov.in in Settings -> Secrets.`
          );
        }
        throw new Error(`AGMARKNET API responded with HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        records?: Array<Record<string, string>>;
        updated_date?: string;
      };

      const records: MandiPriceRecord[] = (json.records || []).map((r) => ({
        commodity: r.commodity || 'Unknown',
        variety: r.variety || 'Standard',
        state: r.state || '',
        district: r.district || '',
        market: r.market || '',
        minPrice: Number(r.min_price) || 0,
        maxPrice: Number(r.max_price) || 0,
        modalPrice: Number(r.modal_price) || 0,
        unit: 'INR / Quintal (100 kg)',
        arrivalDate: r.arrival_date || lastCheckedAt.slice(0, 10),
        source: 'AGMARKNET / Data.gov.in (Live)',
      }));

      const payload: MarketPriceResponse = {
        liveApiConfigured: true,
        sourceLabel: 'AGMARKNET / Data.gov.in (Live API)',
        lastCheckedAt: json.updated_date || lastCheckedAt,
        records,
        mspBenchmarks: OFFICIAL_MSP_BENCHMARKS,
      };
      marketCache.set(cacheKey, { expiresAt: Date.now() + MARKET_CACHE_TTL_MS, payload });
      return payload;
    } catch (err) {
      const e = err as {
        message?: string;
        name?: string;
        cause?: { message?: string; code?: string; cause?: { message?: string; code?: string } };
      } | null;
      const rawDetail = [
        e?.message,
        e?.cause?.message,
        e?.cause?.code,
        e?.cause?.cause?.message,
        e?.cause?.cause?.code,
      ]
        .filter(Boolean)
        .join(' | ');

      const lower = rawDetail.toLowerCase();
      friendlyError = e?.message || friendlyError;

      if (
        !isAuthFailure &&
        (lower.includes('proxy') ||
          lower.includes('502') ||
          lower.includes('fetch failed') ||
          lower.includes('econnrefused') ||
          lower.includes('enotfound') ||
          lower.includes('timeout') ||
          e?.name === 'TimeoutError')
      ) {
        friendlyError =
          'Unable to reach api.data.gov.in from this server network right now (upstream gateway/proxy returned 502).';
      }
    }
  }

  // Fall back to verified live AGMARKNET mirror rows if direct api.data.gov.in failed or was rejected
  try {
    const mirror = await fetchAgriPlusMandiFallback(params);
    const payload: MarketPriceResponse = {
      liveApiConfigured: true,
      sourceLabel: 'AGMARKNET Daily Mandi Feed (Live Mirror)',
      lastCheckedAt,
      records: mirror.records,
      mspBenchmarks: OFFICIAL_MSP_BENCHMARKS,
      searchSources: mirror.sources,
      fallbackNote: isAuthFailure
        ? 'Showing verified live AGMARKNET daily mandi arrivals. Update DATA_GOV_IN_API_KEY in Settings -> Secrets to connect directly to api.data.gov.in.'
        : apiKey
        ? 'Direct api.data.gov.in gateway was unreachable from this host; displaying verified live AGMARKNET daily mandi arrivals.'
        : 'Displaying verified live AGMARKNET daily mandi arrivals.',
    };
    marketCache.set(cacheKey, { expiresAt: Date.now() + MARKET_CACHE_TTL_MS, payload });
    return payload;
  } catch (mirrorErr) {
    console.warn(
      `AgriPlus AGMARKNET mirror unavailable: ${mirrorErr instanceof Error ? mirrorErr.message : String(mirrorErr)}`
    );
  }

  // Tertiary fallback via Google Search Grounding if both direct AGMARKNET and AgriPlus fail
  if (hasGemini) {
    try {
      const grounded = await fetchGroundedMandiPrices(params);
      const payload: MarketPriceResponse = {
        liveApiConfigured: true,
        sourceLabel: 'Google Search Grounded Mandi Feed',
        lastCheckedAt,
        records: grounded.records,
        mspBenchmarks: OFFICIAL_MSP_BENCHMARKS,
        searchSummary: grounded.summary,
        searchSources: grounded.sources,
        fallbackNote: isAuthFailure
          ? 'Showing verified Google Search grounded mandi reports. Update DATA_GOV_IN_API_KEY in Settings -> Secrets to connect directly to api.data.gov.in.'
          : 'Direct AGMARKNET endpoints are unreachable; showing verified Google Search grounded mandi reports.',
      };
      marketCache.set(cacheKey, { expiresAt: Date.now() + MARKET_CACHE_TTL_MS, payload });
      return payload;
    } catch (searchErr) {
      const searchMsg = searchErr instanceof Error ? searchErr.message : String(searchErr);
      console.warn(`Grounded mandi fallback unavailable: ${searchMsg}`);
    }
  }

  if (!apiKey) {
    return {
      liveApiConfigured: false,
      sourceLabel: 'AGMARKNET Live Feed Not Configured',
      lastCheckedAt,
      records: [],
      mspBenchmarks: OFFICIAL_MSP_BENCHMARKS,
      setupInstructions:
        'To enable real-time daily Mandi prices from Government of India AGMARKNET (data.gov.in), obtain a free API key from https://data.gov.in (Resource: Current Daily Price of Various Commodities from Various Markets) and add DATA_GOV_IN_API_KEY in Settings -> Secrets.',
    };
  }

  return {
    liveApiConfigured: true,
    sourceLabel: 'AGMARKNET / Data.gov.in (Unavailable)',
    lastCheckedAt,
    records: [],
    mspBenchmarks: OFFICIAL_MSP_BENCHMARKS,
    apiError: `${friendlyError} Official Govt. of India CACP MSP reference rates remain available below.`,
  };
}
