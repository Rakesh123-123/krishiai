import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import { predictCropsML } from './ml/cropModel.ts';
import {
  analyzePlantDiseaseImage,
  chatWithKrishiBot,
  GeminiConfigError,
  GeminiRateLimitError,
  GeminiUnavailableError,
  generateAiPdfReport,
  generateCropAgronomyInsights,
  generateFertilizerAiGuidance,
  isRateLimitError,
  streamChatWithKrishiBot,
  synthesizeKrishiBotSpeech,
  transcribeFarmerAudio,
} from './services/geminiClient.ts';
import { fetchMandiMarketPrices } from './services/marketService.ts';
import { fetchLiveWeather } from './services/weatherService.ts';

export const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

// Ensure rewritten serverless URLs always match /api/* routes cleanly
app.use((req, _res, next) => {
  const url = req.url || '';
  const isRewrittenRoot =
    url === '/' || url.startsWith('/?') || url === '/api/index' || url.startsWith('/api/index?');
  if (isRewrittenRoot) {
    const matched = req.headers['x-matched-path'] || req.headers['x-original-url'];
    if (typeof matched === 'string' && matched.startsWith('/api') && !matched.startsWith('/api/index')) {
      const qIdx = url.indexOf('?');
      const qs = qIdx >= 0 ? url.slice(qIdx) : '';
      req.url = matched.includes('?') ? matched : `${matched}${qs}`;
    }
  }
  next();
});

// Health & capabilities status
app.get('/api/health', (_req, res) => {
  const marketKey = process.env.DATA_GOV_IN_API_KEY?.trim() || '';
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    marketApiConfigured: Boolean(marketKey && !marketKey.startsWith('MY_')),
    weatherProvider: 'Open-Meteo Live API',
    runtime: process.env.VERCEL ? 'vercel' : 'node',
  });
});

// 1. Crop Recommendation: ML Classifier + Gemini localized growing guide
app.post('/api/crop/recommend', async (req, res) => {
  try {
    const body = req.body || {};
    const nitrogen = Number(body.nitrogen);
    const phosphorus = Number(body.phosphorus);
    const potassium = Number(body.potassium);
    const temperature = Number(body.temperature);
    const humidity = Number(body.humidity);
    const ph = Number(body.ph);
    const rainfall = Number(body.rainfall);
    const landArea = Number(body.landArea || 1);
    const soilType = typeof body.soilType === 'string' ? body.soilType.slice(0, 60) : 'Alluvial';
    const season = typeof body.season === 'string' ? body.season.slice(0, 40) : 'Kharif';
    const state = typeof body.state === 'string' ? body.state.slice(0, 80) : '';
    const district = typeof body.district === 'string' ? body.district.slice(0, 80) : '';
    const language = typeof body.language === 'string' ? body.language : 'en';

    const nums = [nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, landArea];
    if (nums.some((n) => Number.isNaN(n))) {
      return res.status(400).json({ error: 'All numeric soil and climate fields must be valid numbers.' });
    }
    if (ph < 0 || ph > 14 || humidity < 0 || humidity > 100 || landArea <= 0 || landArea > 100000) {
      return res.status(400).json({ error: 'Input out of valid agronomic range (pH 0–14, Humidity 0–100%, Area > 0).' });
    }

    const mlPredictions = predictCropsML({
      nitrogen,
      phosphorus,
      potassium,
      temperature,
      humidity,
      ph,
      rainfall,
      soilType,
      season,
      landArea,
    });

    let summary = 'Ranked using our Gaussian Naive Bayes + agronomic feature suitability model.';
    let cropGuides: Record<string, string> = {};
    let aiEnhanced = false;
    let aiNotice: string | undefined;

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        const insights = await generateCropAgronomyInsights({
          topCrops: mlPredictions.map((p) => p.cropName),
          soilType,
          soilPh: ph,
          nitrogen,
          phosphorus,
          potassium,
          temperature,
          humidity,
          rainfall,
          state,
          district,
          season,
          language,
        });
        summary = insights.summary;
        cropGuides = insights.cropGuides;
        aiEnhanced = true;
      } catch (aiErr) {
        const msg = aiErr instanceof Error ? aiErr.message : String(aiErr);
        console.warn(`Gemini crop enrichment skipped: ${msg}`);
        aiNotice = msg;
      }
    }

    const recommendations = mlPredictions.map((pred) => ({
      ...pred,
      growingGuide:
        cropGuides[pred.cropName] ||
        `Prepare ${soilType} field with basal organic compost, sow during ${pred.sowingPeriod}, and follow stage-wise irrigation.`,
    }));

    return res.json({
      modelType: 'Gaussian Naive Bayes + Weighted Agronomic Classifier',
      aiEnhanced,
      aiNotice,
      summary,
      recommendations,
    });
  } catch (err) {
    console.error('Crop recommendation error:', err);
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to compute crop recommendation.' });
  }
});

// 2. Crop Disease Detection via Gemini Multimodal Vision
app.post('/api/disease/analyze', async (req, res) => {
  try {
    const { imageDataUrl, cropHint, language } = req.body || {};
    if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Please upload or capture a valid JPG or PNG leaf image.' });
    }

    const match = imageDataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ error: 'Unsupported image format. Please use JPG or PNG.' });
    }
    const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const base64Data = match[2];

    const result = await analyzePlantDiseaseImage({
      base64Data,
      mimeType,
      cropHint: typeof cropHint === 'string' ? cropHint.slice(0, 80) : undefined,
      language: typeof language === 'string' ? language : 'en',
    });

    return res.json({
      analyzedAt: new Date().toISOString(),
      disclaimer:
        'AI visual screening only. Confirm with a local agricultural officer or Krishi Vigyan Kendra before applying chemical pesticides.',
      result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to analyze crop image.';
    if (err instanceof GeminiRateLimitError || isRateLimitError(err)) {
      console.warn(`Disease analysis rate-limited: ${message}`);
      return res.status(429).json({
        error: message,
        code: 'RATE_LIMIT',
      });
    }
    if (err instanceof GeminiConfigError) {
      console.warn(`Disease analysis configuration issue: ${message}`);
      return res.status(503).json({ error: message, code: err.code });
    }
    if (err instanceof GeminiUnavailableError) {
      console.warn(`Disease analysis unavailable: ${message}`);
      return res.status(503).json({ error: message, code: err.code });
    }
    console.error(`Disease analysis error: ${message}`);
    return res.status(500).json({ error: message });
  }
});

// 3. Live Weather Forecast (Open-Meteo)
app.get('/api/weather', async (req, res) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const lat = req.query.lat !== undefined ? Number(req.query.lat) : undefined;
    const lon = req.query.lon !== undefined ? Number(req.query.lon) : undefined;
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'en';

    const weather = await fetchLiveWeather({ query, lat, lon, lang });
    return res.json(weather);
  } catch (err) {
    console.error('Weather error:', err);
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to fetch live weather.' });
  }
});

// 4. Smart Fertilizer Recommendation & Calculator
const CROP_NPK_TARGETS: Record<string, { n: number; p: number; k: number }> = {
  'Rice (Paddy)': { n: 120, p: 60, k: 40 },
  Wheat: { n: 120, p: 60, k: 40 },
  Maize: { n: 120, p: 60, k: 40 },
  Potato: { n: 150, p: 80, k: 100 },
  Tomato: { n: 120, p: 80, k: 80 },
  Cotton: { n: 100, p: 50, k: 50 },
  Sugarcane: { n: 250, p: 85, k: 115 },
  Mustard: { n: 80, p: 40, k: 30 },
  Chickpea: { n: 25, p: 50, k: 25 },
  Onion: { n: 100, p: 50, k: 50 },
  Banana: { n: 200, p: 60, k: 200 },
};

app.post('/api/fertilizer/recommend', async (req, res) => {
  try {
    const body = req.body || {};
    const crop = typeof body.crop === 'string' ? body.crop.slice(0, 80) : 'Rice (Paddy)';
    const soilType = typeof body.soilType === 'string' ? body.soilType.slice(0, 60) : 'Alluvial';
    const landArea = Number(body.landArea);
    const soilPh = Number(body.soilPh);
    const nitrogen = Number(body.nitrogen);
    const phosphorus = Number(body.phosphorus);
    const potassium = Number(body.potassium);
    const growthStage = typeof body.growthStage === 'string' ? body.growthStage.slice(0, 60) : 'Basal / Sowing';
    const language = typeof body.language === 'string' ? body.language : 'en';

    if ([landArea, soilPh, nitrogen, phosphorus, potassium].some((v) => Number.isNaN(v))) {
      return res.status(400).json({ error: 'All numeric soil and land area fields must be valid.' });
    }
    if (landArea <= 0 || landArea > 10000 || soilPh < 0 || soilPh > 14) {
      return res.status(400).json({ error: 'Land area must be > 0 and Soil pH between 0 and 14.' });
    }

    const target = CROP_NPK_TARGETS[crop] || { n: 100, p: 50, k: 40 };
    const areaHa = landArea * 0.404686;

    const nDeficitHa = Math.max(0, Math.min(220, target.n - nitrogen * 0.35));
    const pDeficitHa = Math.max(0, Math.min(120, target.p - phosphorus * 0.4));
    const kDeficitHa = Math.max(0, Math.min(160, target.k - potassium * 0.3));

    const stageMultiplier =
      growthStage.includes('Flowering') || growthStage.includes('Reproductive')
        ? 0.35
        : growthStage.includes('Vegetative')
        ? 0.45
        : 1.0;

    const dapKg = Math.round(((pDeficitHa * areaHa) / 0.46) * stageMultiplier);
    const nFromDapKg = dapKg * 0.18;
    const remainingNKg = Math.max(0, nDeficitHa * areaHa * stageMultiplier - nFromDapKg);
    const ureaKg = Math.round(remainingNKg / 0.46);
    const mopKg = Math.round(((kDeficitHa * areaHa) / 0.6) * stageMultiplier);

    const estimatedCostInr = Math.round(
      (ureaKg / 45) * 266.5 + (dapKg / 50) * 1350 + (mopKg / 50) * 1700
    );

    let aiGuidance = {
      organicOptions: [
        'Well-decomposed Farmyard Manure (FYM): 4–5 tonnes per acre before ploughing',
        'Vermicompost: 1–1.5 tonnes per acre enriched with Azotobacter / PSB biofertilizer',
        'Neem cake: 100 kg per acre to slow nitrogen leaching and deter soil pests',
      ],
      scheduleNotes: `Apply full DAP and MOP as basal dose before sowing; split Urea into 2–3 top-dressings after light irrigation.`,
      applicationInstructions: [
        'Apply fertilizers when soil has light moisture, never on dry cracked soil or during heavy rain.',
        'Keep fertilizer 4–5 cm away from germinating seeds to prevent root burn.',
      ],
      safetyPrecautions: [
        'Wear gloves and wash hands thoroughly after handling mineral fertilizers.',
        'Do not exceed recommended split doses; excess Urea invites pests and lodging.',
      ],
      soilImprovements: [
        soilPh < 5.8
          ? 'Soil is acidic — consult local soil lab about agricultural lime (200–300 kg/acre).'
          : soilPh > 8.0
          ? 'Soil is alkaline — incorporate gypsum and organic compost after soil testing.'
          : 'Soil pH is in a favorable range for nutrient availability.',
      ],
    };

    let aiEnhanced = false;
    let aiNotice: string | undefined;

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        aiGuidance = await generateFertilizerAiGuidance({
          crop,
          soilType,
          landArea,
          soilPh,
          nitrogen,
          phosphorus,
          potassium,
          growthStage,
          ureaKg,
          dapKg,
          mopKg,
          language,
        });
        aiEnhanced = true;
      } catch (aiErr) {
        const msg = aiErr instanceof Error ? aiErr.message : String(aiErr);
        console.warn(`Gemini fertilizer guidance skipped: ${msg}`);
        aiNotice = msg;
      }
    }

    return res.json({
      crop,
      soilType,
      landArea,
      growthStage,
      aiEnhanced,
      aiNotice,
      npkStatus: {
        nitrogen: nitrogen < 50 ? 'Low' : nitrogen < 100 ? 'Medium' : 'Adequate',
        phosphorus: phosphorus < 30 ? 'Low' : phosphorus < 65 ? 'Medium' : 'Adequate',
        potassium: potassium < 35 ? 'Low' : potassium < 75 ? 'Medium' : 'Adequate',
      },
      dosage: {
        ureaKg,
        ureaBags45kg: Math.round((ureaKg / 45) * 10) / 10,
        dapKg,
        dapBags50kg: Math.round((dapKg / 50) * 10) / 10,
        mopKg,
        mopBags50kg: Math.round((mopKg / 50) * 10) / 10,
        estimatedCostInr,
      },
      disclaimer:
        'Verify exact fertilizer dosages against an official Soil Health Card lab test and local Krishi Vigyan Kendra (KVK) guidance.',
      ...aiGuidance,
    });
  } catch (err) {
    console.error('Fertilizer recommendation error:', err);
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to calculate fertilizer plan.' });
  }
});

// 5. Market Prices (AGMARKNET Live + Official MSP Benchmarks)
app.get('/api/market/prices', async (req, res) => {
  try {
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district : undefined;
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity : undefined;

    const data = await fetchMandiMarketPrices({ state, district, commodity });
    return res.json(data);
  } catch (err) {
    console.error('Market prices error:', err);
    return res.status(500).json({ error: 'Unable to query market prices.' });
  }
});

function parseOptionalImageDataUrl(imageDataUrl: unknown): { base64Data: string; mimeType: string } | undefined {
  if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) return undefined;
  const match = imageDataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (!match) return undefined;
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  return { mimeType, base64Data: match[2] };
}

// 6. KrishiBot AI Conversation Endpoint (Multimodal + Search + PDF Report Tool)
app.post('/api/krishibot/chat', async (req, res) => {
  try {
    const { message, history, language, appContext, imageDataUrl, enableSearch, deepMode } = req.body || {};
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';
    const image = parseOptionalImageDataUrl(imageDataUrl);
    if ((!trimmedMessage && !image) || trimmedMessage.length > 3000) {
      return res.status(400).json({ error: 'Please enter a valid farming question (max 3000 characters).' });
    }

    const validLang = language === 'hi' || language === 'bn' ? language : 'en';
    const cleanHistory = Array.isArray(history)
      ? history
          .filter(
            (h) =>
              h &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string'
          )
          .slice(-10)
      : [];

    const result = await chatWithKrishiBot({
      message: trimmedMessage || 'Please analyze this crop image and give practical advice.',
      history: cleanHistory,
      language: validLang,
      image,
      enableSearch: typeof enableSearch === 'boolean' ? enableSearch : undefined,
      deepMode: Boolean(deepMode),
      appContext: typeof appContext === 'object' && appContext !== null ? appContext : {},
    });

    return res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'KrishiBot could not respond right now.';
    if (err instanceof GeminiRateLimitError || isRateLimitError(err)) {
      console.warn(`KrishiBot rate-limited: ${message}`);
      return res.status(429).json({
        error: message,
        code: 'RATE_LIMIT',
      });
    }
    if (err instanceof GeminiConfigError) {
      console.warn(`KrishiBot configuration issue: ${message}`);
      return res.status(503).json({ error: message, code: err.code });
    }
    if (err instanceof GeminiUnavailableError) {
      console.warn(`KrishiBot unavailable: ${message}`);
      return res.status(503).json({ error: message, code: err.code });
    }
    console.error(`KrishiBot error: ${message}`);
    return res.status(500).json({ error: message });
  }
});

// 6b. KrishiBot Streaming SSE Endpoint
app.post('/api/krishibot/chat/stream', async (req, res) => {
  const { message, history, language, appContext, imageDataUrl, enableSearch, deepMode } = req.body || {};
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  const image = parseOptionalImageDataUrl(imageDataUrl);
  if ((!trimmedMessage && !image) || trimmedMessage.length > 3000) {
    return res.status(400).json({ error: 'Please enter a valid farming question (max 3000 characters).' });
  }

  const validLang = language === 'hi' || language === 'bn' ? language : 'en';
  const cleanHistory = Array.isArray(history)
    ? history
        .filter(
          (h) =>
            h &&
            (h.role === 'user' || h.role === 'assistant') &&
            typeof h.text === 'string'
        )
        .slice(-10)
    : [];

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    for await (const evt of streamChatWithKrishiBot({
      message: trimmedMessage || 'Please analyze this crop image and give practical advice.',
      history: cleanHistory,
      language: validLang,
      image,
      enableSearch: typeof enableSearch === 'boolean' ? enableSearch : undefined,
      deepMode: Boolean(deepMode),
      appContext: typeof appContext === 'object' && appContext !== null ? appContext : {},
    })) {
      if (clientClosed) break;
      if (evt.type === 'delta') {
        res.write(`data: ${JSON.stringify({ delta: evt.delta })}\n\n`);
      } else if (evt.type === 'status') {
        res.write(`data: ${JSON.stringify({ status: evt.status })}\n\n`);
      } else if (evt.type === 'sources') {
        res.write(`data: ${JSON.stringify({ sources: evt.sources })}\n\n`);
      } else if (evt.type === 'report') {
        res.write(`data: ${JSON.stringify({ report: evt.report })}\n\n`);
      }
    }
    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }
  } catch (err) {
    if (!clientClosed) {
      const msg = err instanceof Error ? err.message : 'KrishiBot could not respond right now.';
      const code =
        err instanceof GeminiRateLimitError || isRateLimitError(err)
          ? 'RATE_LIMIT'
          : err instanceof GeminiConfigError || err instanceof GeminiUnavailableError
          ? err.code
          : 'ERROR';
      res.write(`data: ${JSON.stringify({ error: msg, code })}\n\n`);
    }
  } finally {
    res.end();
  }
});

// 6c. KrishiBot Realistic Neural TTS Endpoint (Multi-Voice)
app.post('/api/krishibot/tts', async (req, res) => {
  try {
    const { text, language, voice } = req.body || {};
    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Text is required for speech playback.' });
    }
    const validLang = language === 'hi' || language === 'bn' ? language : 'en';
    const audio = await synthesizeKrishiBotSpeech({
      text: text.slice(0, 4000),
      language: validLang,
      voice: typeof voice === 'string' ? voice : undefined,
    });
    return res.json(audio);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Voice synthesis unavailable.';
    if (err instanceof GeminiRateLimitError || isRateLimitError(err)) {
      return res.status(429).json({ error: message, code: 'RATE_LIMIT' });
    }
    if (err instanceof GeminiConfigError || err instanceof GeminiUnavailableError) {
      return res.status(503).json({ error: message, code: err.code });
    }
    console.error(`KrishiBot TTS error: ${message}`);
    return res.status(500).json({ error: message });
  }
});

// 6d. KrishiBot Server-Side Voice Transcription (gemini-3.5-transcribe)
app.post('/api/krishibot/transcribe', async (req, res) => {
  try {
    const { audioDataUrl, language } = req.body || {};
    if (typeof audioDataUrl !== 'string' || !audioDataUrl.startsWith('data:audio/')) {
      return res.status(400).json({ error: 'Valid audio recording is required for transcription.' });
    }
    const match = audioDataUrl.match(/^data:(audio\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ error: 'Unsupported audio recording format.' });
    }
    const rawMime = match[1].toLowerCase();
    const mimeType =
      rawMime === 'audio/x-m4a'
        ? 'audio/mp4'
        : rawMime === 'audio/wave' || rawMime === 'audio/x-wav'
        ? 'audio/wav'
        : rawMime;
    const base64Data = match[2];
    const validLang = language === 'hi' || language === 'bn' ? language : 'en';

    const result = await transcribeFarmerAudio({
      base64Data,
      mimeType,
      language: validLang,
    });
    return res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Voice transcription failed.';
    if (err instanceof GeminiRateLimitError || isRateLimitError(err)) {
      return res.status(429).json({ error: message, code: 'RATE_LIMIT' });
    }
    if (err instanceof GeminiConfigError || err instanceof GeminiUnavailableError) {
      return res.status(503).json({ error: message, code: err.code });
    }
    console.error(`KrishiBot transcribe error: ${message}`);
    return res.status(500).json({ error: message });
  }
});

// 6e. KrishiBot Dedicated AI PDF Report Builder
app.post('/api/krishibot/report', async (req, res) => {
  try {
    const { topic, history, language, appContext } = req.body || {};
    const validLang = language === 'hi' || language === 'bn' ? language : 'en';
    const cleanHistory = Array.isArray(history)
      ? history
          .filter(
            (h) =>
              h &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string'
          )
          .slice(-12)
      : [];

    const report = await generateAiPdfReport({
      topic: typeof topic === 'string' ? topic.trim().slice(0, 300) : undefined,
      conversation: cleanHistory,
      language: validLang,
      appContext: typeof appContext === 'object' && appContext !== null ? appContext : {},
    });
    return res.json({ report });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not build AI report right now.';
    if (err instanceof GeminiRateLimitError || isRateLimitError(err)) {
      return res.status(429).json({ error: message, code: 'RATE_LIMIT' });
    }
    if (err instanceof GeminiConfigError || err instanceof GeminiUnavailableError) {
      return res.status(503).json({ error: message, code: err.code });
    }
    console.error(`KrishiBot report error: ${message}`);
    return res.status(500).json({ error: message });
  }
});

// Return JSON 404 for unknown API paths (never HTML)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global JSON error handler for API errors (e.g., payload too large / malformed JSON)
app.use((err: Error & { status?: number; statusCode?: number }, req: Request, res: Response, next: NextFunction) => {
  if (!req.url.startsWith('/api')) {
    return next(err);
  }
  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    error:
      status === 413
        ? 'Uploaded file or audio is too large. Please try a smaller photo or shorter voice clip.'
        : err.message || 'Server error.',
  });
});

export default app;
