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

let cachedApiKey = '';
let sharedAi: GoogleGenAI | null = null;
let sharedAudioAi: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured. Set it in Settings > Secrets (AI Studio) or Project Settings > Environment Variables (Vercel).'
    );
  }
  if (!sharedAi || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    sharedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    sharedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedAi;
}

export function getGeminiAudioClient(): GoogleGenAI {
  getGeminiClient();
  return sharedAudioAi!;
}

type SupportedGeminiModel = 'gemini-helium' | 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';

function buildThinkingConfig(
  model: SupportedGeminiModel,
  level: 'minimal' | 'low' | 'medium' | 'high'
): { generation_config?: { thinking_level: 'minimal' | 'low' | 'medium' | 'high' } } {
  if (model === 'gemini-helium') {
    return { generation_config: { thinking_level: level } };
  }
  if (model === 'gemini-4-hydrogen') {
    return { generation_config: { thinking_level: level === 'minimal' ? 'low' : level } };
  }
  return {};
}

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
          'Your Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets (AI Studio) or Environment Variables (Vercel).'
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
    }. Please retry later or select a billing-enabled API key in Settings > Secrets (or Vercel Environment Variables).`,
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
  const langLabel = params.language === 'hi' ? 'Hindi (Devanagari script)' : params.language === 'bn' ? 'Bengali (বাংলা script)' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...buildThinkingConfig(model, 'low'),
        system_instruction: `You are an expert Indian agronomist for KrishiAI. Respond strictly in ${langLabel}. Provide practical, concise, accurate crop growing advice grounded strictly in the soil and climate numbers provided. Label yield and profit expectations as estimates.`,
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
  const langLabel = params.language === 'hi' ? 'Hindi (Devanagari script)' : params.language === 'bn' ? 'Bengali (বাংলা script)' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...buildThinkingConfig(model, 'low'),
        system_instruction: `You are an expert agricultural plant pathologist for KrishiAI. Respond strictly in ${langLabel}.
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
  const langLabel = params.language === 'hi' ? 'Hindi (Devanagari script)' : params.language === 'bn' ? 'Bengali (বাংলা script)' : 'English';

  const interaction = await runInteractionWithFallback(
    ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...buildThinkingConfig(model, 'low'),
        system_instruction: `You are a certified soil scientist for KrishiAI. Respond strictly in ${langLabel}. Never recommend unsafe overdoses. Always remind farmers to verify final dosages against a Soil Health Card test and local Krishi Vigyan Kendra guidance.`,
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

export type KrishiBotVoice = 'Zephyr' | 'Kore' | 'Puck' | 'Charon';

export interface KrishiBotSource {
  title: string;
  url: string;
}

export interface KrishiBotReportSection {
  heading: string;
  lines: string[];
}

export interface KrishiBotReportPayload {
  title: string;
  subtitle: string;
  filename: string;
  sections: KrishiBotReportSection[];
}

export interface KrishiBotParams {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  language: 'en' | 'hi' | 'bn';
  image?: {
    base64Data: string;
    mimeType: string;
  };
  enableSearch?: boolean;
  deepMode?: boolean;
  appContext: {
    farmerName?: string;
    state?: string;
    district?: string;
    farmsSummary?: string;
    weatherSummary?: string;
    recentRecommendation?: string;
    recentDiseaseScan?: string;
  };
}

export interface KrishiBotResponse {
  reply: string;
  sources: KrishiBotSource[];
  report?: KrishiBotReportPayload;
}

export type KrishiBotStreamEvent =
  | { type: 'delta'; delta: string }
  | { type: 'status'; status: string }
  | { type: 'sources'; sources: KrishiBotSource[] }
  | { type: 'report'; report: KrishiBotReportPayload };

const CREATE_PDF_REPORT_TOOL = {
  type: 'function' as const,
  name: 'create_pdf_report',
  description:
    'Generate a clean, structured, downloadable PDF farming report whenever the farmer asks to create, make, generate, prepare, export, or download a PDF, report, plan, summary, document, sheet, or printable guide (including in Hindi like रिपोर्ट/PDF बनाओ or Bengali like রিপোর্ট/PDF তৈরি করো).',
  parameters: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: 'Clear report title in the farmer language (e.g. "Wheat Cultivation Action Plan").',
      },
      subtitle: {
        type: 'string',
        description: 'Short context line with location, crop, season, or land size if known.',
      },
      filename: {
        type: 'string',
        description: 'Short ASCII slug without extension (e.g. "Wheat-Action-Plan").',
      },
      sections: {
        type: 'array',
        description: '3 to 7 structured report sections covering actionable farming advice.',
        items: {
          type: 'object',
          properties: {
            heading: { type: 'string', description: 'Section heading in the farmer language.' },
            lines: {
              type: 'array',
              items: { type: 'string' },
              description: 'Concise actionable bullet lines or "Label: Value" entries.',
            },
          },
          required: ['heading', 'lines'],
        },
      },
    },
    required: ['title', 'sections'],
  },
};

function sanitizeReportPayload(raw: unknown, fallbackLang: 'en' | 'hi' | 'bn'): KrishiBotReportPayload | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const rawSections = Array.isArray(obj.sections) ? obj.sections : [];
  const sections: KrishiBotReportSection[] = rawSections
    .map((sec) => {
      if (!sec || typeof sec !== 'object') return null;
      const s = sec as Record<string, unknown>;
      const heading = String(s.heading || '').trim();
      const lines = Array.isArray(s.lines)
        ? s.lines.map((l) => String(l ?? '').trim()).filter(Boolean)
        : [];
      if (!heading || lines.length === 0) return null;
      return { heading, lines };
    })
    .filter((s): s is KrishiBotReportSection => s !== null)
    .slice(0, 10);

  if (sections.length === 0) return undefined;

  const defaultTitle =
    fallbackLang === 'hi'
      ? 'कृषि सलाह रिपोर्ट'
      : fallbackLang === 'bn'
      ? 'কৃষি পরামর্শ রিপোর্ট'
      : 'KrishiAI Advisory Report';
  const title = String(obj.title || defaultTitle).trim() || defaultTitle;
  const subtitle = String(obj.subtitle || '').trim();
  const rawFile = String(obj.filename || 'KrishiAI-Report')
    .replace(/\.(pdf|csv|txt)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = rawFile || `KrishiAI-Report-${Date.now()}`;

  return { title, subtitle, filename, sections };
}

function extractCitationsFromSteps(steps: unknown): KrishiBotSource[] {
  if (!Array.isArray(steps)) return [];
  const sourcesMap = new Map<string, KrishiBotSource>();
  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;
    const s = step as { type?: string; content?: Array<{ type?: string; annotations?: Array<{ type?: string; url?: string; title?: string }> }> };
    if (s.type !== 'model_output' || !Array.isArray(s.content)) continue;
    for (const block of s.content) {
      if (block?.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations) {
        if (ann?.type === 'url_citation' && ann.url && !sourcesMap.has(ann.url)) {
          let fallbackTitle = ann.url;
          try {
            fallbackTitle = new URL(ann.url).hostname.replace(/^www\./, '');
          } catch {
            // keep url as fallback
          }
          sourcesMap.set(ann.url, {
            url: ann.url,
            title: (ann.title || '').trim() || fallbackTitle,
          });
        }
      }
    }
  }
  return Array.from(sourcesMap.values()).slice(0, 6);
}

function shouldOfferSearchTool(params: KrishiBotParams): boolean {
  if (params.enableSearch === false) return false;
  if (params.enableSearch === true || params.deepMode) return true;
  // Auto-enable search for timely/factual keywords
  return /\b(price|rate|mandi|msp|scheme|subsidy|pm[- ]?kisan|weather|forecast|rain|latest|today|2025|2026|news|outbreak|gov|government|yojana|bhav|dam|daam)\b|भाव|मंडी|मौसम|बारिश|योजना|सब्सिडी|आज|দাম|বাজার|আবহাওয়া|বৃষ্টি|প্রকল্প|ভর্তুকি|আজ/i.test(
    params.message
  );
}

function shouldForceReportIntent(message: string): boolean {
  return /\b(pdf|make (a |me )?report|create (a |me )?report|generate (a |me )?report|export|download|printable|summary report|action plan report)\b|पीडीएफ|रिपोर्ट बनाओ|रिपोर्ट बनाएं|রিপোর্ট তৈরি|পিডিএফ|রিপোর্ট বানাও/i.test(
    message
  );
}

function buildKrishiBotPrompt(params: KrishiBotParams) {
  const langInstruction =
    params.language === 'hi'
      ? 'STRICT LANGUAGE RULE: Reply ONLY in warm, natural, everyday Hindi using Devanagari script (हिन्दी). Never switch to English paragraphs (keep standard unit/chemical names like Urea, DAP, kg, pH, PDF when helpful).'
      : params.language === 'bn'
      ? 'STRICT LANGUAGE RULE: Reply ONLY in warm, natural, everyday Bengali using Bengali script (বাংলা). Never switch to English paragraphs (keep standard unit/chemical names like Urea, DAP, kg, pH, PDF when helpful).'
      : 'STRICT LANGUAGE RULE: Reply in warm, clear, natural Indian English that any farmer can read or listen to comfortably.';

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

  const depthRule = params.deepMode
    ? '- DEEP ANALYSIS MODE: Give thorough, step-by-step agronomic reasoning with exact stage timings, NPK/water guidance, organic + chemical comparison, risk mitigation, and estimated cost/yield considerations (clearly labeled as estimates).'
    : '- Keep responses crisp and practical (usually 80–180 words) so they are easy to read and sound natural when spoken aloud.';

  const reportRule = `- PDF REPORT TOOL: You have the \`create_pdf_report\` tool! Whenever the farmer asks to create, generate, make, export, or download a PDF or report (including "make a pdf", "give me a report", "रिपोर्ट बनाओ", "পিডিএফ তৈরি করো"), you MUST call \`create_pdf_report\` with thorough, well-organized sections (3–7 sections, clear actionable lines) in the farmer's language—and then give a brief friendly confirmation letting them know their PDF report card is ready to download below.`;

  const systemInstruction = `You are KrishiBot, an advanced, trustworthy Indian agricultural AI advisor (combining agronomy, plant pathology, soil science, weather interpretation, and farm economics) inside KrishiAI.
${langInstruction}
STYLE RULES:
- Speak naturally and directly, like an experienced local Krishi Vigyan Kendra specialist talking with a farmer—warm, clear, practical, never robotic.
- Give the direct answer first, followed by clean bullet points covering timing, organic + standard options, and safety cautions where relevant.
${depthRule}
${reportRule}
- If an image is attached, carefully inspect leaves/stems/soil/packaging for visible symptoms, clearly state confidence and any uncertainty, and never fabricate a diagnosis if the photo is blurry or not a plant.
- Use live web search when needed for current MSP, government schemes, weather advisories, or mandi trends, and never invent live market prices. For restricted pesticides, advise confirming with the local KVK.
- Avoid markdown tables or raw code fences; clean bold labels and simple bullets look great in chat and sound natural aloud.

Verified Farm Context:
${contextLines || 'No farm profile context provided yet.'}`;

  const inputBlocks: Array<{
    type: 'user_input' | 'model_output';
    content: Array<
      | { type: 'text'; text: string }
      | { type: 'image'; mime_type: string; data: string }
    >;
  }> = [];

  for (const turn of params.history.slice(-10)) {
    inputBlocks.push({
      type: turn.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: turn.text }],
    });
  }

  const currentContent: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; mime_type: string; data: string }
  > = [];

  if (params.image?.base64Data && params.image?.mimeType) {
    currentContent.push({
      type: 'image',
      mime_type: params.image.mimeType,
      data: params.image.base64Data,
    });
  }
  currentContent.push({
    type: 'text',
    text: params.message,
  });

  inputBlocks.push({
    type: 'user_input',
    content: currentContent,
  });

  return { systemInstruction, inputBlocks };
}

function buildKrishiBotTools(params: KrishiBotParams) {
  const tools: Array<Record<string, unknown>> = [CREATE_PDF_REPORT_TOOL];
  if (shouldOfferSearchTool(params)) {
    tools.unshift({ type: 'google_search' });
  }
  return tools;
}

export async function chatWithKrishiBot(params: KrishiBotParams): Promise<KrishiBotResponse> {
  const { systemInstruction, inputBlocks } = buildKrishiBotPrompt(params);
  const thinkingLevel: 'minimal' | 'high' = params.deepMode ? 'high' : 'minimal';
  const tools = buildKrishiBotTools(params);

  const runTurn = async (includeTools: boolean) =>
    runInteractionWithFallback(
      ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
      async (ai, model) => {
        const effectiveTools = includeTools && model !== 'gemini-3.5-flash-lite' ? tools : includeTools ? [CREATE_PDF_REPORT_TOOL] : undefined;
        const turn1 = await ai.interactions.create({
          model,
          system_instruction: systemInstruction,
          input: inputBlocks,
          ...(effectiveTools ? { tools: effectiveTools as never } : {}),
          ...buildThinkingConfig(model, thinkingLevel),
          store: false,
        });

        const sources = extractCitationsFromSteps(turn1.steps);
        const functionCalls = (turn1.steps ?? []).filter(
          (step): step is Extract<typeof step, { type: 'function_call' }> =>
            step.type === 'function_call'
        );

        let report: KrishiBotReportPayload | undefined;
        if (functionCalls.length > 0) {
          const resultSteps = functionCalls.map((call) => {
            if (call.name === 'create_pdf_report') {
              const args =
                typeof call.arguments === 'string'
                  ? JSON.parse(call.arguments)
                  : call.arguments;
              report = sanitizeReportPayload(args, params.language) || report;
              return {
                type: 'function_result' as const,
                call_id: call.id,
                name: call.name,
                result: JSON.stringify(
                  report
                    ? { status: 'ready', title: report.title, sectionCount: report.sections.length }
                    : { status: 'invalid_payload' }
                ),
              };
            }
            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({ error: `Unsupported tool: ${call.name}` }),
            };
          });

          const turn2 = await ai.interactions.create({
            model,
            system_instruction: systemInstruction,
            input: [
              ...inputBlocks,
              ...(turn1.steps ?? []),
              ...resultSteps,
            ] as never,
            ...(effectiveTools ? { tools: effectiveTools as never } : {}),
            ...buildThinkingConfig(model, 'minimal'),
            store: false,
          });

          const moreSources = extractCitationsFromSteps(turn2.steps);
          const mergedSources = Array.from(
            new Map([...sources, ...moreSources].map((s) => [s.url, s])).values()
          ).slice(0, 6);

          return {
            reply:
              turn2.output_text ||
              (report
                ? `Your PDF report "${report.title}" is ready below—tap Download PDF to save it.`
                : 'I could not generate a response right now. Please try again.'),
            sources: mergedSources,
            report,
          };
        }

        return {
          reply: turn1.output_text || 'I could not generate a response right now. Please try again.',
          sources,
          report,
        };
      }
    );

  try {
    return await runTurn(true);
  } catch (err) {
    if (err instanceof GeminiConfigError || err instanceof GeminiRateLimitError) throw err;
    // Fallback cleanly without tools if tool-calling/search combo rejected
    return await runTurn(false);
  }
}

export async function* streamChatWithKrishiBot(
  params: KrishiBotParams
): AsyncGenerator<KrishiBotStreamEvent, void, unknown> {
  const ai = getGeminiClient();
  const { systemInstruction, inputBlocks } = buildKrishiBotPrompt(params);
  const models: SupportedGeminiModel[] = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  const useSearch = shouldOfferSearchTool(params);
  const wantsReport = shouldForceReportIntent(params.message);
  const thinkingLevel: 'minimal' | 'high' = params.deepMode ? 'high' : 'minimal';

  // If the user explicitly asks to make a PDF report OR we need reliable tool calling,
  // run the structured tool-aware turn so `create_pdf_report` fires reliably every time.
  if (wantsReport) {
    yield {
      type: 'status',
      status:
        params.language === 'hi'
          ? 'PDF रिपोर्ट तैयार की जा रही है...'
          : params.language === 'bn'
          ? 'PDF রিপোর্ট তৈরি হচ্ছে...'
          : 'Building your PDF report...',
    };
    const result = await chatWithKrishiBot(params);
    if (result.report) {
      yield { type: 'report', report: result.report };
    }
    if (result.sources.length > 0) {
      yield { type: 'sources', sources: result.sources };
    }
    if (result.reply) {
      // Stream reply in clean smooth chunks for snappy UX
      const words = result.reply.split(/(\s+)/);
      let chunk = '';
      for (let i = 0; i < words.length; i++) {
        chunk += words[i];
        if (chunk.length >= 18 || i === words.length - 1) {
          yield { type: 'delta', delta: chunk };
          chunk = '';
        }
      }
    }
    return;
  }

  let lastRateLimitErr: unknown = null;
  let lastTransientErr: unknown = null;

  for (const model of models) {
    let emitted = false;
    const tools: Array<Record<string, unknown>> = [CREATE_PDF_REPORT_TOOL];
    if (useSearch && model !== 'gemini-3.5-flash-lite') {
      tools.unshift({ type: 'google_search' });
    }

    try {
      const stream = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: inputBlocks,
        tools: tools as never,
        ...buildThinkingConfig(model, thinkingLevel),
        stream: true,
        store: false,
      });

      let completedSteps: unknown = null;
      const pendingCalls: Array<{ id?: string; name?: string; arguments?: unknown }> = [];

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          emitted = true;
          yield { type: 'delta', delta: event.delta.text };
        } else if (event.event_type === 'step.stop') {
          const stepObj = (event as { step?: { type?: string; id?: string; name?: string; arguments?: unknown } }).step;
          if (stepObj?.type === 'function_call') {
            pendingCalls.push(stepObj);
          }
        } else if (event.event_type === 'interaction.completed') {
          const interObj = (event as { interaction?: { steps?: unknown[] } }).interaction;
          if (interObj?.steps) {
            completedSteps = interObj.steps;
          }
        }
      }

      if (completedSteps) {
        const citations = extractCitationsFromSteps(completedSteps);
        if (citations.length > 0) {
          yield { type: 'sources', sources: citations };
        }
        // Inspect completed steps in case function_call arrived only at completion
        if (pendingCalls.length === 0 && Array.isArray(completedSteps)) {
          for (const st of completedSteps) {
            if (st && typeof st === 'object' && (st as { type?: string }).type === 'function_call') {
              pendingCalls.push(st as { id?: string; name?: string; arguments?: unknown });
            }
          }
        }
      }

      // If the model decided to create a PDF report mid-stream, execute tool continuation cleanly
      if (pendingCalls.length > 0) {
        let generatedReport: KrishiBotReportPayload | undefined;
        const resultSteps = pendingCalls.map((call) => {
          if (call.name === 'create_pdf_report') {
            const args =
              typeof call.arguments === 'string' ? JSON.parse(call.arguments) : call.arguments;
            generatedReport = sanitizeReportPayload(args, params.language) || generatedReport;
          }
          return {
            type: 'function_result' as const,
            call_id: call.id || '',
            name: call.name || 'create_pdf_report',
            result: JSON.stringify(
              generatedReport
                ? { status: 'ready', title: generatedReport.title }
                : { status: 'ok' }
            ),
          };
        });

        if (generatedReport) {
          emitted = true;
          yield { type: 'report', report: generatedReport };
        }

        const followUpSteps = Array.isArray(completedSteps) ? completedSteps : [];
        if (!emitted || followUpSteps.length > 0) {
          const turn2 = await ai.interactions.create({
            model,
            system_instruction: systemInstruction,
            input: [...inputBlocks, ...followUpSteps, ...resultSteps] as never,
            ...buildThinkingConfig(model, 'minimal'),
            store: false,
          });
          if (turn2.output_text) {
            emitted = true;
            yield { type: 'delta', delta: turn2.output_text };
          }
        }
      }

      if (emitted) return;
    } catch (err) {
      if (isAuthOrKeyError(err)) {
        throw new GeminiConfigError(
          'Your Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets (AI Studio) or Environment Variables (Vercel).'
        );
      }
      if (emitted) {
        throw err;
      }
      if (isRateLimitError(err)) {
        lastRateLimitErr = err;
        continue;
      }
      if (isTransientOrUnavailableError(err)) {
        lastTransientErr = err;
        continue;
      }
      // Retry without tools on 400 tool/config incompatibility before failing
      try {
        const plainStream = await ai.interactions.create({
          model,
          system_instruction: systemInstruction,
          input: inputBlocks,
          ...buildThinkingConfig(model, 'minimal'),
          stream: true,
          store: false,
        });
        for await (const event of plainStream) {
          if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
            emitted = true;
            yield { type: 'delta', delta: event.delta.text };
          }
        }
        if (emitted) return;
      } catch (plainErr) {
        if (isAuthOrKeyError(plainErr)) {
          throw new GeminiConfigError(
            'Your Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets (AI Studio) or Environment Variables (Vercel).'
          );
        }
        if (isRateLimitError(plainErr)) {
          lastRateLimitErr = plainErr;
          continue;
        }
        lastTransientErr = plainErr;
        continue;
      }
    }
  }

  if (lastTransientErr && !lastRateLimitErr) {
    throw new GeminiUnavailableError(
      'AI analysis service is temporarily busy. Please try again in a few moments.'
    );
  }
  if (lastRateLimitErr) {
    const retryHint = extractRetryHint(lastRateLimitErr);
    throw new GeminiRateLimitError(
      `Gemini Free Tier daily request quota was reached${
        retryHint ? ` (retry in ~${retryHint})` : ''
      }. Please retry later or select a billing-enabled API key in Settings > Secrets (or Vercel Environment Variables).`,
      retryHint
    );
  }
  throw new GeminiUnavailableError('KrishiBot returned an empty response. Please try again.');
}

// ---------- Dedicated AI PDF Report Generator ----------
export async function generateAiPdfReport(params: {
  topic?: string;
  conversation: Array<{ role: 'user' | 'assistant'; text: string }>;
  language: 'en' | 'hi' | 'bn';
  appContext: KrishiBotParams['appContext'];
}): Promise<KrishiBotReportPayload> {
  const langLabel =
    params.language === 'hi'
      ? 'Hindi (Devanagari script)'
      : params.language === 'bn'
      ? 'Bengali (বাংলা script)'
      : 'English';

  const contextSummary = [
    params.appContext.farmerName ? `Farmer: ${params.appContext.farmerName}` : '',
    params.appContext.district || params.appContext.state
      ? `Location: ${params.appContext.district || ''}, ${params.appContext.state || ''}`
      : '',
    params.appContext.farmsSummary ? `Farms: ${params.appContext.farmsSummary}` : '',
    params.appContext.weatherSummary ? `Weather: ${params.appContext.weatherSummary}` : '',
    params.appContext.recentRecommendation
      ? `Recent Crop Recommendation: ${params.appContext.recentRecommendation}`
      : '',
    params.appContext.recentDiseaseScan
      ? `Recent Disease Scan: ${params.appContext.recentDiseaseScan}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const transcript = params.conversation
    .slice(-12)
    .map((m) => `${m.role === 'user' ? 'Farmer' : 'KrishiBot'}: ${m.text}`)
    .join('\n');

  const interaction = await runInteractionWithFallback(
    ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        ...buildThinkingConfig(model, 'medium'),
        system_instruction: `You are a senior agricultural scientist compiling an executive, KVK-ready PDF advisory report for KrishiAI.
Write ALL titles, section headings, and lines strictly in ${langLabel}.
Produce 4 to 6 structured, practical sections (e.g., Executive Summary, Farm & Weather Profile, Step-by-Step Action Plan, Nutrient / Treatment Schedule & Organic Options, Risk & Safety Precautions, Next Steps & Local Verification).
Prefer clean "Label: Value" entries or crisp actionable bullet lines (no markdown tables or code blocks). Label cost/yield numbers as estimates and never fabricate live mandi prices.`,
        input: `${params.topic ? `Requested Report Topic: ${params.topic}\n\n` : ''}Verified Farm Context:\n${contextSummary || 'General Indian farm profile'}\n\nRecent KrishiBot Discussion:\n${transcript || 'No prior messages yet — create a complete seasonal farm advisory & checklist report tailored to the farm context.'}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subtitle: { type: 'string' },
              filename: { type: 'string' },
              sections: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    heading: { type: 'string' },
                    lines: { type: 'array', items: { type: 'string' } },
                  },
                  required: ['heading', 'lines'],
                },
              },
            },
            required: ['title', 'subtitle', 'filename', 'sections'],
          },
        },
      })
  );

  const parsed = extractJsonObject<Record<string, unknown>>(interaction.output_text);
  const report = sanitizeReportPayload(parsed, params.language);
  if (!report) {
    throw new Error('Could not structure the AI report. Please try again.');
  }
  return report;
}

// ---------- Server-side Audio Transcription (gemini-3.5-transcribe) ----------
export async function transcribeFarmerAudio(params: {
  base64Data: string;
  mimeType: string;
  language: 'en' | 'hi' | 'bn';
}): Promise<{ transcript: string }> {
  const audioAi = getGeminiAudioClient();
  const langHint =
    params.language === 'hi'
      ? 'Hindi (Devanagari script)'
      : params.language === 'bn'
      ? 'Bengali (বাংলা script)'
      : 'Indian English (or the spoken Indian language)';

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: params.base64Data,
          mime_type: params.mimeType,
        },
        {
          type: 'text',
          text: `Transcribe this farmer's spoken question accurately in ${langHint}. Return ONLY the transcribed text with no quotes or commentary. If there is no clear speech, return an empty string.`,
        },
      ],
      store: false,
    });

    return { transcript: (interaction.output_text || '').trim() };
  } catch (err) {
    if (isAuthOrKeyError(err)) {
      throw new GeminiConfigError(
        'Your Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets (AI Studio) or Environment Variables (Vercel).'
      );
    }
    if (isRateLimitError(err)) {
      const retryHint = extractRetryHint(err);
      throw new GeminiRateLimitError(
        `Voice transcription quota reached${retryHint ? ` (retry in ~${retryHint})` : ''}.`,
        retryHint
      );
    }
    throw err;
  }
}

// ---------- Realistic Neural TTS for KrishiBot ----------
function cleanTextForSpeech(raw: string): string {
  const cleaned = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[|~^<>]/g, ' ')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const maxLen = 1200;
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen);
  const lastStop = Math.max(slice.lastIndexOf('।'), slice.lastIndexOf('.'), slice.lastIndexOf('!'), slice.lastIndexOf('?'));
  return lastStop > 200 ? slice.slice(0, lastStop + 1) : slice;
}

interface TtsCacheEntry {
  audioBase64: string;
  mimeType: string;
  expiresAt: number;
}

const VALID_VOICES: KrishiBotVoice[] = ['Zephyr', 'Kore', 'Puck', 'Charon'];
const TTS_CACHE_TTL_MS = 30 * 60 * 1000;
const TTS_CACHE_MAX = 80;
const ttsCache = new Map<string, TtsCacheEntry>();

function trimTtsCache() {
  const now = Date.now();
  for (const [k, v] of ttsCache.entries()) {
    if (v.expiresAt <= now) ttsCache.delete(k);
  }
  while (ttsCache.size > TTS_CACHE_MAX) {
    const firstKey = ttsCache.keys().next().value;
    if (!firstKey) break;
    ttsCache.delete(firstKey);
  }
}

export async function synthesizeKrishiBotSpeech(params: {
  text: string;
  language: 'en' | 'hi' | 'bn';
  voice?: string;
}): Promise<{ audioBase64: string; mimeType: string; cached: boolean; voice: KrishiBotVoice }> {
  const spokenText = cleanTextForSpeech(params.text);
  if (!spokenText) {
    throw new Error('No speakable text provided.');
  }

  const chosenVoice: KrishiBotVoice = VALID_VOICES.includes(params.voice as KrishiBotVoice)
    ? (params.voice as KrishiBotVoice)
    : 'Zephyr';

  const cacheKey = `${params.language}::${chosenVoice}::${spokenText}`;
  const hit = ttsCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { audioBase64: hit.audioBase64, mimeType: hit.mimeType, cached: true, voice: chosenVoice };
  }

  const audioAi = getGeminiAudioClient();
  const speechLang = params.language === 'hi' ? 'hi-IN' : params.language === 'bn' ? 'bn-IN' : 'en-IN';
  const style =
    params.language === 'hi'
      ? 'Warm, natural, friendly Indian agricultural advisor speaking clear everyday Hindi at a relaxed, reassuring pace'
      : params.language === 'bn'
      ? 'Warm, natural, friendly Indian agricultural advisor speaking clear everyday Bengali at a relaxed, reassuring pace'
      : 'Warm, natural, friendly Indian agricultural advisor speaking clear Indian English at a relaxed, reassuring pace';

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: spokenText,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: speechLang,
            voice: chosenVoice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      throw new GeminiUnavailableError('Voice synthesis returned empty audio.');
    }

    const mimeType = audio.mime_type || 'audio/wav';
    ttsCache.set(cacheKey, {
      audioBase64: audio.data,
      mimeType,
      expiresAt: Date.now() + TTS_CACHE_TTL_MS,
    });
    trimTtsCache();

    return { audioBase64: audio.data, mimeType, cached: false, voice: chosenVoice };
  } catch (err) {
    if (isAuthOrKeyError(err)) {
      throw new GeminiConfigError(
        'Your Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets (AI Studio) or Environment Variables (Vercel).'
      );
    }
    if (isRateLimitError(err)) {
      const retryHint = extractRetryHint(err);
      throw new GeminiRateLimitError(
        `Voice synthesis quota reached${retryHint ? ` (retry in ~${retryHint})` : ''}.`,
        retryHint
      );
    }
    throw err;
  }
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
    ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    (ai, model) =>
      ai.interactions.create({
        model,
        store: false,
        tools: [{ type: 'google_search' }],
        ...buildThinkingConfig(model, 'low'),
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

