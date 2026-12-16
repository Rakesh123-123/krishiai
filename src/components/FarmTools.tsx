import React, { useState } from 'react';
import {
  Bell,
  Calculator,
  Check,
  Download,
  ExternalLink,
  Landmark,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  createUserNotification,
  deleteUserSubdoc,
  markNotificationRead,
  saveFarmPlot,
  saveProfitCalculation,
  type FarmPlot,
} from '../lib/firestoreService';
import {
  getLocaleCode,
  translateGrowthStage,
  translateSeason,
  translateSoil,
} from '../lib/i18n';
import { GOVT_SCHEMES, INDIAN_STATES_DISTRICTS, SOIL_TYPES } from '../lib/indianAgroData';
import { downloadTextReport } from '../lib/reportDownload';

export function MyFarmView() {
  const { firebaseUser, isGuest, userProfile, farms, language, t, refreshUserData, notify } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [farmName, setFarmName] = useState('');
  const [landArea, setLandArea] = useState('2');
  const [areaUnit, setAreaUnit] = useState<'acres' | 'hectares' | 'bigha'>('acres');
  const [soilType, setSoilType] = useState('Alluvial');
  const [currentCrops, setCurrentCrops] = useState('');
  const [sowingDate, setSowingDate] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [stateName, setStateName] = useState(userProfile?.state || 'West Bengal');
  const [districtName, setDistrictName] = useState(userProfile?.district || 'Hooghly');

  const resetForm = () => {
    setEditingId(null);
    setFarmName('');
    setLandArea('2');
    setAreaUnit('acres');
    setSoilType('Alluvial');
    setCurrentCrops('');
    setSowingDate('');
    setHarvestDate('');
  };

  const startEdit = (f: FarmPlot) => {
    setEditingId(f.id);
    setFarmName(f.farmName);
    setLandArea(String(f.landArea));
    setAreaUnit(f.areaUnit);
    setSoilType(f.soilType);
    setCurrentCrops(f.currentCrops || '');
    setSowingDate(f.sowingDate || '');
    setHarvestDate(f.harvestDate || '');
    setStateName(f.state || 'West Bengal');
    setDistrictName(f.district || 'Hooghly');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || isGuest) {
      notify('info', 'Please sign in to save and manage farm plots.');
      return;
    }
    if (!farmName.trim()) {
      notify('error', 'Enter a farm name.');
      return;
    }
    await saveFarmPlot(
      firebaseUser.uid,
      {
        farmName: farmName.trim(),
        landArea: Math.max(0.1, Number(landArea) || 1),
        areaUnit,
        soilType,
        currentCrops: currentCrops.trim(),
        sowingDate,
        harvestDate,
        state: stateName,
        district: districtName,
      },
      editingId || undefined
    );
    await refreshUserData();
    notify('success', editingId ? 'Farm updated.' : 'Farm plot added.');
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!firebaseUser) return;
    await deleteUserSubdoc(firebaseUser.uid, 'farms', id);
    await refreshUserData();
    notify('success', 'Farm plot removed.');
  };

  const unitLabel = (u: string) =>
    u === 'acres'
      ? language === 'hi'
        ? 'एकड़'
        : language === 'bn'
        ? 'একর'
        : 'Acres'
      : u === 'hectares'
      ? language === 'hi'
        ? 'हेक्टेयर'
        : language === 'bn'
        ? 'হেক্টর'
        : 'Hectares'
      : language === 'hi'
      ? 'बीघा'
      : language === 'bn'
      ? 'বিঘা'
      : 'Bigha';

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
          {t.myFarmSubheading}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.myFarmTitle}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">{editingId ? t.editFarmPlot : t.addFarmPlot}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">{t.farmNameReq}</label>
            <input
              type="text"
              required
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder={t.farmNamePlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.landAreaLabel}</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.unitLabel}</label>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as 'acres' | 'hectares' | 'bigha')}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                <option value="acres">{unitLabel('acres')}</option>
                <option value="hectares">{unitLabel('hectares')}</option>
                <option value="bigha">{unitLabel('bigha')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.soilType}</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{translateSoil(s, language)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.currentCropsLabel}</label>
            <input
              type="text"
              value={currentCrops}
              onChange={(e) => setCurrentCrops(e.target.value)}
              placeholder={t.currentCropsPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.sowingDateLabel}</label>
              <input
                type="date"
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.harvestDateLabel}</label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.state}</label>
              <select
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              >
                {Object.keys(INDIAN_STATES_DISTRICTS).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.district}</label>
              <input
                type="text"
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              {editingId ? t.updatePlot : t.saveFarmPlot}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 rounded-xl border border-emerald-900/20 dark:border-emerald-200/20 text-sm"
              >
                {t.cancel}
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {isGuest ? (
            <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 text-sm">
              {t.guestFarmPrompt}
            </div>
          ) : farms.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 text-sm text-emerald-950/70 dark:text-emerald-100/70">
              {t.noFarmsPrompt}
            </div>
          ) : (
            farms.map((f) => (
              <div
                key={f.id}
                className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[#15803d] dark:text-emerald-300 font-medium">
                    {translateSoil(f.soilType, language)} · {f.district}, {f.state}
                  </div>
                  <h3 className="text-lg font-bold">
                    {f.farmName} — <span className="tabular-nums">{f.landArea} {unitLabel(f.areaUnit)}</span>
                  </h3>
                  <div className="text-xs text-emerald-950/75 dark:text-emerald-100/75">
                    {t.cropsPrefix}: {f.currentCrops || t.notPlantedYet}
                    {f.sowingDate ? ` · ${t.sownPrefix}: ${f.sowingDate}` : ''}
                    {f.harvestDate ? ` · ${t.harvestPrefix}: ${f.harvestDate}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => startEdit(f)}
                    className="p-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15"
                    title={t.edit}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(f.id)}
                    className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
                    title={t.deleteLabel}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ProfitCalculatorView() {
  const { firebaseUser, isGuest, profitHistory, language, t, refreshUserData, notify } = useApp();

  const [cropName, setCropName] = useState('Rice (Paddy)');
  const [landArea, setLandArea] = useState('2');
  const [seedsExpense, setSeedsExpense] = useState('3500');
  const [fertilizerExpense, setFertilizerExpense] = useState('6500');
  const [labourExpense, setLabourExpense] = useState('14000');
  const [irrigationExpense, setIrrigationExpense] = useState('4000');
  const [otherExpense, setOtherExpense] = useState('2500');
  const [estimatedProduction, setEstimatedProduction] = useState('42');
  const [sellingPrice, setSellingPrice] = useState('2300');

  const totalInvestment =
    (Number(seedsExpense) || 0) +
    (Number(fertilizerExpense) || 0) +
    (Number(labourExpense) || 0) +
    (Number(irrigationExpense) || 0) +
    (Number(otherExpense) || 0);
  const estimatedRevenue =
    (Number(estimatedProduction) || 0) * (Number(sellingPrice) || 0);
  const netProfit = estimatedRevenue - totalInvestment;
  const roiPct = totalInvestment > 0 ? Math.round((netProfit / totalInvestment) * 100) : 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || isGuest) {
      notify('info', 'Sign in to save profit calculations to your history.');
      return;
    }
    await saveProfitCalculation(firebaseUser.uid, {
      cropName: cropName.trim() || 'Crop',
      landArea: Number(landArea) || 1,
      seedsExpense: Number(seedsExpense) || 0,
      fertilizerExpense: Number(fertilizerExpense) || 0,
      labourExpense: Number(labourExpense) || 0,
      irrigationExpense: Number(irrigationExpense) || 0,
      otherExpense: Number(otherExpense) || 0,
      estimatedProduction: Number(estimatedProduction) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      totalInvestment,
      estimatedRevenue,
      netProfit,
    });
    await refreshUserData();
    notify('success', 'Profit calculation saved.');
  };

  const locale = getLocaleCode(language);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
          {t.profitSubheading}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.profitTitle}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.cropNameLabel}</label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.landAreaAcres}</label>
              <input
                type="number"
                step="0.25"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{t.seedsCost}</label>
              <input
                type="number"
                min="0"
                value={seedsExpense}
                onChange={(e) => setSeedsExpense(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.fertCost}</label>
              <input
                type="number"
                min="0"
                value={fertilizerExpense}
                onChange={(e) => setFertilizerExpense(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.labourCost}</label>
              <input
                type="number"
                min="0"
                value={labourExpense}
                onChange={(e) => setLabourExpense(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.irrigationCost}</label>
              <input
                type="number"
                min="0"
                value={irrigationExpense}
                onChange={(e) => setIrrigationExpense(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.otherCost}</label>
              <input
                type="number"
                min="0"
                value={otherExpense}
                onChange={(e) => setOtherExpense(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-emerald-900/10 dark:border-emerald-200/10">
            <div>
              <label className="block text-xs font-medium mb-1">{t.estProduction}</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={estimatedProduction}
                onChange={(e) => setEstimatedProduction(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.sellingPriceLabel}</label>
              <input
                type="number"
                min="0"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            <Calculator className="w-4 h-4" />
            {t.saveCalculation}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <h2 className="text-lg font-bold">{t.financialSummary}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10]">
                <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">{t.totalInvestment}</div>
                <div className="text-2xl font-bold tabular-nums mt-1">
                  ₹{totalInvestment.toLocaleString(locale)}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10]">
                <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">{t.estRevenue}</div>
                <div className="text-2xl font-bold tabular-nums mt-1">
                  ₹{estimatedRevenue.toLocaleString(locale)}
                </div>
              </div>
              <div
                className={`p-4 rounded-2xl ${
                  netProfit >= 0
                    ? 'bg-emerald-50 dark:bg-[#163d28]'
                    : 'bg-red-50 dark:bg-red-950/40'
                }`}
              >
                <div className="text-xs opacity-75">
                  {netProfit >= 0 ? t.estNetProfit : t.estNetLoss}
                </div>
                <div
                  className={`text-2xl font-bold tabular-nums mt-1 ${
                    netProfit >= 0 ? 'text-[#15803d] dark:text-emerald-300' : 'text-red-600'
                  }`}
                >
                  ₹{netProfit.toLocaleString(locale)}
                </div>
                <div className="text-xs tabular-nums opacity-75">ROI: {roiPct}%</div>
              </div>
            </div>
          </div>

          {profitHistory.length > 0 && !isGuest && (
            <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
              <h3 className="text-base font-bold">{t.savedCalculations}</h3>
              <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10 text-xs">
                {profitHistory.slice(0, 5).map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold">{p.cropName}</span> · {p.landArea} {t.acresLabel} · ₹
                      {p.totalInvestment.toLocaleString(locale)}
                    </div>
                    <span
                      className={`font-bold tabular-nums ${
                        p.netProfit >= 0 ? 'text-[#15803d] dark:text-emerald-300' : 'text-red-600'
                      }`}
                    >
                      {p.netProfit >= 0 ? '+' : ''}₹{p.netProfit.toLocaleString(locale)}
                    </span>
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

export function GovtSchemesView() {
  const { language, t } = useApp();
  const [category, setCategory] = useState<string>('All');
  const categories = ['All', 'Income Support', 'Crop Insurance', 'Credit & Soil', 'Irrigation & Market'];
  const filtered =
    category === 'All' ? GOVT_SCHEMES : GOVT_SCHEMES.filter((s) => s.category === category);

  const catLabel = (cat: string) => {
    if (cat === 'All') return t.allLabel;
    if (cat === 'Income Support') return language === 'hi' ? 'आय सहायता' : language === 'bn' ? 'আয় সহায়তা' : cat;
    if (cat === 'Crop Insurance') return language === 'hi' ? 'फसल बीमा' : language === 'bn' ? 'শস্য বীমা' : cat;
    if (cat === 'Credit & Soil') return language === 'hi' ? 'ऋण व मिट्टी' : language === 'bn' ? 'ঋণ ও মাটি' : cat;
    if (cat === 'Irrigation & Market') return language === 'hi' ? 'सिंचाई व बाजार' : language === 'bn' ? 'সেচ ও বাজার' : cat;
    return cat;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
            {t.schemesSubheading}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.schemesTitle}</h1>
        </div>
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-emerald-950/5 dark:bg-emerald-100/10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white dark:bg-[#163d28] text-[#14532d] dark:text-white shadow-xs'
                  : 'text-emerald-950/70 dark:text-emerald-100/70'
              }`}
            >
              {catLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="text-xs text-[#15803d] dark:text-emerald-300 font-medium">
                {catLabel(s.category)} · {s.ministry}
              </div>
              <h2 className="text-lg font-bold flex items-start gap-2">
                <Landmark className="w-5 h-5 text-[#16a34a] shrink-0 mt-0.5" />
                {s.name}
              </h2>
              <p className="text-sm text-emerald-950/85 dark:text-emerald-100/85 leading-relaxed">
                {s.benefit}
              </p>

              <div className="text-xs space-y-1">
                <div className="font-semibold">{t.eligibilityLabel}:</div>
                <ul className="list-disc pl-4 space-y-0.5 text-emerald-950/75 dark:text-emerald-100/75">
                  {s.eligibility.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>

              <div className="text-xs">
                <strong>{t.requiredDocuments}:</strong> {s.documents.join(', ')}
              </div>
            </div>

            <a
              href={s.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-xs font-semibold transition-colors w-fit"
            >
              {t.officialPortal}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotificationsView() {
  const { firebaseUser, isGuest, notifications, weatherSnapshot, language, t, refreshUserData, notify } = useApp();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<'irrigation' | 'fertilizer' | 'harvest' | 'market' | 'weather'>('irrigation');
  const [dueDate, setDueDate] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || isGuest) {
      notify('info', 'Sign in to create farming reminders.');
      return;
    }
    if (!title.trim() || !message.trim()) return;
    await createUserNotification(firebaseUser.uid, {
      title: title.trim(),
      message: message.trim(),
      category,
      dueDate,
      isRead: false,
    });
    setTitle('');
    setMessage('');
    setDueDate('');
    await refreshUserData();
    notify('success', 'Farming reminder added.');
  };

  const notifCatLabel = (c: string) => {
    const map: Record<string, Record<string, string>> = {
      irrigation: { en: 'Irrigation Reminder', hi: 'सिंचाई अनुस्मारक', bn: 'সেচ অনুস্মারক' },
      fertilizer: { en: 'Fertilizer Schedule', hi: 'उर्वरक अनुसूची', bn: 'সার প্রয়োগের সময়' },
      harvest: { en: 'Harvest Reminder', hi: 'कटाई अनुस्मारक', bn: 'ফসল কাটার অনুস্মারক' },
      market: { en: 'Market Price Alert', hi: 'मंडी भाव अलर्ट', bn: 'বাজার দর সতর্কতা' },
      weather: { en: 'Weather Check', hi: 'मौसम जांच', bn: 'আবহাওয়া সতর্কতা' },
    };
    return map[c]?.[language] || c;
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
          {t.notifSubheading}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.notifTitle}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">{t.scheduleReminder}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">{t.categoryLabel}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            >
              <option value="irrigation">{notifCatLabel('irrigation')}</option>
              <option value="fertilizer">{notifCatLabel('fertilizer')}</option>
              <option value="harvest">{notifCatLabel('harvest')}</option>
              <option value="market">{notifCatLabel('market')}</option>
              <option value="weather">{notifCatLabel('weather')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.titleReq}</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.titlePlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.detailsReq}</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.detailsPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.dueDateLabel}</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            <Bell className="w-4 h-4" />
            {t.createReminder}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {weatherSnapshot && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-[#163d28] border border-emerald-900/12 dark:border-emerald-200/15 p-4 text-xs">
              <div className="font-bold text-sm">{t.liveWeatherBriefing} — {weatherSnapshot.locationName}</div>
              <p className="mt-1">{weatherSnapshot.fieldSummary}</p>
            </div>
          )}

          {notifications.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 text-sm text-emerald-950/70 dark:text-emerald-100/70">
              {t.noRemindersYet}
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-4 flex items-start justify-between gap-4 ${
                  n.isRead ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="text-xs text-[#15803d] dark:text-emerald-300 capitalize">
                    {notifCatLabel(n.category)} {n.dueDate ? `· ${n.dueDate}` : ''}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{n.title}</div>
                  <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-1">{n.message}</p>
                </div>
                {firebaseUser && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={async () => {
                        await markNotificationRead(firebaseUser.uid, n.id, !n.isRead);
                        refreshUserData();
                      }}
                      title={n.isRead ? 'Mark unread' : 'Mark read'}
                      className="p-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10]"
                    >
                      <Check className="w-4 h-4 text-[#16a34a]" />
                    </button>
                    <button
                      onClick={async () => {
                        await deleteUserSubdoc(firebaseUser.uid, 'notifications', n.id);
                        refreshUserData();
                      }}
                      title={t.deleteLabel}
                      className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function HistoryView() {
  const {
    isGuest,
    cropHistory,
    diseaseHistory,
    fertilizerHistory,
    profitHistory,
    chatMessages,
    language,
    t,
    notify,
  } = useApp();

  const [tab, setTab] = useState<'crops' | 'disease' | 'fertilizer' | 'profit' | 'chat'>('crops');

  const exportFullHistory = () => {
    downloadTextReport(`KrishiAI-Full-History-${Date.now()}.txt`, 'Complete Farmer Activity & Reports', [
      {
        heading: 'Crop Recommendations',
        lines: cropHistory.map(
          (c) => `${c.topCrop} (${c.suitabilityScore}%) — ${c.season}, ${c.soilType}, ${c.landArea} acres`
        ),
      },
      {
        heading: 'Disease Scans',
        lines: diseaseHistory.map(
          (d) => `${d.cropType}: ${d.diseaseName} (${d.status}, ${d.confidence}% confidence)`
        ),
      },
      {
        heading: 'Fertilizer Plans',
        lines: fertilizerHistory.map(
          (f) => `${f.crop} (${f.landArea} acres): Urea ${f.ureaKg}kg, DAP ${f.dapKg}kg, MOP ${f.mopKg}kg`
        ),
      },
      {
        heading: 'Profit Calculations',
        lines: profitHistory.map(
          (p) => `${p.cropName}: Investment ₹${p.totalInvestment}, Revenue ₹${p.estimatedRevenue}, Net ₹${p.netProfit}`
        ),
      },
    ]);
    notify('success', 'Full history report downloaded.');
  };

  const locale = getLocaleCode(language);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#15803d] dark:text-emerald-300">
            {t.historySubheading}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.historyTitle}</h1>
        </div>
        {!isGuest && (
          <button
            onClick={exportFullHistory}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-xs font-semibold w-fit"
          >
            <Download className="w-4 h-4" />
            {t.downloadAllReports}
          </button>
        )}
      </div>

      {isGuest ? (
        <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 text-sm">
          {t.guestHistoryPrompt}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-emerald-950/5 dark:bg-emerald-100/10 w-fit">
            {[
              { id: 'crops', label: `${t.crops} (${cropHistory.length})` },
              { id: 'disease', label: `${t.disease} (${diseaseHistory.length})` },
              { id: 'fertilizer', label: `${t.fertilizer} (${fertilizerHistory.length})` },
              { id: 'profit', label: `${t.profitCalc} (${profitHistory.length})` },
              { id: 'chat', label: `${t.krishiBotTitle} (${chatMessages.length})` },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-white dark:bg-[#163d28] text-[#14532d] dark:text-white shadow-xs'
                    : 'text-emerald-950/70 dark:text-emerald-100/70'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
            {tab === 'crops' &&
              (cropHistory.length === 0 ? (
                <p className="text-sm opacity-70">{t.noCropHistory}</p>
              ) : (
                cropHistory.map((c) => (
                  <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-sm">{c.topCrop}</div>
                      <div className="opacity-70">
                        {translateSeason(c.season, language)} · {translateSoil(c.soilType, language)} · pH {c.soilPh} · {c.district}, {c.state}
                      </div>
                    </div>
                    <div className="tabular-nums font-bold text-[#15803d] dark:text-emerald-300">
                      {c.suitabilityScore}% {t.suitabilityLabel}
                    </div>
                  </div>
                ))
              ))}

            {tab === 'disease' &&
              (diseaseHistory.length === 0 ? (
                <p className="text-sm opacity-70">{t.noDiseaseHistory}</p>
              ) : (
                diseaseHistory.map((d) => (
                  <div key={d.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-sm">{d.diseaseName}</div>
                      <div className="opacity-70">
                        {d.cropType} · {d.status.toUpperCase()} · {d.careInstructions}
                      </div>
                    </div>
                    <div className="tabular-nums font-bold">{d.confidence}% {t.confidenceLabel}</div>
                  </div>
                ))
              ))}

            {tab === 'fertilizer' &&
              (fertilizerHistory.length === 0 ? (
                <p className="text-sm opacity-70">{t.noFertHistory}</p>
              ) : (
                fertilizerHistory.map((f) => (
                  <div key={f.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-sm">{f.crop} ({f.landArea} {t.acresLabel})</div>
                      <div className="opacity-70">
                        {translateGrowthStage(f.growthStage, language)} · {translateSoil(f.soilType, language)}
                      </div>
                    </div>
                    <div className="tabular-nums font-semibold">
                      {t.ureaLabel} {f.ureaKg}kg · {t.dapLabel} {f.dapKg}kg · {t.mopLabel} {f.mopKg}kg (₹{f.estimatedCostInr})
                    </div>
                  </div>
                ))
              ))}

            {tab === 'profit' &&
              (profitHistory.length === 0 ? (
                <p className="text-sm opacity-70">{t.noProfitHistory}</p>
              ) : (
                profitHistory.map((p) => (
                  <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-sm">{p.cropName}</div>
                      <div className="opacity-70">
                        {t.totalInvestment} ₹{p.totalInvestment.toLocaleString(locale)} · {t.estRevenue} ₹
                        {p.estimatedRevenue.toLocaleString(locale)}
                      </div>
                    </div>
                    <div className={`tabular-nums font-bold ${p.netProfit >= 0 ? 'text-[#16a34a]' : 'text-red-600'}`}>
                      ₹{p.netProfit.toLocaleString(locale)}
                    </div>
                  </div>
                ))
              ))}

            {tab === 'chat' &&
              (chatMessages.length === 0 ? (
                <p className="text-sm opacity-70">{t.noChatHistory}</p>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id} className="py-3 text-xs space-y-1">
                    <div className="font-bold uppercase text-[10px] opacity-60">{m.role}</div>
                    <p>{m.text}</p>
                  </div>
                ))
              ))}
          </div>
        </>
      )}
    </div>
  );
}
