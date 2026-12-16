import { GoogleGenAI } from '@google/genai';

export class GeminiRateLimitError extends Error {
  readonly status = 429;
  readonly code = 'RATE_LIMIT';
  readonly retryAfter?: string;

  constructor(message: string, retryAfter?: string) {
    super(message);
    this.name = 'GeminiRateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class GeminiConfigError extends Error {
  readonly status = 400;
  readonly code = 'API_KEY_ISSUE';

  constructor(message: string) {
    super(message);
    this.name = 'GeminiConfigError';
  }
}

function getErrorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

export function isRateLimitError(err: unknown): boolean {
  if (err instanceof GeminiRateLimitError) return true;
  const anyErr = err as { status?: number; statusCode?: number; code?: string | number; message?: string } | null;
  if (anyErr?.status === 429 || anyErr?.statusCode === 429 || anyErr?.code === 'too_many_requests') {
    return true;
  }
  const msg = getErrorText(err).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('too_many_requests') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota')
  );
}

function extractRetryHint(err: unknown): string | undefined {
  const msg = getErrorText(err);
  const match = msg.match(/retry in\s+([0-9hms.\s]+)/i);
  return match?.[1]?.trim();
}

function isAuthOrKeyError(err: unknown): boolean {
  const anyErr = err as { status?: number; statusCode?: number } | null;
  if (anyErr?.status === 401 || anyErr?.status === 403) return true;
  const msg = getErrorText(err).toLowerCase();
  return msg.includes('api_key_invalid') || msg.includes('permission_denied') || msg.includes('api key not valid');
}

function extractJsonObject<T>(rawText: string | undefined): T {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    throw new Error('AI model returned an empty response.');
  }
  const cleaned = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('AI response could not be parsed as structured JSON.');
  }
}

function isTransientOrUnavailableError(err: unknown): boolean {
  const anyErr = err as { status?: number; statusCode?: number; code?: string | number } | null;
  if (
    anyErr?.status === 500 ||
    anyErr?.status === 502 ||
    anyErr?.status === 503 ||
    anyErr?.status === 504 ||
    anyErr?.statusCode === 500 ||
    anyErr?.statusCode === 502 ||
    anyErr?.statusCode === 503 ||
    anyErr?.statusCode === 504
  ) {
    return true;
  }
  const msg = getErrorText(err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('try again later') ||
    msg.includes('temporarily') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed')
  );
}

export class GeminiUnavailableError extends Error {
  readonly status = 503;
  readonly code = 'SERVICE_UNAVAILABLE';

  constructor(message: string) {
    super(message);
    this.name = 'GeminiUnavailableError';
  }
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiConfigError('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

type SupportedGeminiModel = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';

async function runInteractionWithFallback<T>(
  models: SupportedGeminiModel[],
  invoke: (ai: GoogleGenAI, model: SupportedGeminiModel) => Promise<T>
): Promise<T> {
  const ai = getGeminiClient();
  let lastRateLimitErr: unknown = null;
  let lastTransientErr: unknown = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      return await invoke(ai, model);
    } catch (err) {
      if (isAuthOrKeyError(err)) {
        throw new GeminiConfigError(
          'Your Gemini API key could not be authenticated. Please check or update it in Settings > Secrets.'
        );
      }
      if (isRateLimitError(err)) {
        lastRateLimitErr = err;
        continue;
      }
      if (isTransientOrUnavailableError(err)) {
        lastTransientErr = err;
        continue;
      }
      throw err;
    }
  }

  if (lastTransientErr && !lastRateLimitErr) {
    throw new GeminiUnavailableError(
      'AI analysis service is temporarily busy. Please try again in a few moments.'
    );
  }

  const retryHint = extractRetryHint(lastRateLimitErr);
  throw new GeminiRateLimitError(
    `Gemini Free Tier daily request quota was reached${
      retryHint ? ` (retry in ~${retryHint})` : ''
    }. Please retry later or select a billing-enabled API key in Settings > Secrets.`,
    retryHint
  );
}

export async function generateCropAgronomyInsights(params: {
  topCrops: string[];
  soilType: string;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  state: string;
  district: string;
  season: string;
  language: string;
}): Promise<{ summary: string; cropGuides: Record<string, string> }> {
  const langLabel = params.language === 'hi' ? 'Hindi' : params.language === 'bn' ? 'Bengali' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
        system_instruction: `You are an expert Indian agronomist for KrishiAI. Respond in ${langLabel}. Provide practical, concise, accurate crop growing advice grounded strictly in the soil and climate numbers provided. Label yield and profit expectations as estimates.`,
      input: `ML model selected top crops: ${params.topCrops.join(', ')}.
Location: ${params.district || 'India'}, ${params.state || 'India'}. Season: ${params.season}.
Soil: ${params.soilType}, pH ${params.soilPh}, N=${params.nitrogen} kg/ha, P=${params.phosphorus} kg/ha, K=${params.potassium} kg/ha.
Weather: Temp=${params.temperature}°C, Humidity=${params.humidity}%, Rainfall=${params.rainfall}mm.
Give an overall 2-sentence soil & season summary, plus a concise 2-sentence actionable growing guide (land prep, seed rate/spacing, key risk) for each of the top crops.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            guides: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  cropName: { type: 'string' },
                  guide: { type: 'string' },
                },
                required: ['cropName', 'guide'],
              },
            },
          },
          required: ['summary', 'guides'],
        },
      },
    })
  );

  const parsed = extractJsonObject<{
    summary?: string;
    guides?: Array<{ cropName: string; guide: string }>;
  }>(interaction.output_text);
  const cropGuides: Record<string, string> = {};
  for (const g of parsed.guides || []) {
    cropGuides[g.cropName] = g.guide;
  }
  return {
    summary: parsed.summary || 'Recommendations ranked using Gaussian Naive Bayes agronomic scoring.',
    cropGuides,
  };
}

export interface DiseaseAnalysisResult {
  isPlantLeaf: boolean;
  isImageClear: boolean;
  warningMessage: string;
  cropType: string;
  status: 'healthy' | 'infected' | 'unclear';
  diseaseName: string;
  confidence: number;
  severity: string;
  symptoms: string[];
  causes: string[];
  organicTreatments: string[];
  chemicalTreatments: string[];
  prevention: string[];
  careInstructions: string;
}

export async function analyzePlantDiseaseImage(params: {
  base64Data: string;
  mimeType: string;
  cropHint?: string;
  language: string;
}): Promise<DiseaseAnalysisResult> {
  const langLabel = params.language === 'hi' ? 'Hindi' : params.language === 'bn' ? 'Bengali' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
        system_instruction: `You are an expert agricultural plant pathologist for KrishiAI. Respond in ${langLabel}.
CRITICAL HONESTY RULES:
1. First verify whether the uploaded photo clearly shows a plant leaf, stem, or crop part.
2. If the image is NOT a plant/crop, is blurry, too dark, or shows an unsupported/unidentifiable condition, set isPlantLeaf=false or isImageClear=false, status="unclear", diseaseName="Unidentifiable / Unclear Sample", confidence <= 30, and explain clearly in warningMessage what is needed (e.g. a clear close-up daylight photo of a crop leaf). NEVER fabricate a disease diagnosis.
3. Never guarantee 100% diagnostic certainty; advise confirming with local Krishi Vigyan Kendra (KVK) before applying restricted chemicals.`,
      input: [
        {
          type: 'image',
          mime_type: params.mimeType,
          data: params.base64Data,
        },
        {
          type: 'text',
          text: `Analyze this crop image for plant health and disease.${params.cropHint ? ` Farmer crop hint: ${params.cropHint}.` : ''} Return structured plant pathology analysis.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isPlantLeaf: { type: 'boolean' },
            isImageClear: { type: 'boolean' },
            warningMessage: { type: 'string' },
            cropType: { type: 'string' },
            status: { type: 'string', enum: ['healthy', 'infected', 'unclear'] },
            diseaseName: { type: 'string' },
            confidence: { type: 'number' },
            severity: { type: 'string' },
            symptoms: { type: 'array', items: { type: 'string' } },
            causes: { type: 'array', items: { type: 'string' } },
            organicTreatments: { type: 'array', items: { type: 'string' } },
            chemicalTreatments: { type: 'array', items: { type: 'string' } },
            prevention: { type: 'array', items: { type: 'string' } },
            careInstructions: { type: 'string' },
          },
          required: [
            'isPlantLeaf',
            'isImageClear',
            'warningMessage',
            'cropType',
            'status',
            'diseaseName',
            'confidence',
            'severity',
            'symptoms',
            'causes',
            'organicTreatments',
            'chemicalTreatments',
            'prevention',
            'careInstructions',
          ],
        },
      },
    })
  );

  return extractJsonObject<DiseaseAnalysisResult>(interaction.output_text);
}

export async function generateFertilizerAiGuidance(params: {
  crop: string;
  soilType: string;
  landArea: number;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  growthStage: string;
  ureaKg: number;
  dapKg: number;
  mopKg: number;
  language: string;
}): Promise<{
  organicOptions: string[];
  scheduleNotes: string;
  applicationInstructions: string[];
  safetyPrecautions: string[];
  soilImprovements: string[];
}> {
  const langLabel = params.language === 'hi' ? 'Hindi' : params.language === 'bn' ? 'Bengali' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
        system_instruction: `You are a certified soil scientist for KrishiAI. Respond in ${langLabel}. Never recommend unsafe overdoses. Always remind farmers to verify final dosages against a Soil Health Card test and local Krishi Vigyan Kendra guidance.`,
      input: `Crop: ${params.crop}, Soil: ${params.soilType}, Land Area: ${params.landArea} acres, Soil pH: ${params.soilPh}.
Current soil test: N=${params.nitrogen} kg/ha, P=${params.phosphorus} kg/ha, K=${params.potassium} kg/ha. Growth stage: ${params.growthStage}.
Calculated standard mineral requirement for ${params.landArea} acres: Urea=${params.ureaKg} kg, DAP=${params.dapKg} kg, MOP=${params.mopKg} kg.
Provide organic alternatives, split application schedule, practical application instructions, safety precautions, and pH/soil improvement tips.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            organicOptions: { type: 'array', items: { type: 'string' } },
            scheduleNotes: { type: 'string' },
            applicationInstructions: { type: 'array', items: { type: 'string' } },
            safetyPrecautions: { type: 'array', items: { type: 'string' } },
            soilImprovements: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'organicOptions',
            'scheduleNotes',
            'applicationInstructions',
            'safetyPrecautions',
            'soilImprovements',
          ],
        },
      },
    })
  );

  return extractJsonObject<{
    organicOptions: string[];
    scheduleNotes: string;
    applicationInstructions: string[];
    safetyPrecautions: string[];
    soilImprovements: string[];
  }>(interaction.output_text);
}

export async function chatWithKrishiBot(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  language: 'en' | 'hi' | 'bn';
  appContext: {
    farmerName?: string;
    state?: string;
    district?: string;
    farmsSummary?: string;
    weatherSummary?: string;
    recentRecommendation?: string;
    recentDiseaseScan?: string;
  };
}): Promise<string> {
  const langInstruction =
    params.language === 'hi'
      ? 'Always reply in clear, natural Hindi (Devanagari script) easy for Indian farmers to understand.'
      : params.language === 'bn'
      ? 'Always reply in clear, natural Bengali (বাংলা script) easy for Indian farmers to understand.'
      : 'Always reply in clear, friendly, practical English suited for Indian farmers.';

  const contextLines = [
    params.appContext.farmerName ? `Farmer: ${params.appContext.farmerName}` : '',
    params.appContext.state || params.appContext.district
      ? `Location: ${params.appContext.district || ''}, ${params.appContext.state || ''}`
      : '',
    params.appContext.farmsSummary ? `Registered Farms: ${params.appContext.farmsSummary}` : '',
    params.appContext.weatherSummary ? `Live Local Weather: ${params.appContext.weatherSummary}` : '',
    params.appContext.recentRecommendation
      ? `Recent Crop Recommendation: ${params.appContext.recentRecommendation}`
      : '',
    params.appContext.recentDiseaseScan
      ? `Recent Disease Scan: ${params.appContext.recentDiseaseScan}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction = `You are KrishiBot, the friendly AI farming assistant inside the KrishiAI platform.
${langInstruction}
Use the farmer's live verified context below when relevant, keep answers concise, structured, and actionable, and clearly note when estimates or local KVK verification are needed.
Verified App Context:
${contextLines || 'No farm profile context provided yet.'}`;

  const inputBlocks: Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> = [];
  for (const turn of params.history.slice(-8)) {
    inputBlocks.push({
      type: turn.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: turn.text }],
    });
  }
  inputBlocks.push({
    type: 'user_input',
    content: [{ type: 'text', text: params.message }],
  });

  const interaction = await runInteractionWithFallback(
    ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: inputBlocks,
        ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
        store: false,
      })
  );

  return interaction.output_text || 'I could not generate a response right now. Please try again.';
}

export interface GroundedMandiRecord {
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

export interface GroundedMandiResult {
  summary: string;
  records: GroundedMandiRecord[];
  sources: Array<{ title: string; url: string }>;
}

export async function fetchGroundedMandiPrices(params: {
  state?: string;
  district?: string;
  commodity?: string;
}): Promise<GroundedMandiResult> {
  const commodityText =
    params.commodity && params.commodity !== 'All'
      ? params.commodity
      : 'Rice (Paddy), Wheat, Potato, Onion, Mustard';
  const locationParts = [
    params.district?.trim(),
    params.state && params.state !== 'All' ? params.state : 'India',
  ].filter(Boolean);
  const locationText = locationParts.join(', ');

  const interaction = await runInteractionWithFallback(
    ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        tools: [{ type: 'google_search' }],
        ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
        system_instruction: `You are an agricultural market analyst for KrishiAI.
Use Google Search to look up the latest verified Indian APMC mandi wholesale prices (in INR per Quintal / 100 kg) from Agmarknet, e-NAM, CommodityOnline, KisanDeals, or official state agricultural marketing boards.
CRITICAL ACCURACY RULES:
1. Only cite numeric prices and mandi names explicitly present in your search results. NEVER invent or guess numbers.
2. Provide a clear, concise 2-3 sentence summary of the latest reported mandi rates and arrival dates found.
3. After the summary, output a single \`\`\`json ... \`\`\` array of matching records (up to 12 items) with keys: commodity, variety, state, district, market, minPrice, maxPrice, modalPrice, arrivalDate, source. Use numbers (0 if a specific min/max bound wasn't listed, never strings) for prices. If no exact mandi table rows appeared in search results, output \`[]\`.`,
        input: `Find latest Indian APMC mandi wholesale prices (INR per Quintal) for ${commodityText} in ${locationText}.`,
      })
  );

  // Extract grounded web citation URLs from model_output annotations
  const sourcesMap = new Map<string, { title: string; url: string }>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !sourcesMap.has(ann.url)) {
              let fallbackTitle = ann.url;
              try {
                fallbackTitle = new URL(ann.url).hostname.replace(/^www\./, '');
              } catch {
                // keep raw url as fallback title
              }
              sourcesMap.set(ann.url, {
                url: ann.url,
                title: (ann.title || '').trim() || fallbackTitle,
              });
            }
          }
        }
      }
    }
  }

  const rawText = (interaction.output_text || '').trim();
  let records: GroundedMandiRecord[] = [];
  let summary = rawText;

  const jsonFenceMatch = rawText.match(/```json\s*([\s\S]*?)```/i) || rawText.match(/```\s*(\[[\s\S]*?\])\s*```/);
  if (jsonFenceMatch) {
    summary = rawText.replace(jsonFenceMatch[0], '').trim();
    try {
      const parsed = JSON.parse(jsonFenceMatch[1].trim());
      if (Array.isArray(parsed)) {
        const todayStr = new Date().toISOString().slice(0, 10);
        records = parsed
          .filter((item) => item && typeof item === 'object' && (Number(item.modalPrice) > 0 || Number(item.maxPrice) > 0 || Number(item.minPrice) > 0))
          .slice(0, 15)
          .map((item) => {
            const modal = Number(item.modalPrice) || Number(item.maxPrice) || Number(item.minPrice) || 0;
            const min = Number(item.minPrice) || modal;
            const max = Number(item.maxPrice) || modal;
            return {
              commodity: String(item.commodity || params.commodity || 'Crop').trim(),
              variety: String(item.variety || 'FAQ / Standard').trim(),
              state: String(item.state || (params.state && params.state !== 'All' ? params.state : 'India')).trim(),
              district: String(item.district || params.district || '').trim(),
              market: String(item.market || 'APMC Mandi').trim(),
              minPrice: Math.round(min),
              maxPrice: Math.round(max),
              modalPrice: Math.round(modal),
              unit: 'INR / Quintal (100 kg)',
              arrivalDate: String(item.arrivalDate || todayStr).trim(),
              source: String(item.source || 'Google Search Grounded').trim(),
            };
          });
      }
    } catch {
      records = [];
    }
  }

  return {
    summary: summary || `Live web search completed for ${commodityText} in ${locationText}.`,
    records,
    sources: Array.from(sourcesMap.values()).slice(0, 8),
  };
}

