import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  FlaskConical,
  Loader2,
  ShieldAlert,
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
import { logAiUsage, saveFertilizerPlan } from '../lib/firestoreService';
import { translateGrowthStage, translateSoil } from '../lib/i18n';
import { FERTILIZER_CROPS, GROWTH_STAGES, SOIL_TYPES } from '../lib/indianAgroData';
import { ReportDownloadMenu } from './ReportDownloadMenu';

interface FertilizerResponse {
  crop: string;
  soilType: string;
  landArea: number;
  growthStage: string;
  aiEnhanced?: boolean;
  aiNotice?: string;
  npkStatus: {
    nitrogen: string;
    phosphorus: string;
    potassium: string;
  };
  dosage: {
    ureaKg: number;
    ureaBags45kg: number;
    dapKg: number;
    dapBags50kg: number;
    mopKg: number;
    mopBags50kg: number;
    estimatedCostInr: number;
  };
  disclaimer: string;
  organicOptions: string[];
  scheduleNotes: string;
  applicationInstructions: string[];
  safetyPrecautions: string[];
  soilImprovements: string[];
}

export function FertilizerModule() {
  const { firebaseUser, isGuest, userProfile, language, fertilizerHistory, refreshUserData, notify, t } = useApp();

  const [crop, setCrop] = useState('Rice (Paddy)');
  const [soilType, setSoilType] = useState('Alluvial');
  const [landArea, setLandArea] = useState(userProfile?.landArea ? String(userProfile.landArea) : '2');
  const [soilPh, setSoilPh] = useState('6.5');
  const [nitrogen, setNitrogen] = useState('45');
  const [phosphorus, setPhosphorus] = useState('25');
  const [potassium, setPotassium] = useState('35');
  const [growthStage, setGrowthStage] = useState(GROWTH_STAGES[0]);

  const syncedProfileRef = useRef(false);
  useEffect(() => {
    if (!syncedProfileRef.current && userProfile?.landArea) {
      syncedProfileRef.current = true;
      setLandArea(String(userProfile.landArea));
    }
  }, [userProfile?.landArea]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [plan, setPlan] = useState<FertilizerResponse | null>(null);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const areaVal = Number(landArea);
    const phVal = Number(soilPh);
    const nVal = Number(nitrogen);
    const pVal = Number(phosphorus);
    const kVal = Number(potassium);

    if ([areaVal, phVal, nVal, pVal, kVal].some((v) => Number.isNaN(v))) {
      setErrorMsg('Please enter valid numbers for all fields.');
      return;
    }
    if (areaVal <= 0 || phVal < 0 || phVal > 14) {
      setErrorMsg('Land area must be > 0 and Soil pH between 0 and 14.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/fertilizer/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          soilType,
          landArea: areaVal,
          soilPh: phVal,
          nitrogen: nVal,
          phosphorus: pVal,
          potassium: kVal,
          growthStage,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fertilizer calculation failed.');
      setPlan(data as FertilizerResponse);

      if (firebaseUser && !isGuest) {
        await saveFertilizerPlan(firebaseUser.uid, {
          crop,
          soilType,
          landArea: areaVal,
          soilPh: phVal,
          nitrogen: nVal,
          phosphorus: pVal,
          potassium: kVal,
          growthStage,
          ureaKg: data.dosage.ureaKg,
          dapKg: data.dosage.dapKg,
          mopKg: data.dosage.mopKg,
          estimatedCostInr: data.dosage.estimatedCostInr,
          organicOptions: data.organicOptions || [],
          scheduleNotes: data.scheduleNotes || '',
          safetyNotes: data.disclaimer || '',
        });
        logAiUsage(firebaseUser.uid, 'fertilizer_ai');
        refreshUserData();
      }
      notify('success', 'Fertilizer plan calculated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to calculate fertilizer plan.');
    } finally {
      setLoading(false);
    }
  };

  const fertilizerReportSections = plan
    ? [
        {
          heading: 'Field Details',
          lines: [
            `Crop: ${plan.crop} | Soil: ${plan.soilType} | Land Area: ${plan.landArea} acres`,
            `Growth Stage: ${plan.growthStage}`,
            `NPK Status: N=${plan.npkStatus.nitrogen}, P=${plan.npkStatus.phosphorus}, K=${plan.npkStatus.potassium}`,
          ],
        },
        {
          heading: 'Calculated Chemical Fertilizer Quantities',
          lines: [
            `Urea (46% N): ${plan.dosage.ureaKg} kg (${plan.dosage.ureaBags45kg} bags of 45 kg)`,
            `DAP (18-46-0): ${plan.dosage.dapKg} kg (${plan.dosage.dapBags50kg} bags of 50 kg)`,
            `MOP (60% K2O): ${plan.dosage.mopKg} kg (${plan.dosage.mopBags50kg} bags of 50 kg)`,
            `Estimated Fertilizer Cost: ₹${plan.dosage.estimatedCostInr.toLocaleString('en-IN')}`,
          ],
        },
        { heading: 'Organic Alternatives', lines: plan.organicOptions },
        { heading: 'Application Schedule & Instructions', lines: [plan.scheduleNotes, ...plan.applicationInstructions] },
        { heading: 'Safety Precautions & Soil Care', lines: [...plan.safetyPrecautions, ...plan.soilImprovements] },
        { heading: 'Verification Disclaimer', lines: [plan.disclaimer] },
      ]
    : [];

  const npkChartData = [
    { nutrient: t.nitrogenN, current: Number(nitrogen) || 0, optimal: 100 },
    { nutrient: t.phosphorusP, current: Number(phosphorus) || 0, optimal: 60 },
    { nutrient: t.potassiumK, current: Number(potassium) || 0, optimal: 70 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
          {t.fertSubheading}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.fertTitle}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-5 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">{t.soilCropParams}</h2>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.cropLabel}</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {FERTILIZER_CROPS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.landAreaAcres}</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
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
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">N (kg/ha)</label>
              <input
                type="number"
                min="0"
                max="400"
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">P (kg/ha)</label>
              <input
                type="number"
                min="0"
                max="400"
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">K (kg/ha)</label>
              <input
                type="number"
                min="0"
                max="400"
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.cropGrowthStage}</label>
            <select
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            >
              {GROWTH_STAGES.map((st) => (
                <option key={st} value={st}>{translateGrowthStage(st, language)}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white font-semibold text-sm transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
            {loading ? t.calculatingPlan : t.calculateFertilizer}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
            <h3 className="text-base font-bold">{t.npkChartTitle}</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={npkChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="nutrient" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="current" name={t.yourSoil} fill="#718F72" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="optimal" name={t.targetBenchmark} fill="#94a3b8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {plan && (
            <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[#567257] dark:text-emerald-300 font-medium">
                    {plan.crop} · {plan.landArea} {t.acresLabel} · {translateGrowthStage(plan.growthStage, language)}
                  </div>
                  <h2 className="text-xl font-bold mt-0.5">{t.recFertQuantities}</h2>
                </div>
                <ReportDownloadMenu
                  baseFilename={`KrishiAI-Fertilizer-Plan-${Date.now()}`}
                  title="Smart Fertilizer Recommendation Plan"
                  sections={fertilizerReportSections}
                  meta={{ subtitle: `${plan.crop} · ${plan.landArea} acres · ${plan.growthStage}`, language }}
                />
              </div>

              {plan.aiNotice && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{plan.aiNotice}</span>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C]">
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">{t.ureaLabel}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{plan.dosage.ureaKg} kg</div>
                  <div className="text-xs tabular-nums text-[#567257] dark:text-emerald-300">
                    ~{plan.dosage.ureaBags45kg} {t.bagsLabel} (45 kg)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C]">
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">{t.dapLabel}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{plan.dosage.dapKg} kg</div>
                  <div className="text-xs tabular-nums text-[#567257] dark:text-emerald-300">
                    ~{plan.dosage.dapBags50kg} {t.bagsLabel} (50 kg)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C]">
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">{t.mopLabel}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{plan.dosage.mopKg} kg</div>
                  <div className="text-xs tabular-nums text-[#567257] dark:text-emerald-300">
                    ~{plan.dosage.mopBags50kg} {t.bagsLabel} (50 kg)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-[#2D3F31]">
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">{t.estCost}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">
                    ₹{plan.dosage.estimatedCostInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">{t.approxMrp}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-[#2D3F31] space-y-1.5">
                  <div className="font-bold text-sm">{t.organicFertOptions}</div>
                  <ul className="list-disc pl-4 space-y-1">
                    {plan.organicOptions.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1.5">
                  <div className="font-bold text-sm">{t.appSchedule}</div>
                  <p>{plan.scheduleNotes}</p>
                  <ul className="list-disc pl-4 space-y-1 pt-1">
                    {plan.applicationInstructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  {t.safetyPrecautions}
                </div>
                <p>{plan.disclaimer}</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {plan.safetyPrecautions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                  {plan.soilImprovements.map((s, i) => (
                    <li key={`soil-${i}`}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {fertilizerHistory.length > 0 && !isGuest && (
            <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
              <div className="text-sm font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
                {t.savedFertPlans} ({fertilizerHistory.length})
              </div>
              <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10 text-xs">
                {fertilizerHistory.slice(0, 4).map((fp) => (
                  <div key={fp.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">{fp.crop}</span> · {fp.landArea} {t.acresLabel} ({translateGrowthStage(fp.growthStage, language)})
                    </div>
                    <div className="tabular-nums font-medium">
                      Urea {fp.ureaKg}kg · DAP {fp.dapKg}kg · MOP {fp.mopKg}kg
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
