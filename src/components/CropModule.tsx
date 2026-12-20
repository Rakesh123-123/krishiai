import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudSun,
  Heart,
  Loader2,
  Scale,
  Sprout,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  logAiUsage,
  saveCropRecommendation,
  toggleCropRecFavorite,
  type CropRecItem,
} from '../lib/firestoreService';
import { translateSeason, translateSoil } from '../lib/i18n';
import { INDIAN_STATES_DISTRICTS, SEASONS, SOIL_TYPES } from '../lib/indianAgroData';
import { ReportDownloadMenu } from './ReportDownloadMenu';

interface CropApiResponse {
  modelType: string;
  aiEnhanced: boolean;
  aiNotice?: string;
  summary: string;
  recommendations: Array<
    CropRecItem & {
      hindiName: string;
      bengaliName: string;
      seasonMatch: boolean;
      factorBreakdown: {
        npkMatch: number;
        climateMatch: number;
        phMatch: number;
        rainfallMatch: number;
      };
    }
  >;
}

export function CropModule() {
  const {
    firebaseUser,
    isGuest,
    userProfile,
    weatherSnapshot,
    language,
    cropHistory,
    refreshUserData,
    notify,
    t,
  } = useApp();

  const [soilType, setSoilType] = useState('Alluvial');
  const [soilPh, setSoilPh] = useState('6.5');
  const [nitrogen, setNitrogen] = useState('80');
  const [phosphorus, setPhosphorus] = useState('45');
  const [potassium, setPotassium] = useState('40');
  const [temperature, setTemperature] = useState(
    weatherSnapshot ? String(weatherSnapshot.temperature) : '26'
  );
  const [humidity, setHumidity] = useState(
    weatherSnapshot ? String(weatherSnapshot.humidity) : '75'
  );
  const [rainfall, setRainfall] = useState('140');
  const [stateName, setStateName] = useState(userProfile?.state || 'West Bengal');
  const [districtName, setDistrictName] = useState(userProfile?.district || 'Hooghly');
  const [season, setSeason] = useState('Kharif');
  const [landArea, setLandArea] = useState(
    userProfile?.landArea ? String(userProfile.landArea) : '2'
  );

  const syncedProfileRef = useRef(false);
  const syncedWeatherRef = useRef(Boolean(weatherSnapshot));

  useEffect(() => {
    if (!syncedProfileRef.current && userProfile) {
      syncedProfileRef.current = true;
      if (userProfile.state) setStateName(userProfile.state);
      if (userProfile.district) setDistrictName(userProfile.district);
      if (userProfile.landArea) setLandArea(String(userProfile.landArea));
    }
  }, [userProfile]);

  useEffect(() => {
    if (!syncedWeatherRef.current && weatherSnapshot) {
      syncedWeatherRef.current = true;
      setTemperature(String(weatherSnapshot.temperature));
      setHumidity(String(weatherSnapshot.humidity));
    }
  }, [weatherSnapshot]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<CropApiResponse | null>(null);
  const [savedRecId, setSavedRecId] = useState<string | null>(null);
  const [isSavedFav, setIsSavedFav] = useState(false);
  const [compareSelection, setCompareSelection] = useState<string[]>([]);

  const applyLiveWeather = () => {
    if (!weatherSnapshot) {
      notify('info', 'Live weather is still loading. Visit Weather tab to pick a location.');
      return;
    }
    setTemperature(String(weatherSnapshot.temperature));
    setHumidity(String(weatherSnapshot.humidity));
    notify('success', `Synced temperature (${weatherSnapshot.temperature}°C) & humidity (${weatherSnapshot.humidity}%).`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const phVal = Number(soilPh);
    const nVal = Number(nitrogen);
    const pVal = Number(phosphorus);
    const kVal = Number(potassium);
    const tempVal = Number(temperature);
    const humVal = Number(humidity);
    const rainVal = Number(rainfall);
    const areaVal = Number(landArea);

    if ([phVal, nVal, pVal, kVal, tempVal, humVal, rainVal, areaVal].some((v) => Number.isNaN(v))) {
      setErrorMsg('Please enter valid numbers for all soil and climate parameters.');
      return;
    }
    if (phVal < 0 || phVal > 14 || humVal < 0 || humVal > 100 || areaVal <= 0) {
      setErrorMsg('Ensure Soil pH is 0–14, Humidity is 0–100%, and Land Area is greater than 0.');
      return;
    }

    setLoading(true);
    setSavedRecId(null);
    setIsSavedFav(false);
    setCompareSelection([]);

    try {
      const res = await fetch('/api/crop/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          soilType,
          ph: phVal,
          nitrogen: nVal,
          phosphorus: pVal,
          potassium: kVal,
          temperature: tempVal,
          humidity: humVal,
          rainfall: rainVal,
          state: stateName,
          district: districtName,
          season,
          landArea: areaVal,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to run crop model.');
      setResult(data as CropApiResponse);

      if (firebaseUser && !isGuest && data.recommendations?.[0]) {
        const top = data.recommendations[0];
        const newId = await saveCropRecommendation(firebaseUser.uid, {
          soilType,
          soilPh: phVal,
          nitrogen: nVal,
          phosphorus: pVal,
          potassium: kVal,
          temperature: tempVal,
          humidity: humVal,
          rainfall: rainVal,
          state: stateName,
          district: districtName,
          season,
          landArea: areaVal,
          topCrop: top.cropName,
          suitabilityScore: top.suitabilityScore,
          summary: data.summary,
          recommendedCrops: data.recommendations.slice(0, 4).map((r: CropRecItem) => ({
            cropName: r.cropName,
            suitabilityScore: r.suitabilityScore,
            soilCompatibility: r.soilCompatibility,
            durationDays: r.durationDays,
            sowingPeriod: r.sowingPeriod,
            waterNeed: r.waterNeed,
            expectedYieldRange: r.expectedYieldRange,
            estimatedExpensesInr: r.estimatedExpensesInr,
            estimatedProfitInr: r.estimatedProfitInr,
            growingGuide: r.growingGuide,
            mlReason: r.mlReason,
          })),
          isFavorite: false,
        });
        setSavedRecId(newId);
        logAiUsage(firebaseUser.uid, 'crop_ml');
        refreshUserData();
      }
      notify('success', 'Crop suitability analysis complete.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete recommendation.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!firebaseUser || !savedRecId) {
      notify('info', 'Sign in to save favourite crop recommendations.');
      return;
    }
    const next = !isSavedFav;
    await toggleCropRecFavorite(firebaseUser.uid, savedRecId, next);
    setIsSavedFav(next);
    refreshUserData();
    notify('success', next ? 'Added to Favourite Crops.' : 'Removed from Favourites.');
  };

  const toggleCompare = (cropName: string) => {
    setCompareSelection((prev) =>
      prev.includes(cropName)
        ? prev.filter((c) => c !== cropName)
        : prev.length >= 2
        ? [prev[1], cropName]
        : [...prev, cropName]
    );
  };

  const cropReportSections = result
    ? [
        {
          heading: 'Field & Soil Parameters',
          lines: [
            `Location: ${districtName}, ${stateName}`,
            `Season: ${season} | Soil Type: ${soilType} | Land Area: ${landArea} acres`,
            `Soil pH: ${soilPh} | N: ${nitrogen} kg/ha | P: ${phosphorus} kg/ha | K: ${potassium} kg/ha`,
            `Temperature: ${temperature}°C | Humidity: ${humidity}% | Rainfall: ${rainfall} mm`,
          ],
        },
        {
          heading: 'Agronomic Summary',
          lines: [`Model: ${result.modelType}`, result.summary],
        },
        ...result.recommendations.map((rec, i) => ({
          heading: `${i + 1}. ${rec.cropName} (Suitability: ${rec.suitabilityScore}%)`,
          lines: [
            `Soil Compatibility: ${rec.soilCompatibility} | Duration: ${rec.durationDays}`,
            `Sowing Period: ${rec.sowingPeriod}`,
            `Irrigation: ${rec.waterNeed}`,
            `Estimated Yield: ${rec.expectedYieldRange}`,
            `Estimated Expenses: ${rec.estimatedExpensesInr}`,
            `Estimated Profit: ${rec.estimatedProfitInr}`,
            `ML Reason: ${rec.mlReason}`,
            `Growing Guide: ${rec.growingGuide}`,
          ],
        })),
      ]
    : [];

  const districts = INDIAN_STATES_DISTRICTS[stateName] || ['Central'];
  const comparedCrops =
    result?.recommendations.filter((r) => compareSelection.includes(r.cropName)) || [];
  const savedFavorites = cropHistory.filter((c) => c.isFavorite);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
            {t.cropSubheading}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.cropTitle}</h1>
        </div>
        <button
          type="button"
          onClick={applyLiveWeather}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-[#2D3F31] transition-colors whitespace-nowrap shrink-0"
        >
          <CloudSun className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
          {t.syncLiveWeather}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-emerald-900/10 dark:border-emerald-200/10">
            <img
              src="/src/assets/images/crop_advisor_cover_1797402401130.jpg"
              alt="Healthy seedlings in fertile soil"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover shrink-0"
            />
            <div>
              <h2 className="text-base font-bold">{t.soilClimateInputs}</h2>
              <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                {t.soilHealthHint}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.soilType}</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{translateSoil(s, language)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.season}</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s}>{translateSeason(s, language)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.nitrogenN}</label>
              <input
                type="number"
                min="0"
                max="300"
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.phosphorusP}</label>
              <input
                type="number"
                min="0"
                max="300"
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.potassiumK}</label>
              <input
                type="number"
                min="0"
                max="300"
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.soilPh}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="14"
                value={soilPh}
                onChange={(e) => setSoilPh(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.tempC}</label>
              <input
                type="number"
                step="0.5"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.humidityPct}</label>
              <input
                type="number"
                min="0"
                max="100"
                value={humidity}
                onChange={(e) => setHumidity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.rainfallMm}</label>
              <input
                type="number"
                min="0"
                max="3000"
                value={rainfall}
                onChange={(e) => setRainfall(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.state}</label>
              <select
                value={stateName}
                onChange={(e) => {
                  const s = e.target.value;
                  setStateName(s);
                  setDistrictName((INDIAN_STATES_DISTRICTS[s] || ['Central'])[0]);
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {Object.keys(INDIAN_STATES_DISTRICTS).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.district}</label>
              <select
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.areaAcres}</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sprout className="w-4 h-4" />}
            {loading ? t.runningMl : t.analyzeCrop}
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-5">
          {!result && (
            <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-8 text-center space-y-3">
              <Sprout className="w-10 h-10 text-[#567257] dark:text-emerald-300 mx-auto" />
              <h3 className="text-lg font-bold">{t.readyAnalysisTitle}</h3>
              <p className="text-sm text-emerald-950/70 dark:text-emerald-100/70 max-w-md mx-auto">
                {t.readyAnalysisDesc}
              </p>
              {savedFavorites.length > 0 && (
                <div className="pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10 text-left">
                  <div className="text-xs font-semibold mb-2">{t.savedFavRecs}</div>
                  <div className="space-y-2">
                    {savedFavorites.slice(0, 3).map((f) => (
                      <div key={f.id} className="text-xs flex items-center justify-between p-2.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C]">
                        <span className="font-medium">{f.topCrop} ({translateSeason(f.season, language)})</span>
                        <span className="tabular-nums text-[#567257] dark:text-emerald-300">{f.suitabilityScore}% {t.matchLabel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {result && (
            <>
              <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#567257] dark:text-emerald-300 font-medium">
                      {result.modelType} {result.aiEnhanced ? `· ${t.geminiEnriched}` : ''}
                    </div>
                    <h2 className="text-xl font-bold mt-0.5">{t.topRecommendedCrops}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {savedRecId && (
                      <button
                        onClick={handleToggleFavorite}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                          isSavedFav
                            ? 'bg-emerald-100 dark:bg-[#374C3C] border-[#718F72] text-[#718F72] dark:text-white'
                            : 'bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isSavedFav ? 'fill-current' : ''}`} />
                        {isSavedFav ? t.savedLabel : t.saveFavorite}
                      </button>
                    )}
                    <ReportDownloadMenu
                      baseFilename={`KrishiAI-Crop-Recommendation-${Date.now()}`}
                      title="AI Crop Recommendation Report"
                      sections={cropReportSections}
                      meta={{ subtitle: `${districtName}, ${stateName} · ${season} · ${landArea} acres`, language }}
                    />
                  </div>
                </div>
                <p className="text-sm text-emerald-950/80 dark:text-emerald-100/80 leading-relaxed">
                  {result.summary}
                </p>
                {result.aiNotice && (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{result.aiNotice}</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {result.recommendations.map((rec, idx) => {
                  const isCompared = compareSelection.includes(rec.cropName);
                  const displayCropName =
                    language === 'hi' && rec.hindiName
                      ? rec.hindiName
                      : language === 'bn' && rec.bengaliName
                      ? rec.bengaliName
                      : rec.cropName;
                  return (
                    <div
                      key={rec.cropName}
                      className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
                            {t.rankLabel} #{idx + 1} · {t.soilCompatibility}: {rec.soilCompatibility} · {rec.seasonMatch ? t.inSeason : t.offSeason}
                          </div>
                          <h3 className="text-xl font-bold mt-0.5">
                            {displayCropName}{' '}
                            <span className="text-sm font-normal text-emerald-950/65 dark:text-emerald-100/65">
                              {language === 'en'
                                ? `(${rec.hindiName} / ${rec.bengaliName})`
                                : `(${rec.cropName})`}
                            </span>
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-2xl font-bold tabular-nums text-[#567257] dark:text-emerald-300">
                              {rec.suitabilityScore}%
                            </div>
                            <div className="text-[11px] text-emerald-950/60 dark:text-emerald-100/60">
                              {t.suitabilityLabel}
                            </div>
                          </div>
                          <button
                            onClick={() => toggleCompare(rec.cropName)}
                            className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                              isCompared
                                ? 'bg-[#718F72] text-white border-[#718F72]'
                                : 'bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            {isCompared ? t.selectedLabel : t.compareLabel}
                          </button>
                        </div>
                      </div>

                      <div className="text-xs text-emerald-950/75 dark:text-emerald-100/75 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#718F72] shrink-0 mt-0.5" />
                        <span>
                          <strong>{t.whyRecommended}:</strong> {rec.mlReason}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-emerald-900/10 dark:border-emerald-200/10">
                        <div>
                          <div className="text-emerald-950/60 dark:text-emerald-100/60">{t.durationLabel}</div>
                          <div className="font-semibold mt-0.5">{rec.durationDays}</div>
                        </div>
                        <div>
                          <div className="text-emerald-950/60 dark:text-emerald-100/60">{t.sowingWindow}</div>
                          <div className="font-semibold mt-0.5">{rec.sowingPeriod}</div>
                        </div>
                        <div>
                          <div className="text-emerald-950/60 dark:text-emerald-100/60">{t.estYield}</div>
                          <div className="font-semibold tabular-nums mt-0.5">{rec.expectedYieldRange}</div>
                        </div>
                        <div>
                          <div className="text-emerald-950/60 dark:text-emerald-100/60">{t.estExpenses}</div>
                          <div className="font-semibold tabular-nums mt-0.5">{rec.estimatedExpensesInr}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#E9EFE6] dark:bg-[#1A241C] rounded-2xl p-4">
                        <div>
                          <div className="font-semibold mb-1">{t.irrigationCare}</div>
                          <p className="text-emerald-950/75 dark:text-emerald-100/75">{rec.waterNeed}</p>
                        </div>
                        <div>
                          <div className="font-semibold mb-1">{t.estProfitRange}</div>
                          <p className="text-[#567257] dark:text-emerald-300 font-semibold tabular-nums">
                            {rec.estimatedProfitInr}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-emerald-950/80 dark:text-emerald-100/80 leading-relaxed">
                        <strong>{t.growingGuide}:</strong> {rec.growingGuide}
                      </p>
                    </div>
                  );
                })}
              </div>

              {comparedCrops.length === 2 && (
                <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/15 dark:border-emerald-200/20 p-6 space-y-4">
                  <h3 className="text-lg font-bold">{t.sideBySideCompare}</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-emerald-900/10 dark:border-emerald-200/10">
                          <th className="py-2 pr-4 font-semibold">{t.metricLabel}</th>
                          <th className="py-2 pr-4 font-bold text-[#567257] dark:text-emerald-300">
                            {comparedCrops[0].cropName}
                          </th>
                          <th className="py-2 font-bold text-[#567257] dark:text-emerald-300">
                            {comparedCrops[1].cropName}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                        <tr>
                          <td className="py-2.5 pr-4 text-emerald-950/65 dark:text-emerald-100/65">{t.suitabilityLabel}</td>
                          <td className="py-2.5 pr-4 font-semibold tabular-nums">{comparedCrops[0].suitabilityScore}%</td>
                          <td className="py-2.5 font-semibold tabular-nums">{comparedCrops[1].suitabilityScore}%</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 text-emerald-950/65 dark:text-emerald-100/65">{t.durationLabel}</td>
                          <td className="py-2.5 pr-4">{comparedCrops[0].durationDays}</td>
                          <td className="py-2.5">{comparedCrops[1].durationDays}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 text-emerald-950/65 dark:text-emerald-100/65">{t.estYield}</td>
                          <td className="py-2.5 pr-4 tabular-nums">{comparedCrops[0].expectedYieldRange}</td>
                          <td className="py-2.5 tabular-nums">{comparedCrops[1].expectedYieldRange}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 text-emerald-950/65 dark:text-emerald-100/65">{t.estProfitRange}</td>
                          <td className="py-2.5 pr-4 tabular-nums">{comparedCrops[0].estimatedProfitInr}</td>
                          <td className="py-2.5 tabular-nums">{comparedCrops[1].estimatedProfitInr}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
