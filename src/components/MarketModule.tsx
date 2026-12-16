import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Store,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../contexts/AppContext';
import { saveMarketFavorite } from '../lib/firestoreService';
import { INDIAN_STATES_DISTRICTS } from '../lib/indianAgroData';

interface MandiRecord {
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

interface MspBenchmark {
  crop: string;
  season: string;
  mspInrPerQtl: number;
  previousMspInrPerQtl: number;
  source: string;
}

interface MarketApiResponse {
  liveApiConfigured: boolean;
  sourceLabel: string;
  lastCheckedAt: string;
  records: MandiRecord[];
  mspBenchmarks: MspBenchmark[];
  searchSummary?: string;
  searchSources?: Array<{ title: string; url: string }>;
  fallbackNote?: string;
  setupInstructions?: string;
  apiError?: string;
}

export function MarketModule() {
  const {
    firebaseUser,
    isGuest,
    userProfile,
    marketFavorites,
    refreshUserData,
    notify,
  } = useApp();

  const [stateFilter, setStateFilter] = useState(userProfile?.state || 'All');
  const [districtFilter, setDistrictFilter] = useState('');
  const [commodityFilter, setCommodityFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MarketApiResponse | null>(null);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (stateFilter !== 'All') qs.set('state', stateFilter);
      if (districtFilter.trim()) qs.set('district', districtFilter.trim());
      if (commodityFilter !== 'All') qs.set('commodity', commodityFilter);
      const res = await fetch(`/api/market/prices?${qs.toString()}`);
      const json = await res.json();
      setData(json as MarketApiResponse);
    } catch {
      notify('error', 'Could not reach market service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveFavorite = async (kind: 'crop' | 'market', name: string, targetPrice = 0) => {
    if (!firebaseUser || isGuest) {
      notify('info', 'Sign in to save favourite crops and markets.');
      return;
    }
    await saveMarketFavorite(firebaseUser.uid, {
      kind,
      name,
      state: stateFilter === 'All' ? '' : stateFilter,
      district: districtFilter,
      targetPrice,
    });
    await refreshUserData();
    notify('success', `Saved ${name} to favourites.`);
  };

  const commodities = ['All', 'Rice', 'Wheat', 'Maize', 'Potato', 'Tomato', 'Onion', 'Mustard', 'Cotton'];

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
          AGMARKNET Mandi Integration &amp; Official Govt. MSP Reference
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">Agricultural Market Prices</h1>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadMarketData();
        }}
        className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium mb-1">Crop / Commodity</label>
          <select
            value={commodityFilter}
            onChange={(e) => setCommodityFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
          >
            {commodities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
          >
            <option value="All">All States</option>
            {Object.keys(INDIAN_STATES_DISTRICTS).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">District / Nearby Market</label>
          <input
            type="text"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder="e.g. Hooghly, Nashik"
            className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="min-h-[40px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Fetch Prices
        </button>
      </form>

      {data && !data.liveApiConfigured && (
        <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 p-6 space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
            <Info className="w-5 h-5 shrink-0" />
            Live AGMARKNET Mandi API Not Configured
          </div>
          <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
            {data.setupInstructions}
          </p>
          <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
            KrishiAI does not fabricate live Mandi prices when the external API key is absent. Below is the verified Government of India MSP Reference Schedule (non-live static policy rates) for planning.
          </p>
        </div>
      )}

      {data?.apiError && (
        <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Live AGMARKNET Feed Temporarily Unavailable
            </div>
            <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
              {data.apiError}
            </p>
          </div>
          <button
            type="button"
            onClick={loadMarketData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 dark:bg-amber-200/15 dark:hover:bg-amber-200/25 text-amber-950 dark:text-amber-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Retry Live Feed
          </button>
        </div>
      )}

      {/* Live AGMARKNET or Grounded Mandi Prices */}
      {data && data.liveApiConfigured && !data.apiError && (
        <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Store className="w-5 h-5 text-[#16a34a]" />
              Live Mandi Prices ({data.sourceLabel})
            </h2>
            <span className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
              Last updated: {new Date(data.lastCheckedAt).toLocaleString('en-IN')}
            </span>
          </div>

          {data.fallbackNote && (
            <div className="flex items-start gap-2 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 px-3.5 py-2.5 text-xs text-emerald-950/75 dark:text-emerald-100/75">
              <Info className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5" />
              <span>{data.fallbackNote}</span>
            </div>
          )}

          {data.searchSummary && (
            <div className="text-sm text-emerald-950/90 dark:text-emerald-50/90 leading-relaxed whitespace-pre-line">
              {data.searchSummary}
            </div>
          )}

          {data.searchSources && data.searchSources.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-emerald-950/65 dark:text-emerald-100/65">
                Sources:
              </span>
              {data.searchSources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f0f7f1] dark:bg-[#163d28] hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-medium text-[#14532d] dark:text-emerald-200 transition-colors"
                >
                  <span className="truncate max-w-[200px]">{src.title}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ))}
            </div>
          )}

          {data.records.length === 0 ? (
            !data.searchSummary && (
              <p className="text-sm text-emerald-950/70 dark:text-emerald-100/70">
                No live records matched your current filter. Try clearing the district or selecting All States.
              </p>
            )
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="border-b border-emerald-900/10 dark:border-emerald-200/10 text-xs text-emerald-950/60 dark:text-emerald-100/60">
                    <th className="py-2.5 pr-4">Commodity</th>
                    <th className="py-2.5 pr-4">Market &amp; District</th>
                    <th className="py-2.5 pr-4 text-right">Min (₹/Qtl)</th>
                    <th className="py-2.5 pr-4 text-right">Max (₹/Qtl)</th>
                    <th className="py-2.5 pr-4 text-right">Modal (₹/Qtl)</th>
                    <th className="py-2.5 pr-4">Arrival</th>
                    <th className="py-2.5 text-right">Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                  {data.records.map((r, idx) => (
                    <tr key={`${r.market}-${r.commodity}-${idx}`}>
                      <td className="py-3 pr-4 font-semibold">
                        {r.commodity} <span className="text-xs font-normal opacity-70">({r.variety})</span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#16a34a]" /> {r.market}
                        </div>
                        <div className="text-xs opacity-70">{r.district}, {r.state}</div>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">₹{r.minPrice}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">₹{r.maxPrice}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-bold text-[#15803d] dark:text-emerald-300">
                        ₹{r.modalPrice}
                      </td>
                      <td className="py-3 pr-4 text-xs tabular-nums">{r.arrivalDate}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleSaveFavorite('market', `${r.market} — ${r.commodity}`, r.modalPrice)}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-[#163d28]"
                          title="Save market"
                        >
                          <BookmarkPlus className="w-4 h-4 text-[#15803d] dark:text-emerald-300" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Official MSP Reference Comparison Chart & Table */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#16a34a]" />
                  Govt. MSP Reference Schedule (Non-Live Policy Benchmark)
                </h2>
                <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                  Source: CACP / Government of India Minimum Support Price (INR per Quintal / 100 kg)
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.mspBenchmarks.slice(0, 7)}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="crop" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="previousMspInrPerQtl" name="Previous MSP (₹/Qtl)" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="mspInrPerQtl" name="2025-26 MSP (₹/Qtl)" fill="#16a34a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-emerald-900/10 dark:border-emerald-200/10 text-emerald-950/60 dark:text-emerald-100/60">
                    <th className="py-2 pr-3">Crop</th>
                    <th className="py-2 pr-3">Season</th>
                    <th className="py-2 pr-3 text-right">Prev MSP</th>
                    <th className="py-2 pr-3 text-right">Current MSP</th>
                    <th className="py-2 text-right">Track</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                  {data.mspBenchmarks.map((m) => (
                    <tr key={m.crop}>
                      <td className="py-2.5 pr-3 font-semibold">{m.crop}</td>
                      <td className="py-2.5 pr-3">{m.season}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">₹{m.previousMspInrPerQtl}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums font-bold text-[#15803d] dark:text-emerald-300">
                        ₹{m.mspInrPerQtl}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => handleSaveFavorite('crop', m.crop, m.mspInrPerQtl)}
                          className="text-xs font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <h3 className="text-lg font-bold">Saved Favourite Crops &amp; Mandis</h3>
            {isGuest ? (
              <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                Sign in to save favourite crops, local mandis, and target price alerts.
              </p>
            ) : marketFavorites.length === 0 ? (
              <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                Click Save next to any crop or live mandi row to track it here.
              </p>
            ) : (
              <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                {marketFavorites.map((fav) => (
                  <div key={fav.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold">{fav.name}</div>
                      <div className="opacity-70 capitalize">
                        {fav.kind} {fav.state ? `· ${fav.state}` : ''}
                      </div>
                    </div>
                    {fav.targetPrice > 0 && (
                      <span className="tabular-nums font-bold text-[#15803d] dark:text-emerald-300">
                        ₹{fav.targetPrice}/Qtl
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
