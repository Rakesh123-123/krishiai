export type LanguageCode = 'en' | 'hi' | 'bn';

export function getLocaleCode(lang: LanguageCode): string {
  return lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
}

export interface TranslationStrings {
  // Brand & Auth
  tagline: string;
  indiaAgritech: string;
  welcomeTitle: string;
  welcomeDesc: string;
  welcomeHeroCaption: string;
  welcomeHeroTitle: string;
  login: string;
  createAccount: string;
  continueGuest: string;
  guestNotice: string;
  statsCrops: string;
  statsCropsSub: string;
  statsLive: string;
  statsLiveSub: string;
  statsLangs: string;
  statsLangsSub: string;
  back: string;
  welcomeBack: string;
  signInSubtitle: string;
  continueGoogle: string;
  orEmailLogin: string;
  emailOrMobile: string;
  password: string;
  rememberMe: string;
  forgotPassword: string;
  newToKrishiAI: string;
  createFarmerAccount: string;
  registerSubtitle: string;
  quickRegisterGoogle: string;
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  confirmPassword: string;
  state: string;
  district: string;
  languageLabel: string;
  farmLocation: string;
  landAreaAcres: string;
  alreadyHaveAccount: string;
  resetPassword: string;
  resetDesc: string;
  sendResetLink: string;
  resetSentMsg: string;

  // Navigation & Common
  loadingApp: string;
  dashboard: string;
  crops: string;
  disease: string;
  weather: string;
  fertilizer: string;
  market: string;
  myFarm: string;
  profitCalc: string;
  schemes: string;
  history: string;
  notifications: string;
  settings: string;
  admin: string;
  profile: string;
  logout: string;
  primaryModules: string;
  farmAndTools: string;
  guestMode: string;
  limitedAccess: string;
  farmerProfileLabel: string;
  krishiAiMenu: string;
  save: string;
  cancel: string;
  edit: string;
  deleteLabel: string;
  open: string;
  review: string;
  view: string;
  manage: string;
  search: string;
  setLabel: string;
  changeLabel: string;
  downloadReport: string;
  acresLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;

  // Dashboard
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  guestFarmer: string;
  farmer: string;
  defaultFieldSummary: string;
  farmingTip: string;
  quickModules: string;
  coreToolsBadge: string;
  recentActivity: string;
  viewAllHistory: string;
  liveLocalWeather: string;
  sevenDayForecastLink: string;
  humidity: string;
  wind: string;
  rainProb: string;
  loadingWeather: string;
  guestActivityPrompt: string;
  noActivityPrompt: string;
  cropRecPrefix: string;
  leafScanPrefix: string;
  fertPlanPrefix: string;
  suitabilityLabel: string;
  confidenceLabel: string;
  plotSingular: string;
  plotPlural: string;
  roiAndExpenses: string;
  pmKisanPmfby: string;
  unreadLabel: string;
  reminderLabel: string;
  advisoryLabel: string;
  noActiveAlerts: string;
  cityDistrictPlaceholder: string;
  useGpsTitle: string;
  modCropTitle: string;
  modCropSub: string;
  modDiseaseTitle: string;
  modDiseaseSub: string;
  modWeatherTitle: string;
  modWeatherSub: string;
  modFertTitle: string;
  modFertSub: string;
  modMarketTitle: string;
  modMarketSub: string;

  // Crops
  cropSubheading: string;
  cropTitle: string;
  syncLiveWeather: string;
  soilClimateInputs: string;
  soilHealthHint: string;
  soilType: string;
  season: string;
  nitrogenN: string;
  phosphorusP: string;
  potassiumK: string;
  soilPh: string;
  tempC: string;
  humidityPct: string;
  rainfallMm: string;
  areaAcres: string;
  runningMl: string;
  analyzeCrop: string;
  readyAnalysisTitle: string;
  readyAnalysisDesc: string;
  savedFavRecs: string;
  matchLabel: string;
  topRecommendedCrops: string;
  geminiEnriched: string;
  savedLabel: string;
  saveFavorite: string;
  rankLabel: string;
  soilCompatibility: string;
  inSeason: string;
  offSeason: string;
  selectedLabel: string;
  compareLabel: string;
  whyRecommended: string;
  durationLabel: string;
  sowingWindow: string;
  estYield: string;
  estExpenses: string;
  irrigationCare: string;
  estProfitRange: string;
  growingGuide: string;
  sideBySideCompare: string;
  metricLabel: string;

  // Disease
  diseaseSubheading: string;
  diseaseTitle: string;
  uploadPhoto: string;
  takePhoto: string;
  captureLeaf: string;
  acceptImage: string;
  retake: string;
  uploadCaptureTitle: string;
  uploadCaptureDesc: string;
  cropHintLabel: string;
  cropHintPlaceholder: string;
  inspectingLeaf: string;
  analyzeDisease: string;
  unclearImage: string;
  unclearImageDesc: string;
  severityLabel: string;
  scannedLabel: string;
  symptomsLabel: string;
  possibleCauses: string;
  organicTreatment: string;
  chemicalTreatment: string;
  preventionLabel: string;
  careInstructions: string;
  shareReport: string;
  prevScanHistory: string;
  scansCountLabel: string;
  guestScanHistory: string;
  noScanHistory: string;
  openReport: string;

  // Weather
  weatherSubheading: string;
  weatherTitle: string;
  searchCityPlaceholder: string;
  gpsLabel: string;
  fetchingWeather: string;
  feelsLike: string;
  highLabel: string;
  lowLabel: string;
  sunLabel: string;
  farmingWeatherAdvice: string;
  alertsLabel: string;
  onLabel: string;
  offLabel: string;
  bestIrrigationWindow: string;
  sprayingConditions: string;
  hourlyChartTitle: string;
  updatedLabel: string;
  sevenDayForecastTitle: string;
  dayLabel: string;
  conditionLabel: string;
  highLowLabel: string;
  rainMmLabel: string;
  maxWindLabel: string;
  tempUnitChart: string;
  rainProbChart: string;

  // Fertilizer
  fertSubheading: string;
  fertTitle: string;
  soilCropParams: string;
  cropLabel: string;
  cropGrowthStage: string;
  calculatingPlan: string;
  calculateFertilizer: string;
  npkChartTitle: string;
  yourSoil: string;
  targetBenchmark: string;
  recFertQuantities: string;
  ureaLabel: string;
  dapLabel: string;
  mopLabel: string;
  bagsLabel: string;
  estCost: string;
  approxMrp: string;
  organicFertOptions: string;
  appSchedule: string;
  safetyPrecautions: string;
  savedFertPlans: string;

  // Market
  marketSubheading: string;
  marketTitle: string;
  cropCommodity: string;
  allLabel: string;
  allStates: string;
  districtNearby: string;
  districtPlaceholder: string;
  fetchPrices: string;
  liveApiNotConfigured: string;
  liveFeedUnavailable: string;
  retryLiveFeed: string;
  liveMandiPrices: string;
  lastUpdated: string;
  sourcesLabel: string;
  noLiveMandiMatch: string;
  commodityLabel: string;
  marketDistrictLabel: string;
  minPrice: string;
  maxPrice: string;
  modalPrice: string;
  arrivalLabel: string;
  mspScheduleTitle: string;
  mspScheduleSub: string;
  prevMsp: string;
  currMsp: string;
  trackLabel: string;
  savedFavMandis: string;
  guestFavPrompt: string;
  emptyFavPrompt: string;

  // Farm Tools (My Farm, Profit, Schemes, Notifications, History)
  myFarmSubheading: string;
  myFarmTitle: string;
  editFarmPlot: string;
  addFarmPlot: string;
  farmNameReq: string;
  farmNamePlaceholder: string;
  landAreaLabel: string;
  unitLabel: string;
  currentCropsLabel: string;
  currentCropsPlaceholder: string;
  sowingDateLabel: string;
  harvestDateLabel: string;
  updatePlot: string;
  saveFarmPlot: string;
  guestFarmPrompt: string;
  noFarmsPrompt: string;
  cropsPrefix: string;
  notPlantedYet: string;
  sownPrefix: string;
  harvestPrefix: string;

  profitSubheading: string;
  profitTitle: string;
  cropNameLabel: string;
  seedsCost: string;
  fertCost: string;
  labourCost: string;
  irrigationCost: string;
  otherCost: string;
  estProduction: string;
  sellingPriceLabel: string;
  saveCalculation: string;
  financialSummary: string;
  totalInvestment: string;
  estRevenue: string;
  estNetProfit: string;
  estNetLoss: string;
  savedCalculations: string;

  schemesSubheading: string;
  schemesTitle: string;
  eligibilityLabel: string;
  requiredDocuments: string;
  officialPortal: string;

  notifSubheading: string;
  notifTitle: string;
  scheduleReminder: string;
  categoryLabel: string;
  titleReq: string;
  titlePlaceholder: string;
  detailsReq: string;
  detailsPlaceholder: string;
  dueDateLabel: string;
  createReminder: string;
  liveWeatherBriefing: string;
  noRemindersYet: string;

  historySubheading: string;
  historyTitle: string;
  downloadAllReports: string;
  guestHistoryPrompt: string;
  noCropHistory: string;
  noDiseaseHistory: string;
  noFertHistory: string;
  noProfitHistory: string;
  noChatHistory: string;

  // Profile & Settings
  profileSubheading: string;
  profileTitle: string;
  tabFarmerProfile: string;
  tabThemePrefs: string;
  tabLegal: string;
  tabSupport: string;
  guestSessionActive: string;
  guestProfileDesc: string;
  goToLogin: string;
  roleLabel: string;
  verifyEmailBtn: string;
  farmVillageLabel: string;
  totalLandAreaLabel: string;
  profilePhotoUrl: string;
  saveProfileBtn: string;
  changePasswordTitle: string;
  newPassPlaceholder: string;
  confirmPassPlaceholder: string;
  updatingLabel: string;
  updatePasswordBtn: string;
  sessionControlTitle: string;
  deleteAccountBtn: string;
  themePrefTitle: string;
  themePrefDesc: string;
  modeSuffix: string;
  prefLangTitle: string;
  notifPrefsTitle: string;
  weatherStormAlerts: string;
  mandiPriceAlerts: string;
  privacyPolicyTitle: string;
  privacyPolicyBody: string;
  termsDisclaimerTitle: string;
  termsDisclaimerBody: string;
  helpCentreTitle: string;
  helpQ1: string;
  helpA1: string;
  helpQ2: string;
  helpA2: string;
  helpQ3: string;
  helpA3: string;
  contactSupportTitle: string;
  supportSubjectPlaceholder: string;
  supportMsgPlaceholder: string;
  submittingLabel: string;
  sendSupportTicket: string;

  // KrishiBot
  askKrishiBot: string;
  krishiBotAiBtn: string;
  krishiBotTitle: string;
  krishiBotSubtitle: string;
  krishiBotWelcome: string;
  suggestedQuestions: string;
  krishiBotThinking: string;
  listenLabel: string;
  stopVoiceLabel: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: {
    tagline: 'Smart Farming, Better Future.',
    indiaAgritech: 'India Agritech Platform',
    welcomeTitle: 'Precision intelligence for every Indian acre.',
    welcomeDesc:
      'Get ML-backed crop recommendations, instant leaf disease screening, hyper-local weather advisories, fertilizer dosage plans, and multilingual AI support.',
    welcomeHeroCaption: 'KrishiAI Agronomic Intelligence',
    welcomeHeroTitle: 'Soil analysis, vision leaf diagnosis, and weather-timed field guidance in one place.',
    login: 'Login',
    createAccount: 'Create Account',
    continueGuest: 'Continue as Guest',
    guestNotice: 'Guest mode provides limited preview access. Sign in to save farms, scans, and history.',
    statsCrops: '24 Crops',
    statsCropsSub: 'ML Suitability Engine',
    statsLive: 'Live',
    statsLiveSub: 'Open-Meteo Weather',
    statsLangs: '3 Languages',
    statsLangsSub: 'English · हिन्दी · বাংলা',
    back: 'Back',
    welcomeBack: 'Welcome back',
    signInSubtitle: 'Sign in to access your saved farms, scans, and KrishiBot history.',
    continueGoogle: 'Continue with Google',
    orEmailLogin: 'or email login',
    emailOrMobile: 'Email address or Mobile number',
    password: 'Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    newToKrishiAI: 'New to KrishiAI?',
    createFarmerAccount: 'Create Farmer Account',
    registerSubtitle: 'Register your farm profile for tailored recommendations and saved reports.',
    quickRegisterGoogle: 'Quick Register with Google',
    fullName: 'Full Name',
    mobileNumber: 'Mobile Number',
    emailAddress: 'Email Address',
    confirmPassword: 'Confirm Password',
    state: 'State',
    district: 'District',
    languageLabel: 'Language',
    farmLocation: 'Farm Location',
    landAreaAcres: 'Land Area (Acres)',
    alreadyHaveAccount: 'Already have an account?',
    resetPassword: 'Reset Password',
    resetDesc: 'Enter your registered email address and we will send a password reset link.',
    sendResetLink: 'Send Reset Link',
    resetSentMsg: 'Reset link sent. Check your inbox and spam folder.',

    loadingApp: 'Loading KrishiAI...',
    dashboard: 'Dashboard',
    crops: 'Crops',
    disease: 'Disease',
    weather: 'Weather',
    fertilizer: 'Fertilizer',
    market: 'Market',
    myFarm: 'My Farm',
    profitCalc: 'Profit Calculator',
    schemes: 'Govt Schemes',
    history: 'History',
    notifications: 'Alerts',
    settings: 'Settings',
    admin: 'Admin',
    profile: 'Profile',
    logout: 'Logout',
    primaryModules: 'Primary Modules',
    farmAndTools: 'Farm & Tools',
    guestMode: 'Guest Mode',
    limitedAccess: 'Limited Access',
    farmerProfileLabel: 'Farmer Profile',
    krishiAiMenu: 'KrishiAI Menu',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    deleteLabel: 'Delete',
    open: 'Open',
    review: 'Review',
    view: 'View',
    manage: 'Manage',
    search: 'Search',
    setLabel: 'Set',
    changeLabel: 'Change',
    downloadReport: 'Download Report',
    acresLabel: 'acres',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',

    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    guestFarmer: 'Guest Farmer',
    farmer: 'Farmer',
    defaultFieldSummary:
      'Check local weather conditions, run soil crop diagnostics, or ask KrishiBot for crop guidance.',
    farmingTip: 'Farming Tip of the Day',
    quickModules: 'Core Farming Modules',
    coreToolsBadge: '5 Core AI & Live Tools',
    recentActivity: 'Recent Farm Activity',
    viewAllHistory: 'View All History',
    liveLocalWeather: 'Live Local Weather',
    sevenDayForecastLink: '7-Day Forecast',
    humidity: 'Humidity',
    wind: 'Wind',
    rainProb: 'Rain Prob',
    loadingWeather: 'Loading live Open-Meteo weather...',
    guestActivityPrompt:
      'Sign in with your farmer account to automatically save crop recommendations, leaf disease scans, and fertilizer plans across devices.',
    noActivityPrompt:
      'No saved activity yet. Run your first Crop Recommendation or Leaf Disease Scan to see results here.',
    cropRecPrefix: 'Crop Recommendation',
    leafScanPrefix: 'Leaf Scan',
    fertPlanPrefix: 'Fertilizer Plan',
    suitabilityLabel: 'Suitability',
    confidenceLabel: 'Confidence',
    plotSingular: 'plot',
    plotPlural: 'plots',
    roiAndExpenses: 'ROI & Expenses',
    pmKisanPmfby: 'PM-KISAN & PMFBY',
    unreadLabel: 'unread',
    reminderLabel: 'Reminder',
    advisoryLabel: 'Advisory',
    noActiveAlerts: 'No active alerts. Visit Notifications to set irrigation, fertilizer, or harvest reminders.',
    cityDistrictPlaceholder: 'City or district (e.g. Nashik)',
    useGpsTitle: 'Use current GPS location',
    modCropTitle: 'AI Crop Recommendation',
    modCropSub: 'ML soil & climate suitability',
    modDiseaseTitle: 'Leaf Disease Detection',
    modDiseaseSub: 'Camera & gallery pathology scan',
    modWeatherTitle: 'Smart Weather Forecast',
    modWeatherSub: '7-day forecast & spray window',
    modFertTitle: 'Smart Fertilizer Guide',
    modFertSub: 'NPK dosage & bag calculator',
    modMarketTitle: 'Agricultural Market',
    modMarketSub: 'Mandi prices & MSP benchmarks',

    cropSubheading: 'Gaussian Naive Bayes ML Model · Season & Soil Scoring',
    cropTitle: 'AI Crop Recommendation',
    syncLiveWeather: 'Sync Live Weather',
    soilClimateInputs: 'Soil & Climate Inputs',
    soilHealthHint: 'Enter values from your Soil Health Card or field estimate.',
    soilType: 'Soil Type',
    season: 'Season',
    nitrogenN: 'Nitrogen (N)',
    phosphorusP: 'Phosphorus (P)',
    potassiumK: 'Potassium (K)',
    soilPh: 'Soil pH',
    tempC: 'Temp (°C)',
    humidityPct: 'Humidity (%)',
    rainfallMm: 'Rainfall (mm)',
    areaAcres: 'Area (Acres)',
    runningMl: 'Running ML Suitability Model...',
    analyzeCrop: 'Get Crop Recommendation',
    readyAnalysisTitle: 'Ready for Soil & Climate Analysis',
    readyAnalysisDesc:
      'Submit your NPK levels, pH, seasonal rainfall, and location to receive top ML-scored crops with yield, expense, and profit estimates.',
    savedFavRecs: 'Saved Favourite Recommendations',
    matchLabel: 'match',
    topRecommendedCrops: 'Top Recommended Crops',
    geminiEnriched: 'Gemini Agronomy Enriched',
    savedLabel: 'Saved',
    saveFavorite: 'Save Favourite',
    rankLabel: 'Rank',
    soilCompatibility: 'Soil Compatibility',
    inSeason: 'In-Season',
    offSeason: 'Off-Season',
    selectedLabel: 'Selected',
    compareLabel: 'Compare',
    whyRecommended: 'Why Recommended',
    durationLabel: 'Duration',
    sowingWindow: 'Sowing Window',
    estYield: 'Est. Yield',
    estExpenses: 'Est. Expenses',
    irrigationCare: 'Irrigation & Care',
    estProfitRange: 'Estimated Profit Range',
    growingGuide: 'Growing Guide',
    sideBySideCompare: 'Side-by-Side Crop Comparison',
    metricLabel: 'Metric',

    diseaseSubheading: 'Multimodal Plant Pathology · Camera & Gallery Screening',
    diseaseTitle: 'AI Crop Disease Detection',
    uploadPhoto: 'Upload Photo',
    takePhoto: 'Take Photo',
    captureLeaf: 'Capture Leaf',
    acceptImage: 'Accept Image',
    retake: 'Retake',
    uploadCaptureTitle: 'Upload or Capture a Leaf Photo',
    uploadCaptureDesc:
      'Take a close-up daylight photo showing leaf spots, curling, or discoloration (JPG/PNG).',
    cropHintLabel: 'Crop Name (Optional hint)',
    cropHintPlaceholder: 'e.g. Tomato, Rice, Potato, Wheat',
    inspectingLeaf: 'Inspecting Leaf Pathology...',
    analyzeDisease: 'Analyze Disease',
    unclearImage: 'Unclear or Unsupported Image',
    unclearImageDesc:
      'The uploaded photo does not clearly show a recognizable crop leaf. Please capture a sharp, well-lit close-up of the affected leaf.',
    severityLabel: 'Severity',
    scannedLabel: 'Scanned',
    symptomsLabel: 'Symptoms',
    possibleCauses: 'Possible Causes',
    organicTreatment: 'Organic Treatment',
    chemicalTreatment: 'Chemical Treatment Info',
    preventionLabel: 'Prevention',
    careInstructions: 'Crop Care Instructions',
    shareReport: 'Share Report',
    prevScanHistory: 'Previous Scan History',
    scansCountLabel: 'scans',
    guestScanHistory: 'Sign in to save your leaf scan history and download past reports anytime.',
    noScanHistory: 'No previous disease scans recorded yet.',
    openReport: 'Open Report',

    weatherSubheading: 'Live Open-Meteo Meteorological Feed · 7-Day Agronomy Forecast',
    weatherTitle: 'Smart Weather Forecast',
    searchCityPlaceholder: 'District or city (e.g. Nashik)',
    gpsLabel: 'GPS',
    fetchingWeather: 'Fetching live meteorological data...',
    feelsLike: 'Feels like',
    highLabel: 'High',
    lowLabel: 'Low',
    sunLabel: 'Sun',
    farmingWeatherAdvice: 'Farming Weather Advice',
    alertsLabel: 'Alerts',
    onLabel: 'On',
    offLabel: 'Off',
    bestIrrigationWindow: 'Best Irrigation Window',
    sprayingConditions: 'Spraying Conditions',
    hourlyChartTitle: '24-Hour Temperature & Rain Probability',
    updatedLabel: 'Updated',
    sevenDayForecastTitle: '7-Day Forecast',
    dayLabel: 'Day',
    conditionLabel: 'Condition',
    highLowLabel: 'High / Low',
    rainMmLabel: 'Rain (mm)',
    maxWindLabel: 'Max Wind',
    tempUnitChart: 'Temp (°C)',
    rainProbChart: 'Rain Prob (%)',

    fertSubheading: 'NPK Stoichiometry Calculator · Organic & Mineral Guidance',
    fertTitle: 'Smart Fertilizer Guide',
    soilCropParams: 'Soil & Crop Parameters',
    cropLabel: 'Crop',
    cropGrowthStage: 'Crop Growth Stage',
    calculatingPlan: 'Calculating Nutrient Plan...',
    calculateFertilizer: 'Calculate Fertilizer Plan',
    npkChartTitle: 'Soil NPK vs Optimal Benchmark (kg/ha)',
    yourSoil: 'Your Soil',
    targetBenchmark: 'Target Benchmark',
    recFertQuantities: 'Recommended Fertilizer Quantities',
    ureaLabel: 'Urea (46% N)',
    dapLabel: 'DAP (18-46-0)',
    mopLabel: 'MOP (60% K)',
    bagsLabel: 'bags',
    estCost: 'Est. Cost',
    approxMrp: 'Approx. MRP',
    organicFertOptions: 'Organic Fertilizer Options',
    appSchedule: 'Application Schedule & Instructions',
    safetyPrecautions: 'Safety Precautions & Verification',
    savedFertPlans: 'Saved Fertilizer Plans',

    marketSubheading: 'AGMARKNET Mandi Integration & Official Govt. MSP Reference',
    marketTitle: 'Agricultural Market Prices',
    cropCommodity: 'Crop / Commodity',
    allLabel: 'All',
    allStates: 'All States',
    districtNearby: 'District / Nearby Market',
    districtPlaceholder: 'e.g. Hooghly, Nashik',
    fetchPrices: 'Fetch Prices',
    liveApiNotConfigured: 'Live AGMARKNET Mandi API Not Configured',
    liveFeedUnavailable: 'Live AGMARKNET Feed Temporarily Unavailable',
    retryLiveFeed: 'Retry Live Feed',
    liveMandiPrices: 'Live Mandi Prices',
    lastUpdated: 'Last updated',
    sourcesLabel: 'Sources',
    noLiveMandiMatch: 'No live records matched your current filter. Try clearing the district or selecting All States.',
    commodityLabel: 'Commodity',
    marketDistrictLabel: 'Market & District',
    minPrice: 'Min (₹/Qtl)',
    maxPrice: 'Max (₹/Qtl)',
    modalPrice: 'Modal (₹/Qtl)',
    arrivalLabel: 'Arrival',
    mspScheduleTitle: 'Govt. MSP Reference Schedule (Non-Live Policy Benchmark)',
    mspScheduleSub: 'Source: CACP / Government of India Minimum Support Price (INR per Quintal / 100 kg)',
    prevMsp: 'Prev MSP',
    currMsp: 'Current MSP',
    trackLabel: 'Track',
    savedFavMandis: 'Saved Favourite Crops & Mandis',
    guestFavPrompt: 'Sign in to save favourite crops, local mandis, and target price alerts.',
    emptyFavPrompt: 'Click Save next to any crop or live mandi row to track it here.',

    myFarmSubheading: 'Multi-Plot Agricultural Registry',
    myFarmTitle: 'My Farm Management',
    editFarmPlot: 'Edit Farm Plot',
    addFarmPlot: 'Add New Farm Plot',
    farmNameReq: 'Farm Name *',
    farmNamePlaceholder: 'e.g. North Paddy Field',
    landAreaLabel: 'Land Area',
    unitLabel: 'Unit',
    currentCropsLabel: 'Current Crops',
    currentCropsPlaceholder: 'e.g. Rice (Swarna), Mustard',
    sowingDateLabel: 'Sowing Date',
    harvestDateLabel: 'Expected Harvest Date',
    updatePlot: 'Update Plot',
    saveFarmPlot: 'Save Farm Plot',
    guestFarmPrompt: 'Sign in to manage multiple farm plots, track sowing & harvest schedules, and link plots to KrishiBot.',
    noFarmsPrompt: 'No farm plots registered yet. Add your first farm plot using the form.',
    cropsPrefix: 'Crops',
    notPlantedYet: 'Not planted yet',
    sownPrefix: 'Sown',
    harvestPrefix: 'Harvest',

    profitSubheading: 'Season Expense & Return Ledger',
    profitTitle: 'Farm Profit Calculator',
    cropNameLabel: 'Crop Name',
    seedsCost: 'Seeds (₹)',
    fertCost: 'Fertilizer (₹)',
    labourCost: 'Labour (₹)',
    irrigationCost: 'Irrigation (₹)',
    otherCost: 'Other Costs (₹)',
    estProduction: 'Est. Production (Quintals)',
    sellingPriceLabel: 'Selling Price (₹/Quintal)',
    saveCalculation: 'Save Calculation',
    financialSummary: 'Financial Summary (Estimated)',
    totalInvestment: 'Total Investment',
    estRevenue: 'Estimated Revenue',
    estNetProfit: 'Estimated Net Profit',
    estNetLoss: 'Estimated Net Loss',
    savedCalculations: 'Saved Calculations',

    schemesSubheading: 'Central & State Agricultural Welfare Directory',
    schemesTitle: 'Government Farming Schemes',
    eligibilityLabel: 'Eligibility',
    requiredDocuments: 'Required Documents',
    officialPortal: 'Official Portal',

    notifSubheading: 'Irrigation, Fertilizer, Harvest & Weather Alerts',
    notifTitle: 'Notifications & Reminders',
    scheduleReminder: 'Schedule Farm Reminder',
    categoryLabel: 'Category',
    titleReq: 'Title *',
    titlePlaceholder: 'e.g. Second Urea top-dressing',
    detailsReq: 'Details *',
    detailsPlaceholder: 'Apply 25 kg Urea/acre after morning irrigation.',
    dueDateLabel: 'Due Date',
    createReminder: 'Create Reminder',
    liveWeatherBriefing: 'Live Weather Briefing',
    noRemindersYet: 'No scheduled alerts or reminders yet.',

    historySubheading: 'Saved AI Reports & Conversation Logs',
    historyTitle: 'Activity History',
    downloadAllReports: 'Download All Reports',
    guestHistoryPrompt: 'Sign in to access saved crop recommendations, disease scans, fertilizer plans, profit ledgers, and KrishiBot chat history.',
    noCropHistory: 'No crop recommendations saved yet.',
    noDiseaseHistory: 'No leaf disease scans saved yet.',
    noFertHistory: 'No fertilizer plans saved yet.',
    noProfitHistory: 'No profit calculations saved yet.',
    noChatHistory: 'No KrishiBot chat history saved yet.',

    profileSubheading: 'Account, Appearance, Language & Help Centre',
    profileTitle: 'Profile & Settings',
    tabFarmerProfile: 'Farmer Profile',
    tabThemePrefs: 'Theme & Preferences',
    tabLegal: 'Privacy & Terms',
    tabSupport: 'Help & Support',
    guestSessionActive: 'Guest Session Active',
    guestProfileDesc: 'You are currently browsing in Guest mode. Sign in or create a Farmer account to edit your profile, save farm plots, and sync history.',
    goToLogin: 'Go to Login / Sign Up',
    roleLabel: 'Role',
    verifyEmailBtn: 'Verify Email Address',
    farmVillageLabel: 'Farm Village / Block',
    totalLandAreaLabel: 'Total Land Area (Acres)',
    profilePhotoUrl: 'Profile Photo URL (Optional)',
    saveProfileBtn: 'Save Profile',
    changePasswordTitle: 'Change Password',
    newPassPlaceholder: 'New password (min 6 chars)',
    confirmPassPlaceholder: 'Confirm new password',
    updatingLabel: 'Updating...',
    updatePasswordBtn: 'Update Password',
    sessionControlTitle: 'Session & Account Control',
    deleteAccountBtn: 'Delete Account',
    themePrefTitle: 'Theme Preference',
    themePrefDesc: 'Choose Light Mode (crisp white & forest green), Dark Mode (deep forest green), or System Default.',
    modeSuffix: 'Mode',
    prefLangTitle: 'Preferred App & KrishiBot Language',
    notifPrefsTitle: 'Notification Preferences',
    weatherStormAlerts: 'Weather & Storm Alerts',
    mandiPriceAlerts: 'Mandi Price Alerts',
    privacyPolicyTitle: 'Privacy Policy',
    privacyPolicyBody:
      'KrishiAI stores farmer account profiles, farm plots, and agronomic history inside your private Firebase Firestore scope. Leaf photos submitted for disease detection are processed securely on our server and are not sold or shared with third-party advertisers.',
    termsDisclaimerTitle: 'Terms & Agronomic Disclaimer',
    termsDisclaimerBody:
      'ML crop suitability scores, AI leaf pathology screening, and fertilizer estimates are decision-support aids. Always validate chemical treatments and nutrient dosages against an official Soil Health Card and local Krishi Vigyan Kendra (KVK) guidance.',
    helpCentreTitle: 'Help Centre',
    helpQ1: 'How are live AGMARKNET Mandi prices fetched?',
    helpA1: 'KrishiAI connects to live AGMARKNET mandi feeds and Government MSP schedules so you always get verified rates.',
    helpQ2: 'Why did Disease Detection say Unclear Image?',
    helpA2: 'To avoid false diagnoses, KrishiAI rejects blurry, dark, or non-plant photos. Retake in bright daylight close to the leaf.',
    helpQ3: 'Kisan Call Centre Helpline (India)',
    helpA3: 'Toll-free agricultural helpline: 1800-180-1551 (6 AM – 10 PM).',
    contactSupportTitle: 'Contact KrishiAI Support',
    supportSubjectPlaceholder: 'Subject (e.g. Soil test query)',
    supportMsgPlaceholder: 'Describe your question or issue...',
    submittingLabel: 'Submitting...',
    sendSupportTicket: 'Send Support Ticket',

    askKrishiBot: 'Ask KrishiBot',
    krishiBotAiBtn: 'KrishiBot AI',
    krishiBotTitle: 'KrishiBot',
    krishiBotSubtitle: 'Multilingual Farming AI',
    krishiBotWelcome:
      'Namaste! I am KrishiBot. I can check your farm profile, local weather, crop suitability, leaf diseases, fertilizers, mandi prices, and government schemes in English, Hindi, or Bengali.',
    suggestedQuestions: 'Suggested Farming Questions',
    krishiBotThinking: 'KrishiBot is thinking...',
    listenLabel: 'Listen',
    stopVoiceLabel: 'Stop Voice',
  },
  hi: {
    tagline: 'स्मार्ट खेती, बेहतर भविष्य।',
    indiaAgritech: 'भारतीय कृषि-तकनीक मंच',
    welcomeTitle: 'हर भारतीय खेत के लिए सटीक कृषि सहायता।',
    welcomeDesc:
      'मशीन लर्निंग आधारित फसल सलाह, पत्तियों के रोग की जांच, लाइव मौसम चेतावनी, उर्वरक गणना और हिंदी में कृषिबॉट सहायता पाएं।',
    welcomeHeroCaption: 'कृषि-एआई कृषि बुद्धिमत्ता',
    welcomeHeroTitle: 'मिट्टी परीक्षण, पत्तियों के रोग की जांच और मौसम-आधारित खेती सलाह एक ही स्थान पर।',
    login: 'लॉगिन करें',
    createAccount: 'नया खाता बनाएं',
    continueGuest: 'अतिथि के रूप में जारी रखें',
    guestNotice: 'अतिथि मोड में सीमित सुविधाएं हैं। खेत और इतिहास सहेजने के लिए लॉगिन करें।',
    statsCrops: '24 फसलें',
    statsCropsSub: 'एमएल उपयुक्तता इंजन',
    statsLive: 'लाइव',
    statsLiveSub: 'ओपन-मेटियो मौसम',
    statsLangs: '3 भाषाएं',
    statsLangsSub: 'English · हिन्दी · বাংলা',
    back: 'वापस',
    welcomeBack: 'वापसी पर स्वागत है',
    signInSubtitle: 'अपने सहेजे गए खेत, जांच और कृषिबॉट इतिहास देखने के लिए लॉगिन करें।',
    continueGoogle: 'Google से जारी रखें',
    orEmailLogin: 'या ईमेल से लॉगिन करें',
    emailOrMobile: 'ईमेल पता या मोबाइल नंबर',
    password: 'पासवर्ड',
    rememberMe: 'मुझे याद रखें',
    forgotPassword: 'पासवर्ड भूल गए?',
    newToKrishiAI: 'KrishiAI पर नए हैं?',
    createFarmerAccount: 'किसान खाता बनाएं',
    registerSubtitle: 'सटीक सलाह और रिपोर्ट सहेजने के लिए अपना कृषि प्रोफ़ाइल बनाएं।',
    quickRegisterGoogle: 'Google से त्वरित पंजीकरण करें',
    fullName: 'पूरा नाम',
    mobileNumber: 'मोबाइल नंबर',
    emailAddress: 'ईमेल पता',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    state: 'राज्य',
    district: 'जिला',
    languageLabel: 'भाषा',
    farmLocation: 'खेत का स्थान',
    landAreaAcres: 'भूमि क्षेत्र (एकड़)',
    alreadyHaveAccount: 'पहले से खाता है?',
    resetPassword: 'पासवर्ड रीसेट करें',
    resetDesc: 'अपना पंजीकृत ईमेल पता दर्ज करें और हम आपको रीसेट लिंक भेजेंगे।',
    sendResetLink: 'रीसेट लिंक भेजें',
    resetSentMsg: 'रीसेट लिंक भेज दिया गया है। अपना इनबॉक्स और स्पैम फ़ोल्डर जांचें।',

    loadingApp: 'KrishiAI लोड हो रहा है...',
    dashboard: 'डैशबोर्ड',
    crops: 'फसलें',
    disease: 'रोग जांच',
    weather: 'मौसम',
    fertilizer: 'उर्वरक',
    market: 'मंडी भाव',
    myFarm: 'मेरा खेत',
    profitCalc: 'लाभ कैलकुलेटर',
    schemes: 'सरकारी योजनाएं',
    history: 'इतिहास',
    notifications: 'अलर्ट',
    settings: 'सेटिंग्स',
    admin: 'एडमिन',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉगआउट',
    primaryModules: 'मुख्य सेवाएं',
    farmAndTools: 'खेत और उपकरण',
    guestMode: 'अतिथि मोड',
    limitedAccess: 'सीमित पहुंच',
    farmerProfileLabel: 'किसान प्रोफ़ाइल',
    krishiAiMenu: 'KrishiAI मेनू',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    edit: 'संपादित करें',
    deleteLabel: 'हटाएं',
    open: 'खोलें',
    review: 'समीक्षा करें',
    view: 'देखें',
    manage: 'प्रबंधित करें',
    search: 'खोजें',
    setLabel: 'सेट करें',
    changeLabel: 'बदलें',
    downloadReport: 'रिपोर्ट डाउनलोड करें',
    acresLabel: 'एकड़',
    themeLight: 'लाइट',
    themeDark: 'डार्क',
    themeSystem: 'सिस्टम',

    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    guestFarmer: 'अतिथि किसान',
    farmer: 'किसान',
    defaultFieldSummary:
      'स्थानीय मौसम देखें, मिट्टी आधारित फसल विश्लेषण करें या कृषिबॉट से सलाह पूछें।',
    farmingTip: 'आज की खेती सलाह',
    quickModules: 'मुख्य कृषि सेवाएं',
    coreToolsBadge: '5 प्रमुख एआई और लाइव उपकरण',
    recentActivity: 'हाल की गतिविधि',
    viewAllHistory: 'पूरा इतिहास देखें',
    liveLocalWeather: 'लाइव स्थानीय मौसम',
    sevenDayForecastLink: '7-दिन का पूर्वानुमान',
    humidity: 'नमी',
    wind: 'हवा',
    rainProb: 'बारिश संभावना',
    loadingWeather: 'लाइव मौसम लोड हो रहा है...',
    guestActivityPrompt:
      'फसल सलाह, पत्तियों के रोग की जांच और उर्वरक योजनाएं सहेजने के लिए अपने किसान खाते से लॉगिन करें।',
    noActivityPrompt:
      'अभी तक कोई गतिविधि सहेजी नहीं गई है। परिणाम देखने के लिए फसल सलाह या रोग जांच चलाएं।',
    cropRecPrefix: 'फसल सुझाव',
    leafScanPrefix: 'पत्ती जांच',
    fertPlanPrefix: 'उर्वरक योजना',
    suitabilityLabel: 'उपयुक्तता',
    confidenceLabel: 'विश्वास स्तर',
    plotSingular: 'खेत',
    plotPlural: 'खेत',
    roiAndExpenses: 'लाभ व खर्च',
    pmKisanPmfby: 'PM-KISAN व PMFBY',
    unreadLabel: 'अपठित',
    reminderLabel: 'रिमाइंडर',
    advisoryLabel: 'सलाह',
    noActiveAlerts: 'कोई सक्रिय अलर्ट नहीं है। सिंचाई, खाद या कटाई रिमाइंडर जोड़ने के लिए अलर्ट खोलें।',
    cityDistrictPlaceholder: 'शहर या जिला (जैसे नासिक)',
    useGpsTitle: 'वर्तमान GPS स्थान उपयोग करें',
    modCropTitle: 'एआई फसल सुझाव',
    modCropSub: 'मिट्टी व मौसम उपयुक्तता मॉडल',
    modDiseaseTitle: 'पत्ती रोग पहचान',
    modDiseaseSub: 'कैमरा और गैलरी रोग जांच',
    modWeatherTitle: 'स्मार्ट मौसम पूर्वानुमान',
    modWeatherSub: '7-दिन का मौसम व छिड़काव समय',
    modFertTitle: 'स्मार्ट उर्वरक गाइड',
    modFertSub: 'NPK मात्रा व बोरी कैलकुलेटर',
    modMarketTitle: 'कृषि मंडी बाजार',
    modMarketSub: 'मंडी भाव व सरकारी MSP दरें',

    cropSubheading: 'गॉसियन नाइव बेज़ एमएल मॉडल · मौसम और मिट्टी स्कोरिंग',
    cropTitle: 'एआई फसल सुझाव',
    syncLiveWeather: 'लाइव मौसम जोड़ें',
    soilClimateInputs: 'मिट्टी और जलवायु विवरण',
    soilHealthHint: 'अपने सॉइल हेल्थ कार्ड या खेत के अनुमान से मान दर्ज करें।',
    soilType: 'मिट्टी का प्रकार',
    season: 'मौसम / सीजन',
    nitrogenN: 'नाइट्रोजन (N)',
    phosphorusP: 'फास्फोरस (P)',
    potassiumK: 'पोटाश (K)',
    soilPh: 'मिट्टी pH',
    tempC: 'तापमान (°C)',
    humidityPct: 'नमी (%)',
    rainfallMm: 'वर्षा (mm)',
    areaAcres: 'क्षेत्र (एकड़)',
    runningMl: 'एमएल मॉडल चल रहा है...',
    analyzeCrop: 'फसल सुझाव पाएं',
    readyAnalysisTitle: 'मिट्टी और जलवायु विश्लेषण के लिए तैयार',
    readyAnalysisDesc:
      'उपज, लागत और लाभ के अनुमान के साथ शीर्ष फसल सुझाव पाने के लिए अपने NPK, pH और स्थान का विवरण जमा करें।',
    savedFavRecs: 'सहेजे गए पसंदीदा सुझाव',
    matchLabel: 'मेल',
    topRecommendedCrops: 'शीर्ष अनुशंसित फसलें',
    geminiEnriched: 'एआई कृषि सलाह सहित',
    savedLabel: 'सहेजा गया',
    saveFavorite: 'पसंदीदा में सहेजें',
    rankLabel: 'रैंक',
    soilCompatibility: 'मिट्टी अनुकूलता',
    inSeason: 'सीजन के अनुकूल',
    offSeason: 'गैर-सीजन',
    selectedLabel: 'चयनित',
    compareLabel: 'तुलना करें',
    whyRecommended: 'सिफारिश क्यों',
    durationLabel: 'अवधि',
    sowingWindow: 'बुवाई समय',
    estYield: 'अनुमानित उपज',
    estExpenses: 'अनुमानित लागत',
    irrigationCare: 'सिंचाई और देखभाल',
    estProfitRange: 'अनुमानित लाभ सीमा',
    growingGuide: 'खेती मार्गदर्शिका',
    sideBySideCompare: 'फसलों की सीधी तुलना',
    metricLabel: 'मापदंड',

    diseaseSubheading: 'मल्टीमॉडल पादप रोग विज्ञान · कैमरा और गैलरी जांच',
    diseaseTitle: 'एआई फसल रोग पहचान',
    uploadPhoto: 'फोटो अपलोड करें',
    takePhoto: 'फोटो खींचें',
    captureLeaf: 'पत्ती कैप्चर करें',
    acceptImage: 'फोटो स्वीकार करें',
    retake: 'फिर से लें',
    uploadCaptureTitle: 'पत्ती की फोटो अपलोड या कैप्चर करें',
    uploadCaptureDesc:
      'दिन के उजाले में पत्ती के धब्बे, मुड़ने या रंग बदलने की साफ नज़दीकी फोटो लें (JPG/PNG)।',
    cropHintLabel: 'फसल का नाम (वैकल्पिक)',
    cropHintPlaceholder: 'जैसे टमाटर, धान, आलू, गेहूं',
    inspectingLeaf: 'पत्ती रोग की जांच हो रही है...',
    analyzeDisease: 'रोग की जांच करें',
    unclearImage: 'अस्पष्ट या असमर्थित फोटो',
    unclearImageDesc:
      'अपलोड की गई फोटो में फसल की पत्ती स्पष्ट नहीं दिख रही है। कृपया प्रभावित पत्ती की साफ, रोशनी वाली नज़दीकी फोटो लें।',
    severityLabel: 'गंभीरता',
    scannedLabel: 'जांच समय',
    symptomsLabel: 'लक्षण',
    possibleCauses: 'संभावित कारण',
    organicTreatment: 'जैविक उपचार',
    chemicalTreatment: 'रासायनिक उपचार जानकारी',
    preventionLabel: 'रोकथाम',
    careInstructions: 'फसल देखभाल निर्देश',
    shareReport: 'रिपोर्ट साझा करें',
    prevScanHistory: 'पिछली जांच का इतिहास',
    scansCountLabel: 'जांच',
    guestScanHistory: 'पत्ती जांच इतिहास सहेजने और पुरानी रिपोर्ट डाउनलोड करने के लिए लॉगिन करें।',
    noScanHistory: 'अभी तक कोई रोग जांच दर्ज नहीं की गई है।',
    openReport: 'रिपोर्ट खोलें',

    weatherSubheading: 'लाइव ओपन-मेटियो मौसम फीड · 7-दिन कृषि पूर्वानुमान',
    weatherTitle: 'स्मार्ट मौसम पूर्वानुमान',
    searchCityPlaceholder: 'जिला या शहर (जैसे नासिक)',
    gpsLabel: 'GPS',
    fetchingWeather: 'लाइव मौसम डेटा प्राप्त किया जा रहा है...',
    feelsLike: 'महसूस तापमान',
    highLabel: 'अधिकतम',
    lowLabel: 'न्यूनतम',
    sunLabel: 'सूर्य',
    farmingWeatherAdvice: 'कृषि मौसम सलाह',
    alertsLabel: 'अलर्ट',
    onLabel: 'चालू',
    offLabel: 'बंद',
    bestIrrigationWindow: 'सिंचाई का सर्वोत्तम समय',
    sprayingConditions: 'छिड़काव की स्थिति',
    hourlyChartTitle: '24-घंटे तापमान और बारिश की संभावना',
    updatedLabel: 'अपडेट समय',
    sevenDayForecastTitle: '7-दिन का पूर्वानुमान',
    dayLabel: 'दिन',
    conditionLabel: 'स्थिति',
    highLowLabel: 'अधिकतम / न्यूनतम',
    rainMmLabel: 'बारिश (mm)',
    maxWindLabel: 'अधिकतम हवा',
    tempUnitChart: 'तापमान (°C)',
    rainProbChart: 'बारिश संभावना (%)',

    fertSubheading: 'NPK मात्रा कैलकुलेटर · जैविक और रासायनिक सलाह',
    fertTitle: 'स्मार्ट उर्वरक गाइड',
    soilCropParams: 'मिट्टी और फसल पैरामीटर',
    cropLabel: 'फसल',
    cropGrowthStage: 'फसल वृद्धि चरण',
    calculatingPlan: 'उर्वरक योजना की गणना हो रही है...',
    calculateFertilizer: 'उर्वरक योजना बनाएं',
    npkChartTitle: 'मिट्टी NPK बनाम आदर्श मानक (kg/ha)',
    yourSoil: 'आपकी मिट्टी',
    targetBenchmark: 'लक्ष्य मानक',
    recFertQuantities: 'अनुशंसित उर्वरक मात्रा',
    ureaLabel: 'यूरिया (46% N)',
    dapLabel: 'डी.ए.पी. (18-46-0)',
    mopLabel: 'एम.ओ.पी. पोटाश (60% K)',
    bagsLabel: 'बोरी',
    estCost: 'अनुमानित लागत',
    approxMrp: 'अनुमानित मूल्य',
    organicFertOptions: 'जैविक खाद के विकल्प',
    appSchedule: 'उपयोग समय और निर्देश',
    safetyPrecautions: 'सुरक्षा सावधानियां और सत्यापन',
    savedFertPlans: 'सहेजी गई उर्वरक योजनाएं',

    marketSubheading: 'AGMARKNET मंडी भाव और आधिकारिक सरकारी MSP संदर्भ',
    marketTitle: 'कृषि मंडी बाजार भाव',
    cropCommodity: 'फसल / जिंस',
    allLabel: 'सभी',
    allStates: 'सभी राज्य',
    districtNearby: 'जिला / नजदीकी मंडी',
    districtPlaceholder: 'जैसे हुगली, नासिक',
    fetchPrices: 'भाव देखें',
    liveApiNotConfigured: 'लाइव AGMARKNET मंडी API कॉन्फ़िगर नहीं है',
    liveFeedUnavailable: 'लाइव AGMARKNET फीड अस्थायी रूप से अनुपलब्ध है',
    retryLiveFeed: 'फिर से प्रयास करें',
    liveMandiPrices: 'लाइव मंडी भाव',
    lastUpdated: 'अंतिम अपडेट',
    sourcesLabel: 'स्रोत',
    noLiveMandiMatch: 'आपके वर्तमान फ़िल्टर से कोई मंडी रिकॉर्ड नहीं मिला। जिला हटाएं या सभी राज्य चुनें।',
    commodityLabel: 'फसल',
    marketDistrictLabel: 'मंडी व जिला',
    minPrice: 'न्यूनतम (₹/क्विं)',
    maxPrice: 'अधिकतम (₹/क्विं)',
    modalPrice: 'मॉडल भाव (₹/क्विं)',
    arrivalLabel: 'आवक तिथि',
    mspScheduleTitle: 'सरकारी MSP संदर्भ सूची (न्यूनतम समर्थन मूल्य)',
    mspScheduleSub: 'स्रोत: CACP / भारत सरकार न्यूनतम समर्थन मूल्य (₹ प्रति क्विंटल / 100 किग्रा)',
    prevMsp: 'पिछला MSP',
    currMsp: 'वर्तमान MSP',
    trackLabel: 'ट्रैक करें',
    savedFavMandis: 'पसंदीदा फसलें और मंडियां',
    guestFavPrompt: 'पसंदीदा फसलें, स्थानीय मंडियां और मूल्य अलर्ट सहेजने के लिए लॉगिन करें।',
    emptyFavPrompt: 'यहां ट्रैक करने के लिए किसी भी फसल या मंडी के पास सहेजें पर क्लिक करें।',

    myFarmSubheading: 'बहु-खेत कृषि रजिस्ट्री',
    myFarmTitle: 'मेरा खेत प्रबंधन',
    editFarmPlot: 'खेत संपादित करें',
    addFarmPlot: 'नया खेत जोड़ें',
    farmNameReq: 'खेत का नाम *',
    farmNamePlaceholder: 'जैसे उत्तरी धान खेत',
    landAreaLabel: 'भूमि क्षेत्र',
    unitLabel: 'इकाई',
    currentCropsLabel: 'वर्तमान फसलें',
    currentCropsPlaceholder: 'जैसे धान (स्वर्णा), सरसों',
    sowingDateLabel: 'बुवाई तिथि',
    harvestDateLabel: 'अनुमानित कटाई तिथि',
    updatePlot: 'खेत अपडेट करें',
    saveFarmPlot: 'खेत सहेजें',
    guestFarmPrompt: 'कई खेत जोड़ने, बुवाई और कटाई समय ट्रैक करने के लिए लॉगिन करें।',
    noFarmsPrompt: 'अभी कोई खेत पंजीकृत नहीं है। फ़ॉर्म भरकर अपना पहला खेत जोड़ें।',
    cropsPrefix: 'फसलें',
    notPlantedYet: 'अभी बुवाई नहीं हुई',
    sownPrefix: 'बुवाई',
    harvestPrefix: 'कटाई',

    profitSubheading: 'सीजन खर्च और आय खाता',
    profitTitle: 'खेती लाभ कैलकुलेटर',
    cropNameLabel: 'फसल का नाम',
    seedsCost: 'बीज खर्च (₹)',
    fertCost: 'उर्वरक खर्च (₹)',
    labourCost: 'मजदूरी (₹)',
    irrigationCost: 'सिंचाई (₹)',
    otherCost: 'अन्य खर्च (₹)',
    estProduction: 'अनुमानित उत्पादन (क्विंटल)',
    sellingPriceLabel: 'बिक्री मूल्य (₹/क्विंटल)',
    saveCalculation: 'गणना सहेजें',
    financialSummary: 'वित्तीय सारांश (अनुमानित)',
    totalInvestment: 'कुल निवेश',
    estRevenue: 'अनुमानित आय',
    estNetProfit: 'अनुमानित शुद्ध लाभ',
    estNetLoss: 'अनुमानित शुद्ध हानि',
    savedCalculations: 'सहेजी गई गणनाएं',

    schemesSubheading: 'केंद्र और राज्य कृषि कल्याण योजनाएं',
    schemesTitle: 'सरकारी कृषि योजनाएं',
    eligibilityLabel: 'पात्रता',
    requiredDocuments: 'आवश्यक दस्तावेज',
    officialPortal: 'आधिकारिक पोर्टल',

    notifSubheading: 'सिंचाई, उर्वरक, कटाई और मौसम अलर्ट',
    notifTitle: 'सूचनाएं और रिमाइंडर',
    scheduleReminder: 'खेत रिमाइंडर सेट करें',
    categoryLabel: 'श्रेणी',
    titleReq: 'शीर्षक *',
    titlePlaceholder: 'जैसे यूरिया की दूसरी टॉप-ड्रेसिंग',
    detailsReq: 'विवरण *',
    detailsPlaceholder: 'सुबह की सिंचाई के बाद 25 किग्रा यूरिया/एकड़ डालें।',
    dueDateLabel: 'नियत तिथि',
    createReminder: 'रिमाइंडर बनाएं',
    liveWeatherBriefing: 'लाइव मौसम सारांश',
    noRemindersYet: 'अभी कोई अलर्ट या रिमाइंडर नहीं है।',

    historySubheading: 'सहेजी गई एआई रिपोर्ट और चैट लॉग',
    historyTitle: 'गतिविधि इतिहास',
    downloadAllReports: 'सभी रिपोर्ट डाउनलोड करें',
    guestHistoryPrompt: 'सहेजी गई फसल सलाह, रोग जांच, खाद योजना और कृषिबॉट इतिहास देखने के लिए लॉगिन करें।',
    noCropHistory: 'अभी कोई फसल सलाह सहेजी नहीं गई है।',
    noDiseaseHistory: 'अभी कोई पत्ती रोग जांच सहेजी नहीं गई है।',
    noFertHistory: 'अभी कोई उर्वरक योजना सहेजी नहीं गई है।',
    noProfitHistory: 'अभी कोई लाभ गणना सहेजी नहीं गई है।',
    noChatHistory: 'अभी कोई कृषिबॉट चैट इतिहास नहीं है।',

    profileSubheading: 'खाता, थीम, भाषा और सहायता केंद्र',
    profileTitle: 'प्रोफ़ाइल और सेटिंग्स',
    tabFarmerProfile: 'किसान प्रोफ़ाइल',
    tabThemePrefs: 'थीम और प्राथमिकताएं',
    tabLegal: 'गोपनीयता और शर्तें',
    tabSupport: 'सहायता और समर्थन',
    guestSessionActive: 'अतिथि सत्र सक्रिय है',
    guestProfileDesc: 'आप अभी अतिथि मोड में हैं। प्रोफ़ाइल संपादित करने और खेत सहेजने के लिए लॉगिन या खाता बनाएं।',
    goToLogin: 'लॉगिन / साइन अप पर जाएं',
    roleLabel: 'भूमिका',
    verifyEmailBtn: 'ईमेल सत्यापित करें',
    farmVillageLabel: 'गांव / ब्लॉक',
    totalLandAreaLabel: 'कुल भूमि क्षेत्र (एकड़)',
    profilePhotoUrl: 'प्रोफ़ाइल फोटो URL (वैकल्पिक)',
    saveProfileBtn: 'प्रोफ़ाइल सहेजें',
    changePasswordTitle: 'पासवर्ड बदलें',
    newPassPlaceholder: 'नया पासवर्ड (न्यूनतम 6 अक्षर)',
    confirmPassPlaceholder: 'नए पासवर्ड की पुष्टि करें',
    updatingLabel: 'अपडेट हो रहा है...',
    updatePasswordBtn: 'पासवर्ड अपडेट करें',
    sessionControlTitle: 'सत्र और खाता नियंत्रण',
    deleteAccountBtn: 'खाता हटाएं',
    themePrefTitle: 'थीम प्राथमिकता',
    themePrefDesc: 'लाइट मोड (सफेद व गहरा हरा), डार्क मोड (गहरा वन हरा), या सिस्टम डिफ़ॉल्ट चुनें।',
    modeSuffix: 'मोड',
    prefLangTitle: 'पसंदीदा ऐप और कृषिबॉट भाषा',
    notifPrefsTitle: 'सूचना प्राथमिकताएं',
    weatherStormAlerts: 'मौसम और तूफान अलर्ट',
    mandiPriceAlerts: 'मंडी भाव अलर्ट',
    privacyPolicyTitle: 'गोपनीयता नीति',
    privacyPolicyBody:
      'KrishiAI किसान प्रोफ़ाइल, खेत और कृषि इतिहास को आपके निजी Firebase Firestore खाते में सुरक्षित रखता है। रोग जांच के लिए अपलोड फोटो सुरक्षित रूप से प्रोसेस की जाती हैं और बेची नहीं जातीं।',
    termsDisclaimerTitle: 'शर्तें और कृषि अस्वीकरण',
    termsDisclaimerBody:
      'एमएल फसल स्कोर, एआई रोग जांच और उर्वरक अनुमान केवल सहायक मार्गदर्शन हैं। रासायनिक उपयोग से पहले हमेशा सॉइल हेल्थ कार्ड और नजदीकी कृषि विज्ञान केंद्र (KVK) से पुष्टि करें।',
    helpCentreTitle: 'सहायता केंद्र',
    helpQ1: 'लाइव AGMARKNET मंडी भाव कैसे मिलते हैं?',
    helpA1: 'KrishiAI आपको सटीक दरें देने के लिए लाइव AGMARKNET मंडी फीड और सरकारी MSP सूची से जुड़ता है।',
    helpQ2: 'रोग जांच में अस्पष्ट फोटो क्यों आता है?',
    helpA2: 'गलत निदान से बचने के लिए KrishiAI धुंधली या अंधेरी फोटो अस्वीकार करता है। दिन की रोशनी में पत्ती के पास से साफ फोटो लें।',
    helpQ3: 'किसान कॉल सेंटर हेल्पलाइन (भारत)',
    helpA3: 'टोल-फ्री कृषि हेल्पलाइन: 1800-180-1551 (सुबह 6 से रात 10 बजे तक)।',
    contactSupportTitle: 'KrishiAI सहायता से संपर्क करें',
    supportSubjectPlaceholder: 'विषय (जैसे मिट्टी जांच प्रश्न)',
    supportMsgPlaceholder: 'अपना प्रश्न या समस्या लिखें...',
    submittingLabel: 'सबमिट हो रहा है...',
    sendSupportTicket: 'सहायता टिकट भेजें',

    askKrishiBot: 'कृषिबॉट से पूछें',
    krishiBotAiBtn: 'कृषिबॉट एआई',
    krishiBotTitle: 'कृषिबॉट',
    krishiBotSubtitle: 'बहुभाषी कृषि एआई सहायक',
    krishiBotWelcome:
      'नमस्ते! मैं कृषिबॉट हूं। मैं अंग्रेजी, हिंदी या बंगाली में आपके खेत, स्थानीय मौसम, फसल सलाह, रोग जांच, खाद, मंडी भाव और सरकारी योजनाओं में मदद कर सकता हूं।',
    suggestedQuestions: 'सुझाए गए कृषि प्रश्न',
    krishiBotThinking: 'कृषिबॉट सोच रहा है...',
    listenLabel: 'सुनें',
    stopVoiceLabel: 'रोकें',
  },
  bn: {
    tagline: 'স্মার্ট চাষাবাদ, উজ্জ্বল ভবিষ্যৎ।',
    indiaAgritech: 'ভারতীয় কৃষি-প্রযুক্তি প্ল্যাটফর্ম',
    welcomeTitle: 'প্রতিটি ভারতীয় খামারের জন্য নির্ভুল কৃষি বুদ্ধিমত্তা।',
    welcomeDesc:
      'এমএল-ভিত্তিক ফসল পরামর্শ, পাতার রোগ শনাক্তকরণ, লাইভ আবহাওয়া সতর্কতা, সারের হিসাব এবং বাংলায় কৃষিবট সহায়তা পান।',
    welcomeHeroCaption: 'কৃষি-এআই কৃষি বুদ্ধিমত্তা',
    welcomeHeroTitle: 'মাটি বিশ্লেষণ, পাতার রোগ নির্ণয় এবং আবহাওয়া-ভিত্তিক চাষের পরামর্শ এক জায়গায়।',
    login: 'লগইন করুন',
    createAccount: 'অ্যাকাউন্ট তৈরি করুন',
    continueGuest: 'অতিথি হিসেবে চালিয়ে যান',
    guestNotice: 'অতিথি মোডে সীমিত সুবিধা রয়েছে। খামার ও ইতিহাস সংরক্ষণ করতে লগইন করুন।',
    statsCrops: '২৪টি ফসল',
    statsCropsSub: 'এমএল উপযুক্ততা ইঞ্জিন',
    statsLive: 'লাইভ',
    statsLiveSub: 'ওপেন-মেটিও আবহাওয়া',
    statsLangs: '৩টি ভাষা',
    statsLangsSub: 'English · हिन्दी · বাংলা',
    back: 'ফিরে যান',
    welcomeBack: 'স্বাগতম',
    signInSubtitle: 'আপনার সংরক্ষিত খামার, পরীক্ষা ও কৃষিবট ইতিহাস দেখতে লগইন করুন।',
    continueGoogle: 'Google দিয়ে চালিয়ে যান',
    orEmailLogin: 'অথবা ইমেইল দিয়ে লগইন করুন',
    emailOrMobile: 'ইমেইল বা মোবাইল নম্বর',
    password: 'পাসওয়ার্ড',
    rememberMe: 'মনে রাখুন',
    forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    newToKrishiAI: 'KrishiAI-এ নতুন?',
    createFarmerAccount: 'কৃষক অ্যাকাউন্ট তৈরি করুন',
    registerSubtitle: 'সঠিক পরামর্শ ও রিপোর্ট সংরক্ষণের জন্য আপনার খামার প্রোফাইল নিবন্ধন করুন।',
    quickRegisterGoogle: 'Google দিয়ে দ্রুত নিবন্ধন করুন',
    fullName: 'পূর্ণ নাম',
    mobileNumber: 'মোবাইল নম্বর',
    emailAddress: 'ইমেইল ঠিকানা',
    confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
    state: 'রাজ্য',
    district: 'জেলা',
    languageLabel: 'ভাষা',
    farmLocation: 'খামারের অবস্থান',
    landAreaAcres: 'জমির পরিমাণ (একর)',
    alreadyHaveAccount: 'আগেই অ্যাকাউন্ট আছে?',
    resetPassword: 'পাসওয়ার্ড রিসেট করুন',
    resetDesc: 'আপনার নিবন্ধিত ইমেইল দিন, আমরা পাসওয়ার্ড রিসেট লিংক পাঠাব।',
    sendResetLink: 'রিসেট লিংক পাঠান',
    resetSentMsg: 'রিসেট লিংক পাঠানো হয়েছে। আপনার ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।',

    loadingApp: 'KrishiAI লোড হচ্ছে...',
    dashboard: 'ড্যাশবোর্ড',
    crops: 'ফসল',
    disease: 'রোগ নির্ণয়',
    weather: 'আবহাওয়া',
    fertilizer: 'সার',
    market: 'বাজার দর',
    myFarm: 'আমার খামার',
    profitCalc: 'লাভ ক্যালকুলেটর',
    schemes: 'সরকারি প্রকল্প',
    history: 'ইতিহাস',
    notifications: 'সতর্কতা',
    settings: 'সেটিংস',
    admin: 'অ্যাডমিন',
    profile: 'প্রোফাইল',
    logout: 'লগআউট',
    primaryModules: 'প্রধান মডিউল',
    farmAndTools: 'খামার ও সরঞ্জাম',
    guestMode: 'অতিথি মোড',
    limitedAccess: 'সীমিত অ্যাক্সেস',
    farmerProfileLabel: 'কৃষক প্রোফাইল',
    krishiAiMenu: 'KrishiAI মেনু',
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল',
    edit: 'সম্পাদনা',
    deleteLabel: 'মুছুন',
    open: 'খুলুন',
    review: 'পর্যালোচনা',
    view: 'দেখুন',
    manage: 'পরিচালনা',
    search: 'খুঁজুন',
    setLabel: 'সেট করুন',
    changeLabel: 'পরিবর্তন',
    downloadReport: 'রিপোর্ট ডাউনলোড করুন',
    acresLabel: 'একর',
    themeLight: 'লাইট',
    themeDark: 'ডার্ক',
    themeSystem: 'সিস্টেম',

    goodMorning: 'সুপ্রভাত',
    goodAfternoon: 'নমস্কার',
    goodEvening: 'শুভ সন্ধ্যা',
    guestFarmer: 'অতিথি কৃষক',
    farmer: 'কৃষক',
    defaultFieldSummary:
      'স্থানীয় আবহাওয়া দেখুন, মাটি ও ফসলের পরীক্ষা করুন অথবা কৃষিবটকে জিজ্ঞাসা করুন।',
    farmingTip: 'আজকের কৃষি পরামর্শ',
    quickModules: 'প্রধান কৃষি মডিউল',
    coreToolsBadge: '৫টি মূল এআই ও লাইভ টুল',
    recentActivity: 'সাম্প্রতিক কার্যক্রম',
    viewAllHistory: 'সব ইতিহাস দেখুন',
    liveLocalWeather: 'লাইভ স্থানীয় আবহাওয়া',
    sevenDayForecastLink: '৭-দিনের পূর্বাভাস',
    humidity: 'আর্দ্রতা',
    wind: 'বাতাস',
    rainProb: 'বৃষ্টির সম্ভাবনা',
    loadingWeather: 'লাইভ আবহাওয়া লোড হচ্ছে...',
    guestActivityPrompt:
      'ফসলের পরামর্শ, পাতার রোগ পরীক্ষা ও সারের পরিকল্পনা সংরক্ষণ করতে কৃষক অ্যাকাউন্টে লগইন করুন।',
    noActivityPrompt:
      'এখনও কোনো কার্যক্রম সংরক্ষিত হয়নি। ফলাফল দেখতে ফসল পরামর্শ বা রোগ নির্ণয় চালু করুন।',
    cropRecPrefix: 'ফসল পরামর্শ',
    leafScanPrefix: 'পাতা পরীক্ষা',
    fertPlanPrefix: 'সারের পরিকল্পনা',
    suitabilityLabel: 'উপযুক্ততা',
    confidenceLabel: 'নির্ভরযোগ্যতা',
    plotSingular: 'জমি',
    plotPlural: 'জমি',
    roiAndExpenses: 'লাভ ও খরচ',
    pmKisanPmfby: 'PM-KISAN ও PMFBY',
    unreadLabel: 'অপঠিত',
    reminderLabel: 'রিমাইন্ডার',
    advisoryLabel: 'পরামর্শ',
    noActiveAlerts: 'কোনো সক্রিয় সতর্কতা নেই। সেচ, সার বা ফসল কাটার রিমাইন্ডার যোগ করতে সতর্কতা খুলুন।',
    cityDistrictPlaceholder: 'শহর বা জেলা (যেমন নাসিক)',
    useGpsTitle: 'বর্তমান GPS অবস্থান ব্যবহার করুন',
    modCropTitle: 'এআই ফসল পরামর্শ',
    modCropSub: 'এমএল মাটি ও জলবায়ু উপযুক্ততা',
    modDiseaseTitle: 'পাতার রোগ নির্ণয়',
    modDiseaseSub: 'ক্যামেরা ও গ্যালারি পরীক্ষা',
    modWeatherTitle: 'স্মার্ট আবহাওয়া পূর্বাভাস',
    modWeatherSub: '৭-দিনের পূর্বাভাস ও স্প্রে সময়',
    modFertTitle: 'স্মার্ট সার গাইড',
    modFertSub: 'NPK মাত্রা ও বস্তা হিসাব',
    modMarketTitle: 'কৃষি বাজার দর',
    modMarketSub: 'মান্ডি দর ও সরকারি MSP তালিকা',

    cropSubheading: 'গাউসিয়ান নাইভ বেজ এমএল মডেল · মৌসুম ও মাটি স্কোরিং',
    cropTitle: 'এআই ফসল পরামর্শ',
    syncLiveWeather: 'লাইভ আবহাওয়া যুক্ত করুন',
    soilClimateInputs: 'মাটি ও জলবায়ুর তথ্য',
    soilHealthHint: 'আপনার সয়েল হেলথ কার্ড বা মাঠের অনুমান অনুযায়ী মান দিন।',
    soilType: 'মাটির ধরন',
    season: 'মৌসুম',
    nitrogenN: 'নাইট্রোজেন (N)',
    phosphorusP: 'ফসফরাস (P)',
    potassiumK: 'পটাশিয়াম (K)',
    soilPh: 'মাটির pH',
    tempC: 'তাপমাত্রা (°C)',
    humidityPct: 'আর্দ্রতা (%)',
    rainfallMm: 'বৃষ্টিপাত (mm)',
    areaAcres: 'জমির মাপ (একর)',
    runningMl: 'এমএল মডেল চলছে...',
    analyzeCrop: 'ফসল পরামর্শ পান',
    readyAnalysisTitle: 'মাটি ও জলবায়ু বিশ্লেষণের জন্য প্রস্তুত',
    readyAnalysisDesc:
      'ফলন, খরচ ও লাভের অনুমান সহ সেরা ফসল পরামর্শ পেতে NPK, pH এবং অবস্থানের তথ্য জমা দিন।',
    savedFavRecs: 'সংরক্ষিত প্রিয় পরামর্শ',
    matchLabel: 'মিল',
    topRecommendedCrops: 'শীর্ষ প্রস্তাবিত ফসল',
    geminiEnriched: 'এআই কৃষি পরামর্শ সহ',
    savedLabel: 'সংরক্ষিত',
    saveFavorite: 'প্রিয়তে যোগ করুন',
    rankLabel: 'ক্রম',
    soilCompatibility: 'মাটির উপযুক্ততা',
    inSeason: 'মৌসুম উপযোগী',
    offSeason: 'অফ-মৌসুম',
    selectedLabel: 'নির্বাচিত',
    compareLabel: 'তুলনা করুন',
    whyRecommended: 'কেন সুপারিশ করা হয়েছে',
    durationLabel: 'সময়কাল',
    sowingWindow: 'বপনের সময়',
    estYield: 'আনুমানিক ফলন',
    estExpenses: 'আনুমানিক খরচ',
    irrigationCare: 'সেচ ও পরিচর্যা',
    estProfitRange: 'আনুমানিক লাভের পরিসীমা',
    growingGuide: 'চাষের নির্দেশিকা',
    sideBySideCompare: 'পাশাপাশি ফসল তুলনা',
    metricLabel: 'পরিমাপক',

    diseaseSubheading: 'মাল্টিমোডাল উদ্ভিদ রোগবিদ্যা · ক্যামেরা ও গ্যালারি পরীক্ষা',
    diseaseTitle: 'এআই ফসলের রোগ নির্ণয়',
    uploadPhoto: 'ছবি আপলোড করুন',
    takePhoto: 'ছবি তুলুন',
    captureLeaf: 'পাতার ছবি তুলুন',
    acceptImage: 'ছবি গ্রহণ করুন',
    retake: 'আবার তুলুন',
    uploadCaptureTitle: 'পাতার ছবি আপলোড বা ক্যাপচার করুন',
    uploadCaptureDesc:
      'দিনের আলোতে পাতার দাগ, কুঁকড়ে যাওয়া বা বিবর্ণতার পরিষ্কার কাছের ছবি তুলুন (JPG/PNG)।',
    cropHintLabel: 'ফসলের নাম (ঐচ্ছিক)',
    cropHintPlaceholder: 'যেমন টমেটো, ধান, আলু, গম',
    inspectingLeaf: 'পাতার রোগ পরীক্ষা করা হচ্ছে...',
    analyzeDisease: 'রোগ পরীক্ষা করুন',
    unclearImage: 'অস্পষ্ট বা অসমর্থিত ছবি',
    unclearImageDesc:
      'আপলোড করা ছবিতে ফসলের পাতা পরিষ্কার দেখা যাচ্ছে না। অনুগ্রহ করে আক্রান্ত পাতার উজ্জ্বল ও পরিষ্কার ছবি তুলুন।',
    severityLabel: 'তীব্রতা',
    scannedLabel: 'পরীক্ষার সময়',
    symptomsLabel: 'লক্ষণ',
    possibleCauses: 'সম্ভাব্য কারণ',
    organicTreatment: 'জৈব চিকিৎসা',
    chemicalTreatment: 'রাসায়নিক চিকিৎসা তথ্য',
    preventionLabel: 'প্রতিরোধ',
    careInstructions: 'ফসল পরিচর্যার নির্দেশ',
    shareReport: 'রিপোর্ট শেয়ার করুন',
    prevScanHistory: 'পূর্ববর্তী পরীক্ষার ইতিহাস',
    scansCountLabel: 'টি পরীক্ষা',
    guestScanHistory: 'পাতার পরীক্ষার ইতিহাস সংরক্ষণ ও রিপোর্ট ডাউনলোড করতে লগইন করুন।',
    noScanHistory: 'এখনও কোনো রোগ পরীক্ষা সংরক্ষিত হয়নি।',
    openReport: 'রিপোর্ট খুলুন',

    weatherSubheading: 'লাইভ ওপেন-মেটিও আবহাওয়া · ৭-দিনের কৃষি পূর্বাভাস',
    weatherTitle: 'স্মার্ট আবহাওয়া পূর্বাভাস',
    searchCityPlaceholder: 'জেলা বা শহর (যেমন কলকাতা)',
    gpsLabel: 'GPS',
    fetchingWeather: 'লাইভ আবহাওয়ার তথ্য আনা হচ্ছে...',
    feelsLike: 'অনুভূত তাপমাত্রা',
    highLabel: 'সর্বোচ্চ',
    lowLabel: 'সর্বনিম্ন',
    sunLabel: 'সূর্য',
    farmingWeatherAdvice: 'কৃষি আবহাওয়া পরামর্শ',
    alertsLabel: 'সতর্কতা',
    onLabel: 'চালু',
    offLabel: 'বন্ধ',
    bestIrrigationWindow: 'সেচের সেরা সময়',
    sprayingConditions: 'স্প্রে করার অবস্থা',
    hourlyChartTitle: '২৪-ঘণ্টার তাপমাত্রা ও বৃষ্টির সম্ভাবনা',
    updatedLabel: 'আপডেট',
    sevenDayForecastTitle: '৭-দিনের পূর্বাভাস',
    dayLabel: 'দিন',
    conditionLabel: 'অবস্থা',
    highLowLabel: 'সর্বোচ্চ / সর্বনিম্ন',
    rainMmLabel: 'বৃষ্টি (mm)',
    maxWindLabel: 'সর্বোচ্চ বাতাস',
    tempUnitChart: 'তাপমাত্রা (°C)',
    rainProbChart: 'বৃষ্টির সম্ভাবনা (%)',

    fertSubheading: 'NPK মাত্রা ক্যালকুলেটর · জৈব ও রাসায়নিক পরামর্শ',
    fertTitle: 'স্মার্ট সার গাইড',
    soilCropParams: 'মাটি ও ফসলের বিবরণ',
    cropLabel: 'ফসল',
    cropGrowthStage: 'ফসলের বৃদ্ধির ধাপ',
    calculatingPlan: 'সারের পরিকল্পনা হিসাব হচ্ছে...',
    calculateFertilizer: 'সারের পরিকল্পনা তৈরি করুন',
    npkChartTitle: 'মাটির NPK বনাম আদর্শ মান (kg/ha)',
    yourSoil: 'আপনার মাটি',
    targetBenchmark: 'লক্ষ্যমাত্রা',
    recFertQuantities: 'প্রস্তাবিত সারের পরিমাণ',
    ureaLabel: 'ইউরিয়া (46% N)',
    dapLabel: 'ডি.এ.পি. (18-46-0)',
    mopLabel: 'এম.ও.পি. পটাশ (60% K)',
    bagsLabel: 'বস্তা',
    estCost: 'আনুমানিক খরচ',
    approxMrp: 'আনুমানিক মূল্য',
    organicFertOptions: 'জৈব সারের বিকল্প',
    appSchedule: 'প্রয়োগের সময়সূচি ও নির্দেশনা',
    safetyPrecautions: 'সতর্কতা ও যাচাইকরণ',
    savedFertPlans: 'সংরক্ষিত সারের পরিকল্পনা',

    marketSubheading: 'AGMARKNET মান্ডি দর ও সরকারি MSP তালিকা',
    marketTitle: 'কৃষি বাজার দর',
    cropCommodity: 'ফসল / পণ্য',
    allLabel: 'সব',
    allStates: 'সব রাজ্য',
    districtNearby: 'জেলা / নিকটবর্তী বাজার',
    districtPlaceholder: 'যেমন হুগলি, নাসিক',
    fetchPrices: 'দর দেখুন',
    liveApiNotConfigured: 'লাইভ AGMARKNET মান্ডি API সেট করা নেই',
    liveFeedUnavailable: 'লাইভ AGMARKNET ফিড সাময়িকভাবে অনুপলব্ধ',
    retryLiveFeed: 'আবার চেষ্টা করুন',
    liveMandiPrices: 'লাইভ মান্ডি দর',
    lastUpdated: 'সর্বশেষ আপডেট',
    sourcesLabel: 'তথ্যসূত্র',
    noLiveMandiMatch: 'বর্তমান ফিল্টারে কোনো লাইভ তথ্য পাওয়া যায়নি। জেলা মুছুন বা সব রাজ্য নির্বাচন করুন।',
    commodityLabel: 'ফসল',
    marketDistrictLabel: 'বাজার ও জেলা',
    minPrice: 'সর্বনিম্ন (₹/কুই.)',
    maxPrice: 'সর্বোচ্চ (₹/কুই.)',
    modalPrice: 'গড় দর (₹/কুই.)',
    arrivalLabel: 'তারিখ',
    mspScheduleTitle: 'সরকারি MSP তালিকা (ন্যূনতম সহায়ক মূল্য)',
    mspScheduleSub: 'উৎস: CACP / ভারত সরকার ন্যূনতম সহায়ক মূল্য (₹ প্রতি কুইন্টাল / ১০০ কেজি)',
    prevMsp: 'পূর্ববর্তী MSP',
    currMsp: 'বর্তমান MSP',
    trackLabel: 'ট্র্যাক করুন',
    savedFavMandis: 'সংরক্ষিত প্রিয় ফসল ও মান্ডি',
    guestFavPrompt: 'প্রিয় ফসল, স্থানীয় মান্ডি ও দামের সতর্কতা সংরক্ষণ করতে লগইন করুন।',
    emptyFavPrompt: 'এখানে ট্র্যাক করতে যেকোনো ফসল বা মান্ডির পাশে সংরক্ষণ করুন ক্লিক করুন।',

    myFarmSubheading: 'বহু-জমি কৃষি নিবন্ধন',
    myFarmTitle: 'আমার খামার পরিচালনা',
    editFarmPlot: 'খামার সম্পাদনা করুন',
    addFarmPlot: 'নতুন খামার যোগ করুন',
    farmNameReq: 'খামারের নাম *',
    farmNamePlaceholder: 'যেমন উত্তর ধান ক্ষেত',
    landAreaLabel: 'জমির পরিমাণ',
    unitLabel: 'একক',
    currentCropsLabel: 'বর্তমান ফসল',
    currentCropsPlaceholder: 'যেমন ধান (স্বর্ণ), সরিষা',
    sowingDateLabel: 'বপনের তারিখ',
    harvestDateLabel: 'সম্ভাব্য ফসল কাটার তারিখ',
    updatePlot: 'খামার আপডেট করুন',
    saveFarmPlot: 'খামার সংরক্ষণ করুন',
    guestFarmPrompt: 'একাধিক জমি পরিচালনা ও বপন-কাটার সময় ট্র্যাক করতে লগইন করুন।',
    noFarmsPrompt: 'এখনও কোনো খামার নিবন্ধিত হয়নি। ফর্ম ব্যবহার করে আপনার প্রথম খামার যোগ করুন।',
    cropsPrefix: 'ফসল',
    notPlantedYet: 'এখনও রোপণ করা হয়নি',
    sownPrefix: 'বপন',
    harvestPrefix: 'ফসল কাটা',

    profitSubheading: 'মৌসুমি খরচ ও আয়ের হিসাব',
    profitTitle: 'খামার লাভ ক্যালকুলেটর',
    cropNameLabel: 'ফসলের নাম',
    seedsCost: 'বীজ (₹)',
    fertCost: 'সার (₹)',
    labourCost: 'শ্রমিক (₹)',
    irrigationCost: 'সেচ (₹)',
    otherCost: 'অন্যান্য খরচ (₹)',
    estProduction: 'আনুমানিক উৎপাদন (কুইন্টাল)',
    sellingPriceLabel: 'বিক্রয় মূল্য (₹/কুইন্টাল)',
    saveCalculation: 'হিসাব সংরক্ষণ করুন',
    financialSummary: 'আর্থিক সারসংক্ষেপ (আনুমানিক)',
    totalInvestment: 'মোট বিনিয়োগ',
    estRevenue: 'আনুমানিক আয়',
    estNetProfit: 'আনুমানিক নিট লাভ',
    estNetLoss: 'আনুমানিক নিট ক্ষতি',
    savedCalculations: 'সংরক্ষিত হিসাবসমূহ',

    schemesSubheading: 'কেন্দ্রীয় ও রাজ্য কৃষি কল্যাণ প্রকল্প',
    schemesTitle: 'সরকারি কৃষি প্রকল্প',
    eligibilityLabel: 'যোগ্যতা',
    requiredDocuments: 'প্রয়োজনীয় কাগজপত্র',
    officialPortal: 'সরকারি পোর্টাল',

    notifSubheading: 'সেচ, সার, ফসল কাটা ও আবহাওয়া সতর্কতা',
    notifTitle: 'সতর্কতা ও রিমাইন্ডার',
    scheduleReminder: 'খামার রিমাইন্ডার যোগ করুন',
    categoryLabel: 'বিভাগ',
    titleReq: 'শিরোনাম *',
    titlePlaceholder: 'যেমন দ্বিতীয়বার ইউরিয়া প্রয়োগ',
    detailsReq: 'বিবরণ *',
    detailsPlaceholder: 'সকালের সেচের পর একর প্রতি ২৫ কেজি ইউরিয়া দিন।',
    dueDateLabel: 'নির্ধারিত তারিখ',
    createReminder: 'রিমাইন্ডার তৈরি করুন',
    liveWeatherBriefing: 'লাইভ আবহাওয়া বার্তা',
    noRemindersYet: 'এখনও কোনো সতর্কতা বা রিমাইন্ডার নেই।',

    historySubheading: 'সংরক্ষিত এআই রিপোর্ট ও চ্যাট লগ',
    historyTitle: 'কার্যক্রমের ইতিহাস',
    downloadAllReports: 'সব রিপোর্ট ডাউনলোড করুন',
    guestHistoryPrompt: 'সংরক্ষিত ফসল পরামর্শ, রোগ পরীক্ষা, সারের পরিকল্পনা ও কৃষিবট চ্যাট দেখতে লগইন করুন।',
    noCropHistory: 'এখনও কোনো ফসল পরামর্শ সংরক্ষিত হয়নি।',
    noDiseaseHistory: 'এখনও কোনো পাতার রোগ পরীক্ষা সংরক্ষিত হয়নি।',
    noFertHistory: 'এখনও কোনো সারের পরিকল্পনা সংরক্ষিত হয়নি।',
    noProfitHistory: 'এখনও কোনো লাভের হিসাব সংরক্ষিত হয়নি।',
    noChatHistory: 'এখনও কোনো কৃষিবট চ্যাট সংরক্ষিত হয়নি।',

    profileSubheading: 'অ্যাকাউন্ট, থিম, ভাষা ও সহায়তা কেন্দ্র',
    profileTitle: 'প্রোফাইল ও সেটিংস',
    tabFarmerProfile: 'কৃষক প্রোফাইল',
    tabThemePrefs: 'থিম ও পছন্দসমূহ',
    tabLegal: 'গোপনীয়তা ও শর্তাবলী',
    tabSupport: 'সাহায্য ও সহায়তা',
    guestSessionActive: 'অতিথি সেশন চালু আছে',
    guestProfileDesc: 'আপনি বর্তমানে অতিথি মোডে আছেন। প্রোফাইল সম্পাদনা ও খামার সংরক্ষণ করতে লগইন বা অ্যাকাউন্ট তৈরি করুন।',
    goToLogin: 'লগইন / সাইন আপে যান',
    roleLabel: 'ভূমিকা',
    verifyEmailBtn: 'ইমেইল যাচাই করুন',
    farmVillageLabel: 'গ্রাম / ব্লক',
    totalLandAreaLabel: 'মোট জমির পরিমাণ (একর)',
    profilePhotoUrl: 'প্রোফাইল ছবির URL (ঐচ্ছিক)',
    saveProfileBtn: 'প্রোফাইল সংরক্ষণ করুন',
    changePasswordTitle: 'পাসওয়ার্ড পরিবর্তন করুন',
    newPassPlaceholder: 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    confirmPassPlaceholder: 'নতুন পাসওয়ার্ড নিশ্চিত করুন',
    updatingLabel: 'আপডেট হচ্ছে...',
    updatePasswordBtn: 'পাসওয়ার্ড আপডেট করুন',
    sessionControlTitle: 'সেশন ও অ্যাকাউন্ট নিয়ন্ত্রণ',
    deleteAccountBtn: 'অ্যাকাউন্ট মুছুন',
    themePrefTitle: 'থিম পছন্দ',
    themePrefDesc: 'লাইট মোড (সাদা ও গাঢ় সবুজ), ডार्क মোড (গাঢ় অরণ্য সবুজ), অথবা সিস্টেম ডিফল্ট বেছে নিন।',
    modeSuffix: 'মোড',
    prefLangTitle: 'পছন্দের অ্যাপ ও কৃষিবট ভাষা',
    notifPrefsTitle: 'সতর্কতা পছন্দসমূহ',
    weatherStormAlerts: 'আবহাওয়া ও ঝড়ের সতর্কতা',
    mandiPriceAlerts: 'মান্ডি বাজার দর সতর্কতা',
    privacyPolicyTitle: 'গোপনীয়তা নীতি',
    privacyPolicyBody:
      'KrishiAI আপনার ব্যক্তিগত Firebase Firestore-এ কৃষক প্রোফাইল, খামার ও চাষের ইতিহাস নিরাপদে সংরক্ষণ করে। রোগ পরীক্ষার জন্য আপলোড করা পাতার ছবি নিরাপদে প্রক্রিয়া করা হয় এবং বিক্রি করা হয় না।',
    termsDisclaimerTitle: 'শর্তাবলী ও কৃষি দায়মুক্তি',
    termsDisclaimerBody:
      'এমএল ফসলের স্কোর, এআই রোগ পরীক্ষা এবং সারের অনুমান সহায়ক নির্দেশনা মাত্র। রাসায়নিক ব্যবহারের আগে সর্বদা সয়েল হেলথ কার্ড ও স্থানীয় কৃষি বিজ্ঞান কেন্দ্রের (KVK) পরামর্শ নিন।',
    helpCentreTitle: 'সহায়তা কেন্দ্র',
    helpQ1: 'লাইভ AGMARKNET মান্ডি দর কীভাবে পাওয়া যায়?',
    helpA1: 'সঠিক বাজার দর দিতে KrishiAI লাইভ AGMARKNET মান্ডি ফিড ও সরকারি MSP তালিকার সাথে যুক্ত হয়।',
    helpQ2: 'রোগ নির্ণয়ে অস্পষ্ট ছবি কেন দেখায়?',
    helpA2: 'ভুল শনাক্তকরণ এড়াতে KrishiAI ঝাপসা বা অন্ধকার ছবি গ্রহণ করে না। দিনের আলোতে পাতার কাছ থেকে স্পষ্ট ছবি তুলুন।',
    helpQ3: 'কিষান কল সেন্টার হেল্পলাইন (ভারত)',
    helpA3: 'টোল-ফ্রি কৃষি হেল্পলাইন: 1800-180-1551 (সকাল ৬টা – রাত ১০টা)।',
    contactSupportTitle: 'KrishiAI সহায়তায় যোগাযোগ করুন',
    supportSubjectPlaceholder: 'বিষয় (যেমন মাটি পরীক্ষা প্রশ্ন)',
    supportMsgPlaceholder: 'আপনার প্রশ্ন বা সমস্যার বিবরণ লিখুন...',
    submittingLabel: 'জমা দেওয়া হচ্ছে...',
    sendSupportTicket: 'সহায়তা টিকিট পাঠান',

    askKrishiBot: 'কৃষিবটকে জিজ্ঞাসা করুন',
    krishiBotAiBtn: 'কৃষিবট এআই',
    krishiBotTitle: 'কৃষিবট',
    krishiBotSubtitle: 'বহুভাষিক কৃষি এআই সহায়ক',
    krishiBotWelcome:
      'নমস্কার! আমি কৃষিবট। আমি ইংরেজি, হিন্দি বা বাংলায় আপনার খামার, স্থানীয় আবহাওয়া, ফসল পরামর্শ, রোগ নির্ণয়, সার, বাজার দর ও সরকারি প্রকল্প সম্পর্কে সাহায্য করতে পারি।',
    suggestedQuestions: 'প্রস্তাবিত কৃষি প্রশ্ন',
    krishiBotThinking: 'কৃষিবট ভাবছে...',
    listenLabel: 'শুনুন',
    stopVoiceLabel: 'থামান',
  },
};

const SOIL_LABELS: Record<string, { hi: string; bn: string }> = {
  Alluvial: { hi: 'जलोढ़ मिट्टी (Alluvial)', bn: 'পলি মাটি (Alluvial)' },
  'Black Cotton': { hi: 'काली कपास मिट्टी (Black Cotton)', bn: 'কালো তুলো মাটি (Black Cotton)' },
  'Red & Yellow': { hi: 'लाल व पीली मिट्टी', bn: 'লাল ও হলুদ মাটি' },
  Laterite: { hi: 'लैटेराइट मिट्टी', bn: 'ল্যাটেরাইট মাটি' },
  'Sandy Loam': { hi: 'बलुई दोमट मिट्टी', bn: 'বেলে দোআঁশ মাটি' },
  'Clay Loam': { hi: 'चिकनी दोमट मिट्टी', bn: 'এঁটেল দোআঁশ মাটি' },
  'Mountain/Forest': { hi: 'पर्वतीय / वन मिट्टी', bn: 'পাহাড়ি / বনভূমির মাটি' },
};

const SEASON_LABELS: Record<string, { hi: string; bn: string }> = {
  Kharif: { hi: 'खरीफ (मानसून)', bn: 'খরিফ (বর্ষা)' },
  Rabi: { hi: 'रबी (सर्दी)', bn: 'রবি (শীত)' },
  Zaid: { hi: 'जायद (गर्मी)', bn: 'জায়দ (গ্রীষ্ম)' },
  Perennial: { hi: 'बारहमासी', bn: 'বারোমাসি' },
  All: { hi: 'सभी मौसम', bn: 'সব মৌসুম' },
};

const GROWTH_STAGE_LABELS: Record<string, { hi: string; bn: string }> = {
  'Basal / Sowing': { hi: 'बुवाई / आधारिक चरण', bn: 'বপন / প্রাথমিক পর্যায়' },
  'Vegetative / Active Growth': { hi: 'वानस्पतिक / सक्रिय वृद्धि', bn: 'অঙ্গজ বৃদ্ধি পর্যায়' },
  'Flowering / Panicle Initiation': { hi: 'फूल आने / बाली निकलने का चरण', bn: 'ফুল / শীষ আসার পর্যায়' },
  'Fruiting / Grain Filling': { hi: 'फल / दाना भरने का चरण', bn: 'ফল / দানা গঠনের পর্যায়' },
};

const WEATHER_CONDITION_LABELS: Record<string, { hi: string; bn: string }> = {
  'Clear Sky': { hi: 'साफ आसमान', bn: 'পরিষ্কার আকাশ' },
  'Partly Cloudy': { hi: 'आंशिक बादल', bn: 'আংশিক মেঘলা' },
  'Fog / Mist': { hi: 'कोहरा / धुंध', bn: 'কুয়াশা' },
  Drizzle: { hi: 'बूंदाबांदी', bn: 'গুঁড়ি গুঁড়ি বৃষ্টি' },
  Rain: { hi: 'बारिश', bn: 'বৃষ্টি' },
  'Snow / Hail': { hi: 'बर्फ / ओलावृष्टि', bn: 'তুষার / শিলাবৃষ্টি' },
  'Rain Showers': { hi: 'तेज बौछारें', bn: 'বজ্রসহ বৃষ্টি' },
  Thunderstorm: { hi: 'आंधी-तूफान', bn: 'বজ্রঝড়' },
  'Variable Skies': { hi: 'बदलता मौसम', bn: 'পরিবর্তনশীল আকাশ' },
};

const SPRAY_STATUS_LABELS: Record<string, { hi: string; bn: string }> = {
  Suitable: { hi: 'उपयुक्त', bn: 'উপযুক্ত' },
  Caution: { hi: 'सावधानी', bn: 'সতর্কতা' },
  'Not Recommended': { hi: 'उपयुक्त नहीं', bn: 'সুপারিশযোগ্য নয়' },
};

const LOCALIZED_DAILY_TIPS: Record<'hi' | 'bn', string[]> = {
  hi: [
    'सिंचाई से पहले 3 इंच गहराई में मिट्टी की नमी जांचें — अधिक पानी से जड़ सड़न बढ़ती है और बिजली खर्च होती है।',
    'बुवाई के समय एक साथ डालने के बजाय यूरिया को 2–3 बार में बांटकर दें; इससे उपयोग क्षमता 25% तक बढ़ती है।',
    'सुबह के समय पत्तियों के निचले हिस्से की जांच करें ताकि माहू, सफेद मक्खी और फफूंद को फैलने से रोका जा सके।',
    'कीटनाशक या पत्तियों पर खाद का छिड़काव सुबह 6–9 बजे करें जब हवा की गति 12 किमी/घंटा से कम हो।',
    'पराली जलाने के बजाय फसल अवशेष या वर्मीकम्पोस्ट मिट्टी में मिलाएं ताकि जीवांश और सूक्ष्मजीव सुरक्षित रहें।',
    'भारी बारिश के पूर्वानुमान से पहले खेत के जल निकासी नालों को साफ रखें ताकि फसल जलभराव से बचे।',
  ],
  bn: [
    'সেচের আগে ৩ ইঞ্চি গভীরে মাটির আর্দ্রতা পরীক্ষা করুন — অতিরিক্ত জল দিলে শিকড় পচা রোগ বাড়ে।',
    'বপনের সময় একসাথে সব ইউরিয়া না দিয়ে ২–৩ কিস্তিতে দিন; এতে গাছের শোষণ ক্ষমতা ২৫% পর্যন্ত বাড়ে।',
    'সকালে পাতার নিচের দিক পরীক্ষা করুন যাতে জাবপোকা, সাদামাছি ও ছত্রাক ছড়ানোর আগেই ব্যবস্থা নেওয়া যায়।',
    'সকাল ৬টা থেকে ৯টার মধ্যে কীটনাশক বা পাতায় সার স্প্রে করুন যখন বাতাসের গতি ১২ কিমি/ঘণ্টার কম থাকে।',
    'খড় না পুড়িয়ে ফসলের অবশিষ্টাংশ বা ভার্মিকম্পোস্ট মাটিতে মিশিয়ে দিন যাতে জৈব কার্বন ও উপকারী জীবাণু বাঁচে।',
    'ভারী বৃষ্টির পূর্বাভাসের আগে জমির জল নিকাশি নালা পরিষ্কার রাখুন যাতে জলাবদ্ধতা না হয়।',
  ],
};

export function translateSoil(soil: string, lang: LanguageCode): string {
  if (lang === 'en') return soil;
  return SOIL_LABELS[soil]?.[lang] || soil;
}

export function translateSeason(season: string, lang: LanguageCode): string {
  if (lang === 'en') return season;
  return SEASON_LABELS[season]?.[lang] || season;
}

export function translateGrowthStage(stage: string, lang: LanguageCode): string {
  if (lang === 'en') return stage;
  return GROWTH_STAGE_LABELS[stage]?.[lang] || stage;
}

export function translateWeatherCondition(cond: string, lang: LanguageCode): string {
  if (lang === 'en') return cond;
  return WEATHER_CONDITION_LABELS[cond]?.[lang] || cond;
}

export function translateSprayStatus(status: string, lang: LanguageCode): string {
  if (lang === 'en') return status;
  return SPRAY_STATUS_LABELS[status]?.[lang] || status;
}

export function getDailyFarmingTip(index: number, lang: LanguageCode, englishTip: string): string {
  if (lang === 'en') return englishTip;
  const list = LOCALIZED_DAILY_TIPS[lang];
  return list[index % list.length] || englishTip;
}
