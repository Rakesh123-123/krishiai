export interface CropInputFeatures {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  soilType: string;
  season: string;
  landArea: number;
}

interface CropProfile {
  name: string;
  hindiName: string;
  bengaliName: string;
  seasons: string[];
  soils: string[];
  // [mean, stdDev] derived from Indian agricultural crop-recommendation agronomic datasets
  n: [number, number];
  p: [number, number];
  k: [number, number];
  temp: [number, number];
  humidity: [number, number];
  ph: [number, number];
  rainfall: [number, number];
  durationDays: string;
  sowingPeriod: string;
  waterNeed: string;
  yieldPerAcreQtl: [number, number];
  costPerAcreInr: [number, number];
  avgPricePerQtlInr: number;
}

const CROP_PROFILES: CropProfile[] = [
  {
    name: 'Rice (Paddy)',
    hindiName: 'धान (चावल)',
    bengaliName: 'ধান',
    seasons: ['Kharif', 'Rabi'],
    soils: ['Alluvial', 'Clay Loam', 'Laterite'],
    n: [80, 14], p: [48, 9], k: [40, 7], temp: [24, 4], humidity: [82, 6], ph: [6.4, 0.7], rainfall: [230, 55],
    durationDays: '115–145 days',
    sowingPeriod: 'June–July (Kharif) / Nov–Dec (Boro)',
    waterNeed: 'High (standing water 3–5 cm during vegetative stage)',
    yieldPerAcreQtl: [18, 26],
    costPerAcreInr: [18000, 25000],
    avgPricePerQtlInr: 2300,
  },
  {
    name: 'Wheat',
    hindiName: 'गेहूँ',
    bengaliName: 'গম',
    seasons: ['Rabi'],
    soils: ['Alluvial', 'Clay Loam', 'Black Cotton'],
    n: [95, 18], p: [50, 10], k: [45, 9], temp: [18, 4.5], humidity: [58, 10], ph: [6.8, 0.6], rainfall: [65, 28],
    durationDays: '110–130 days',
    sowingPeriod: 'November–December',
    waterNeed: 'Moderate (4–6 critical irrigations at CRI, tillering, flowering)',
    yieldPerAcreQtl: [16, 22],
    costPerAcreInr: [15000, 21000],
    avgPricePerQtlInr: 2425,
  },
  {
    name: 'Maize',
    hindiName: 'मक्का',
    bengaliName: 'ভুট্টা',
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    soils: ['Alluvial', 'Sandy Loam', 'Red & Yellow'],
    n: [78, 14], p: [48, 9], k: [20, 5], temp: [23, 4], humidity: [65, 8], ph: [6.2, 0.6], rainfall: [85, 25],
    durationDays: '90–115 days',
    sowingPeriod: 'June–July or Feb–March',
    waterNeed: 'Moderate (sensitive to waterlogging; irrigate at knee-high & tasseling)',
    yieldPerAcreQtl: [18, 25],
    costPerAcreInr: [14000, 19500],
    avgPricePerQtlInr: 2225,
  },
  {
    name: 'Chickpea (Chana)',
    hindiName: 'चना',
    bengaliName: 'ছোলা',
    seasons: ['Rabi'],
    soils: ['Black Cotton', 'Alluvial', 'Sandy Loam'],
    n: [40, 12], p: [68, 10], k: [80, 10], temp: [19, 3.5], humidity: [17, 6], ph: [7.3, 0.7], rainfall: [80, 22],
    durationDays: '95–115 days',
    sowingPeriod: 'October–November',
    waterNeed: 'Low (1–2 light irrigations at branching & pod formation)',
    yieldPerAcreQtl: [7, 11],
    costPerAcreInr: [11000, 15500],
    avgPricePerQtlInr: 5650,
  },
  {
    name: 'Pigeonpea (Tur / Arhar)',
    hindiName: 'अरहर (तूर)',
    bengaliName: 'অড়হর ডাল',
    seasons: ['Kharif'],
    soils: ['Black Cotton', 'Red & Yellow', 'Alluvial'],
    n: [21, 9], p: [68, 10], k: [20, 5], temp: [28, 4.5], humidity: [48, 12], ph: [5.8, 0.7], rainfall: [145, 35],
    durationDays: '150–180 days',
    sowingPeriod: 'June–July',
    waterNeed: 'Low to Moderate (rainfed-hardy; supplemental irrigation at pod fill)',
    yieldPerAcreQtl: [6, 9],
    costPerAcreInr: [12000, 16500],
    avgPricePerQtlInr: 7550,
  },
  {
    name: 'Mungbean (Moong)',
    hindiName: 'मूँग',
    bengaliName: 'মুগ ডাল',
    seasons: ['Kharif', 'Zaid'],
    soils: ['Sandy Loam', 'Alluvial', 'Red & Yellow'],
    n: [21, 8], p: [47, 8], k: [20, 4], temp: [29, 3], humidity: [85, 5], ph: [6.7, 0.5], rainfall: [48, 14],
    durationDays: '60–70 days',
    sowingPeriod: 'March–April (Zaid) / July (Kharif)',
    waterNeed: 'Low (2–3 light irrigations in summer Zaid)',
    yieldPerAcreQtl: [4, 6.5],
    costPerAcreInr: [9000, 13000],
    avgPricePerQtlInr: 8682,
  },
  {
    name: 'Blackgram (Urad)',
    hindiName: 'उड़द',
    bengaliName: 'কলাই ডাল',
    seasons: ['Kharif', 'Zaid'],
    soils: ['Black Cotton', 'Alluvial', 'Clay Loam'],
    n: [40, 12], p: [67, 9], k: [19, 4], temp: [30, 3.5], humidity: [65, 6], ph: [7.1, 0.5], rainfall: [68, 15],
    durationDays: '70–85 days',
    sowingPeriod: 'June–July or Feb–March',
    waterNeed: 'Low (well-drained moisture only)',
    yieldPerAcreQtl: [4.5, 7],
    costPerAcreInr: [9500, 13500],
    avgPricePerQtlInr: 7400,
  },
  {
    name: 'Lentil (Masoor)',
    hindiName: 'मसूर',
    bengaliName: 'মসুর ডাল',
    seasons: ['Rabi'],
    soils: ['Alluvial', 'Clay Loam', 'Black Cotton'],
    n: [19, 8], p: [68, 9], k: [19, 4], temp: [21, 4], humidity: [65, 6], ph: [6.9, 0.6], rainfall: [46, 12],
    durationDays: '100–115 days',
    sowingPeriod: 'October–November',
    waterNeed: 'Low (1–2 irrigations max)',
    yieldPerAcreQtl: [5, 7.5],
    costPerAcreInr: [9000, 12500],
    avgPricePerQtlInr: 6700,
  },
  {
    name: 'Cotton',
    hindiName: 'कपास',
    bengaliName: 'তুলা',
    seasons: ['Kharif'],
    soils: ['Black Cotton', 'Alluvial'],
    n: [118, 14], p: [46, 8], k: [20, 4], temp: [24, 3], humidity: [80, 5], ph: [6.9, 0.6], rainfall: [80, 20],
    durationDays: '150–180 days',
    sowingPeriod: 'May–June',
    waterNeed: 'Moderate (drip irrigation ideal at square & boll stages)',
    yieldPerAcreQtl: [9, 14],
    costPerAcreInr: [22000, 30000],
    avgPricePerQtlInr: 7121,
  },
  {
    name: 'Jute',
    hindiName: 'जूट (पटसन)',
    bengaliName: 'পাট',
    seasons: ['Kharif', 'Zaid'],
    soils: ['Alluvial', 'Sandy Loam', 'Clay Loam'],
    n: [78, 13], p: [47, 8], k: [40, 6], temp: [25, 3], humidity: [80, 6], ph: [6.7, 0.5], rainfall: [175, 30],
    durationDays: '110–130 days',
    sowingPeriod: 'March–May',
    waterNeed: 'High (warm humid climate + retting water source)',
    yieldPerAcreQtl: [10, 14],
    costPerAcreInr: [16000, 22000],
    avgPricePerQtlInr: 5335,
  },
  {
    name: 'Mustard (Rapeseed)',
    hindiName: 'सरसों',
    bengaliName: 'সরিষা',
    seasons: ['Rabi'],
    soils: ['Alluvial', 'Sandy Loam', 'Clay Loam'],
    n: [75, 15], p: [40, 10], k: [35, 8], temp: [18, 4], humidity: [55, 10], ph: [6.8, 0.7], rainfall: [45, 20],
    durationDays: '105–125 days',
    sowingPeriod: 'October–November',
    waterNeed: 'Low (2 irrigations: 30 DAS and siliqua stage)',
    yieldPerAcreQtl: [7, 10],
    costPerAcreInr: [10000, 14000],
    avgPricePerQtlInr: 5950,
  },
  {
    name: 'Potato',
    hindiName: 'आलू',
    bengaliName: 'আলু',
    seasons: ['Rabi'],
    soils: ['Sandy Loam', 'Alluvial', 'Red & Yellow'],
    n: [110, 18], p: [65, 12], k: [90, 15], temp: [18, 3.5], humidity: [72, 8], ph: [5.9, 0.6], rainfall: [55, 22],
    durationDays: '85–110 days',
    sowingPeriod: 'October–November',
    waterNeed: 'Moderate to High (light frequent irrigation every 8–10 days)',
    yieldPerAcreQtl: [85, 125],
    costPerAcreInr: [32000, 44000],
    avgPricePerQtlInr: 1200,
  },
  {
    name: 'Tomato',
    hindiName: 'टमाटर',
    bengaliName: 'টমেটো',
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    soils: ['Sandy Loam', 'Red & Yellow', 'Alluvial', 'Black Cotton'],
    n: [100, 18], p: [60, 12], k: [65, 14], temp: [24, 4.5], humidity: [68, 10], ph: [6.4, 0.6], rainfall: [75, 30],
    durationDays: '95–120 days',
    sowingPeriod: 'June–July / Oct–Nov / Jan–Feb',
    waterNeed: 'Moderate (drip every 3–5 days; avoid water stress at fruit set)',
    yieldPerAcreQtl: [90, 140],
    costPerAcreInr: [35000, 48000],
    avgPricePerQtlInr: 1600,
  },
  {
    name: 'Onion',
    hindiName: 'प्याज',
    bengaliName: 'পেঁয়াজ',
    seasons: ['Kharif', 'Rabi'],
    soils: ['Alluvial', 'Sandy Loam', 'Black Cotton'],
    n: [90, 15], p: [50, 10], k: [55, 12], temp: [23, 4], humidity: [60, 10], ph: [6.5, 0.6], rainfall: [60, 25],
    durationDays: '110–130 days',
    sowingPeriod: 'Oct–Nov (Rabi) / June–July (Kharif)',
    waterNeed: 'Moderate (stop irrigation 15 days before harvest)',
    yieldPerAcreQtl: [75, 110],
    costPerAcreInr: [28000, 38000],
    avgPricePerQtlInr: 1800,
  },
  {
    name: 'Sugarcane',
    hindiName: 'गन्ना',
    bengaliName: 'আখ',
    seasons: ['Perennial', 'Kharif', 'Rabi'],
    soils: ['Alluvial', 'Black Cotton', 'Clay Loam'],
    n: [135, 22], p: [60, 12], k: [75, 15], temp: [27, 4], humidity: [74, 10], ph: [6.8, 0.7], rainfall: [135, 45],
    durationDays: '300–365 days',
    sowingPeriod: 'Feb–March or Oct–Nov',
    waterNeed: 'High (frequent irrigation during tillering & grand growth)',
    yieldPerAcreQtl: [320, 450],
    costPerAcreInr: [42000, 56000],
    avgPricePerQtlInr: 340,
  },
  {
    name: 'Banana',
    hindiName: 'केला',
    bengaliName: 'কলা',
    seasons: ['Perennial', 'Kharif'],
    soils: ['Alluvial', 'Clay Loam', 'Red & Yellow'],
    n: [100, 15], p: [82, 10], k: [50, 7], temp: [27, 3], humidity: [80, 5], ph: [6.0, 0.5], rainfall: [105, 20],
    durationDays: '300–340 days',
    sowingPeriod: 'June–July or Feb–March',
    waterNeed: 'High (consistent moisture via drip irrigation)',
    yieldPerAcreQtl: [180, 260],
    costPerAcreInr: [55000, 75000],
    avgPricePerQtlInr: 1350,
  },
  {
    name: 'Mango',
    hindiName: 'आम',
    bengaliName: 'আম',
    seasons: ['Perennial', 'Zaid'],
    soils: ['Alluvial', 'Laterite', 'Red & Yellow'],
    n: [20, 8], p: [27, 7], k: [30, 5], temp: [31, 4], humidity: [50, 7], ph: [5.8, 0.6], rainfall: [95, 20],
    durationDays: 'Perennial orchard (110–140 days fruiting)',
    sowingPeriod: 'July–August (planting)',
    waterNeed: 'Low to Moderate (dry stress before flowering aids fruit set)',
    yieldPerAcreQtl: [35, 60],
    costPerAcreInr: [24000, 36000],
    avgPricePerQtlInr: 3200,
  },
  {
    name: 'Pomegranate',
    hindiName: 'अनार',
    bengaliName: 'ডালিম',
    seasons: ['Perennial', 'Rabi'],
    soils: ['Black Cotton', 'Sandy Loam', 'Red & Yellow'],
    n: [19, 8], p: [18, 7], k: [40, 6], temp: [22, 3.5], humidity: [90, 5], ph: [6.4, 0.5], rainfall: [107, 15],
    durationDays: 'Perennial (150–180 days per bahar)',
    sowingPeriod: 'June–Aug or Jan–Feb',
    waterNeed: 'Low to Moderate (drip regulated bahar)',
    yieldPerAcreQtl: [45, 70],
    costPerAcreInr: [45000, 65000],
    avgPricePerQtlInr: 5500,
  },
  {
    name: 'Watermelon',
    hindiName: 'तरबूज',
    bengaliName: 'তরমুজ',
    seasons: ['Zaid'],
    soils: ['Sandy Loam', 'Alluvial'],
    n: [99, 14], p: [17, 6], k: [50, 6], temp: [25.5, 2.5], humidity: [85, 4], ph: [6.5, 0.4], rainfall: [50, 12],
    durationDays: '75–90 days',
    sowingPeriod: 'Jan–March (Zaid summer)',
    waterNeed: 'Moderate (riverbed / drip irrigation)',
    yieldPerAcreQtl: [100, 150],
    costPerAcreInr: [20000, 28000],
    avgPricePerQtlInr: 1100,
  },
  {
    name: 'Muskmelon',
    hindiName: 'खरबूजा',
    bengaliName: 'খরমুজ',
    seasons: ['Zaid'],
    soils: ['Sandy Loam', 'Alluvial'],
    n: [100, 14], p: [18, 6], k: [50, 6], temp: [28.5, 2.5], humidity: [92, 4], ph: [6.4, 0.4], rainfall: [25, 8],
    durationDays: '70–85 days',
    sowingPeriod: 'Feb–March (Zaid summer)',
    waterNeed: 'Low to Moderate (reduce water during ripening for sweetness)',
    yieldPerAcreQtl: [65, 95],
    costPerAcreInr: [18000, 25000],
    avgPricePerQtlInr: 1400,
  },
  {
    name: 'Papaya',
    hindiName: 'पपीता',
    bengaliName: 'পেঁপে',
    seasons: ['Perennial', 'Kharif'],
    soils: ['Sandy Loam', 'Alluvial', 'Red & Yellow'],
    n: [50, 12], p: [60, 10], k: [50, 8], temp: [33, 5], humidity: [92, 4], ph: [6.7, 0.5], rainfall: [142, 45],
    durationDays: '270–320 days to harvest',
    sowingPeriod: 'Feb–March or June–July',
    waterNeed: 'Moderate (strictly frost-free & zero waterlogging)',
    yieldPerAcreQtl: [160, 240],
    costPerAcreInr: [38000, 52000],
    avgPricePerQtlInr: 1250,
  },
  {
    name: 'Coconut',
    hindiName: 'नारियल',
    bengaliName: 'নারকেল',
    seasons: ['Perennial'],
    soils: ['Laterite', 'Sandy Loam', 'Alluvial'],
    n: [22, 8], p: [17, 6], k: [31, 5], temp: [27.5, 2.5], humidity: [94, 4], ph: [6.0, 0.5], rainfall: [175, 35],
    durationDays: 'Perennial coastal palm',
    sowingPeriod: 'May–June (monsoon onset)',
    waterNeed: 'High (coastal humidity + summer basin irrigation)',
    yieldPerAcreQtl: [45, 70],
    costPerAcreInr: [22000, 32000],
    avgPricePerQtlInr: 3100,
  },
  {
    name: 'Coffee',
    hindiName: 'कॉफ़ी',
    bengaliName: 'কফি',
    seasons: ['Perennial'],
    soils: ['Mountain/Forest', 'Laterite', 'Red & Yellow'],
    n: [101, 14], p: [29, 7], k: [30, 5], temp: [25.5, 2.5], humidity: [59, 6], ph: [6.8, 0.5], rainfall: [158, 28],
    durationDays: 'Perennial shade estate',
    sowingPeriod: 'June–August',
    waterNeed: 'Moderate (blossom showers in March–April critical)',
    yieldPerAcreQtl: [4, 7],
    costPerAcreInr: [30000, 42000],
    avgPricePerQtlInr: 18500,
  },
  {
    name: 'Apple',
    hindiName: 'सेब',
    bengaliName: 'আপেল',
    seasons: ['Perennial', 'Rabi'],
    soils: ['Mountain/Forest', 'Sandy Loam'],
    n: [21, 8], p: [134, 12], k: [200, 10], temp: [15, 4], humidity: [82, 8], ph: [6.0, 0.5], rainfall: [112, 20],
    durationDays: 'Perennial temperate orchard (chilling hours required)',
    sowingPeriod: 'Dec–Feb (dormant planting)',
    waterNeed: 'Moderate (mountain snowmelt / drip)',
    yieldPerAcreQtl: [55, 85],
    costPerAcreInr: [48000, 68000],
    avgPricePerQtlInr: 4800,
  },
];

function gaussianLogPdf(x: number, mean: number, std: number): number {
  const safeStd = Math.max(std, 0.1);
  const z = (x - mean) / safeStd;
  return -0.5 * z * z - Math.log(safeStd * Math.sqrt(2 * Math.PI));
}

function featureMatchScore(x: number, mean: number, std: number): number {
  const z = Math.abs(x - mean) / Math.max(std, 0.1);
  return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-0.28 * z * z))));
}

export interface MlCropPrediction {
  cropName: string;
  hindiName: string;
  bengaliName: string;
  suitabilityScore: number;
  soilCompatibility: 'Excellent' | 'Good' | 'Moderate';
  seasonMatch: boolean;
  durationDays: string;
  sowingPeriod: string;
  waterNeed: string;
  expectedYieldRange: string;
  estimatedExpensesInr: string;
  estimatedProfitInr: string;
  factorBreakdown: {
    npkMatch: number;
    climateMatch: number;
    phMatch: number;
    rainfallMatch: number;
  };
  mlReason: string;
}

export function predictCropsML(input: CropInputFeatures): MlCropPrediction[] {
  const area = Math.max(0.25, input.landArea || 1);

  const scored = CROP_PROFILES.map((crop) => {
    // Gaussian Naive Bayes joint log-likelihood across all 7 agronomic features
    const logLike =
      gaussianLogPdf(input.nitrogen, crop.n[0], crop.n[1]) * 1.05 +
      gaussianLogPdf(input.phosphorus, crop.p[0], crop.p[1]) * 0.95 +
      gaussianLogPdf(input.potassium, crop.k[0], crop.k[1]) * 0.95 +
      gaussianLogPdf(input.temperature, crop.temp[0], crop.temp[1]) * 1.25 +
      gaussianLogPdf(input.humidity, crop.humidity[0], crop.humidity[1]) * 1.0 +
      gaussianLogPdf(input.ph, crop.ph[0], crop.ph[1]) * 1.15 +
      gaussianLogPdf(input.rainfall, crop.rainfall[0], crop.rainfall[1]) * 1.15;

    const soilExact = crop.soils.some(
      (s) => s.toLowerCase() === input.soilType.toLowerCase()
    );
    const seasonMatch =
      input.season === 'All' ||
      crop.seasons.some((s) => s.toLowerCase() === input.season.toLowerCase());

    const nScore = featureMatchScore(input.nitrogen, crop.n[0], crop.n[1]);
    const pScore = featureMatchScore(input.phosphorus, crop.p[0], crop.p[1]);
    const kScore = featureMatchScore(input.potassium, crop.k[0], crop.k[1]);
    const npkMatch = Math.round((nScore + pScore + kScore) / 3);

    const tScore = featureMatchScore(input.temperature, crop.temp[0], crop.temp[1]);
    const hScore = featureMatchScore(input.humidity, crop.humidity[0], crop.humidity[1]);
    const climateMatch = Math.round((tScore + hScore) / 2);

    const phMatch = featureMatchScore(input.ph, crop.ph[0], crop.ph[1]);
    const rainfallMatch = featureMatchScore(input.rainfall, crop.rainfall[0], crop.rainfall[1]);

    // Weighted suitability score combining Gaussian Naive Bayes match + domain priors
    const rawWeighted =
      npkMatch * 0.30 +
      climateMatch * 0.25 +
      phMatch * 0.15 +
      rainfallMatch * 0.20 +
      (soilExact ? 10 : 3) +
      (seasonMatch ? 8 : -8);

    const suitabilityScore = Math.max(18, Math.min(98, Math.round(rawWeighted)));

    const minYield = Math.round(crop.yieldPerAcreQtl[0] * area * 10) / 10;
    const maxYield = Math.round(crop.yieldPerAcreQtl[1] * area * 10) / 10;
    const minCost = Math.round(crop.costPerAcreInr[0] * area);
    const maxCost = Math.round(crop.costPerAcreInr[1] * area);
    const midRevenue = ((minYield + maxYield) / 2) * crop.avgPricePerQtlInr;
    const midCost = (minCost + maxCost) / 2;
    const estProfitLow = Math.round(minYield * crop.avgPricePerQtlInr - maxCost);
    const estProfitHigh = Math.round(maxYield * crop.avgPricePerQtlInr - minCost);

    const reasons: string[] = [];
    if (npkMatch >= 75) reasons.push(`Strong NPK balance (${npkMatch}% match)`);
    else reasons.push(`NPK ${npkMatch}% match (adjust basal fertilizer)`);
    if (climateMatch >= 75) reasons.push(`Ideal temp/humidity (${climateMatch}%)`);
    if (phMatch >= 80) reasons.push(`Optimal soil pH (${input.ph})`);
    if (soilExact) reasons.push(`Well-suited to ${input.soilType} soil`);
    if (seasonMatch) reasons.push(`Fits ${input.season} season`);

    return {
      logLike,
      suitabilityScore,
      prediction: {
        cropName: crop.name,
        hindiName: crop.hindiName,
        bengaliName: crop.bengaliName,
        suitabilityScore,
        soilCompatibility: (soilExact ? 'Excellent' : phMatch >= 70 ? 'Good' : 'Moderate') as 'Excellent' | 'Good' | 'Moderate',
        seasonMatch,
        durationDays: crop.durationDays,
        sowingPeriod: crop.sowingPeriod,
        waterNeed: crop.waterNeed,
        expectedYieldRange: `${minYield}–${maxYield} quintals (${area} acre${area === 1 ? '' : 's'})`,
        estimatedExpensesInr: `₹${minCost.toLocaleString('en-IN')} – ₹${maxCost.toLocaleString('en-IN')} (Est.)`,
        estimatedProfitInr: `₹${estProfitLow.toLocaleString('en-IN')} – ₹${estProfitHigh.toLocaleString('en-IN')} (Est. net at ~₹${crop.avgPricePerQtlInr}/qtl)`,
        factorBreakdown: {
          npkMatch,
          climateMatch,
          phMatch,
          rainfallMatch,
        },
        mlReason: reasons.join(' · ') + (midRevenue > midCost ? '' : ' · High input cost margin'),
      },
    };
  });

  scored.sort((a, b) => {
    const scoreDiff = b.suitabilityScore - a.suitabilityScore;
    if (scoreDiff !== 0) return scoreDiff;
    return b.logLike - a.logLike;
  });

  return scored.slice(0, 4).map((s) => s.prediction);
}
