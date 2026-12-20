import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calculator,
  CloudSun,
  Compass,
  FlaskConical,
  Landmark,
  Lightbulb,
  Loader2,
  MapPin,
  Microscope,
  Sprout,
  Store,
  Tractor,
} from 'lucide-react';
import { useApp, type NavPage } from '../contexts/AppContext';
import {
  getDailyFarmingTip,
  getLocaleCode,
  translateSeason,
  translateSoil,
  translateWeatherCondition,
} from '../lib/i18n';
import { DAILY_FARMING_TIPS } from '../lib/indianAgroData';

export function DashboardHome() {
  const {
    userProfile,
    firebaseUser,
    isGuest,
    guestName,
    weatherSnapshot,
    refreshWeatherForLocation,
    refreshWeatherByCoords,
    farms,
    cropHistory,
    diseaseHistory,
    fertilizerHistory,
    notifications,
    knowledgeArticles,
    setActivePage,
    setIsKrishiBotOpen,
    language,
    notify,
    t,
  } = useApp();

  const [editingPlace, setEditingPlace] = useState(false);
  const [editingHeroPlace, setEditingHeroPlace] = useState(false);
  const [placeInput, setPlaceInput] = useState('');
  const [updatingPlace, setUpdatingPlace] = useState(false);

  const handlePlaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = placeInput.trim();
    if (!target) return;
    setUpdatingPlace(true);
    const ok = await refreshWeatherForLocation(target, true);
    setUpdatingPlace(false);
    if (ok) {
      setEditingPlace(false);
      setEditingHeroPlace(false);
      setPlaceInput('');
      notify(
        'success',
        language === 'hi'
          ? `मौसम स्थान ${target} पर अपडेट किया गया।`
          : language === 'bn'
          ? `আবহাওয়ার স্থান ${target}-এ আপডেট করা হয়েছে।`
          : `Weather location updated to ${target}.`
      );
    } else {
      notify(
        'error',
        language === 'hi'
          ? `"${target}" का मौसम नहीं मिला। कोई शहर या जिला लिखें।`
          : language === 'bn'
          ? `"${target}"-এর আবহাওয়া পাওয়া যায়নি। শহর বা জেলার নাম দিন।`
          : `Could not find weather for "${target}". Try a city or district name.`
      );
    }
  };

  const handleDashboardGps = () => {
    if (!navigator.geolocation) {
      notify(
        'error',
        language === 'hi'
          ? 'इस ब्राउज़र में GPS लोकेशन उपलब्ध नहीं है।'
          : language === 'bn'
          ? 'এই ব্রাউজারে GPS লোকেশন সমর্থিত নয়।'
          : 'Geolocation is not supported in this browser.'
      );
      return;
    }
    setUpdatingPlace(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const ok = await refreshWeatherByCoords(pos.coords.latitude, pos.coords.longitude, true);
        setUpdatingPlace(false);
        if (ok) {
          setEditingPlace(false);
          setEditingHeroPlace(false);
          notify(
            'success',
            language === 'hi'
              ? 'आपकी मौजूदा GPS लोकेशन का मौसम लोड हो गया।'
              : language === 'bn'
              ? 'আপনার বর্তমান GPS অবস্থানের আবহাওয়া আপডেট হয়েছে।'
              : 'Updated weather to your current GPS location.'
          );
        } else {
          notify(
            'error',
            language === 'hi'
              ? 'GPS लोकेशन के लिए मौसम लोड नहीं हो सका।'
              : language === 'bn'
              ? 'GPS স্থানের আবহাওয়া লোড করা যায়নি।'
              : 'Could not load weather for your GPS coordinates.'
          );
        }
      },
      () => {
        setUpdatingPlace(false);
        notify(
          'error',
          language === 'hi'
            ? 'लोकेशन अनुमति नहीं मिली। अपना शहर या जिला लिखें।'
            : language === 'bn'
            ? 'লোকেশন অনুমতি পাওয়া যায়নি। শহর বা জেলা লিখুন।'
            : 'Location permission denied. Enter your city or district manually.'
        );
      }
    );
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.goodMorning : hour < 17 ? t.goodAfternoon : t.goodEvening;
  const farmerName = isGuest
    ? guestName || t.guestFarmer
    : userProfile?.fullName || firebaseUser?.displayName || t.farmer;

  const todayFormatted = new Date().toLocaleDateString(getLocaleCode(language), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const dayIndex = new Date().getDate() % DAILY_FARMING_TIPS.length;
  const englishTip =
    knowledgeArticles.find((a) => a.category === 'tip')?.summary || DAILY_FARMING_TIPS[dayIndex];
  const tipOfDay = getDailyFarmingTip(dayIndex, language, englishTip);

  const primaryModules: Array<{
    page: NavPage;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      page: 'crops',
      title: t.modCropTitle,
      subtitle: t.modCropSub,
      icon: Sprout,
    },
    {
      page: 'disease',
      title: t.modDiseaseTitle,
      subtitle: t.modDiseaseSub,
      icon: Microscope,
    },
    {
      page: 'weather',
      title: t.modWeatherTitle,
      subtitle: t.modWeatherSub,
      icon: CloudSun,
    },
    {
      page: 'fertilizer',
      title: t.modFertTitle,
      subtitle: t.modFertSub,
      icon: FlaskConical,
    },
    {
      page: 'market',
      title: t.modMarketTitle,
      subtitle: t.modMarketSub,
      icon: Store,
    },
  ];

  const unreadNotifs = notifications.filter((n) => !n.isRead);

  let savedPlaceQuery = '';
  try {
    const raw = localStorage.getItem('krishiai_weather_place');
    if (raw) savedPlaceQuery = JSON.parse(raw)?.query || '';
  } catch {
    savedPlaceQuery = '';
  }

  const displayPlace =
    weatherSnapshot?.locationName ||
    savedPlaceQuery ||
    (userProfile?.district
      ? `${userProfile.district}, ${userProfile.state}`
      : userProfile?.state || 'India');

  return (
    <div className="space-y-8">
      {/* Top Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-emerald-900/12 dark:border-emerald-200/15 bg-[#718F72] text-white min-h-[240px] flex flex-col justify-between p-6 sm:p-8">
          <img
            src="/src/assets/images/dashboard_farm_banner_1797402399999.jpg"
            alt="Irrigated Indian farmland rows"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A241C]/90 via-[#26362A]/75 to-[#26362A]/45" />

          <div className="relative z-10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
              <span>{todayFormatted}</span>
              <button
                type="button"
                onClick={() => {
                  setPlaceInput(
                    weatherSnapshot?.query ||
                      weatherSnapshot?.locationName?.split(',')[0]?.trim() ||
                      ''
                  );
                  setEditingHeroPlace((v) => !v);
                }}
                title={t.changeLabel}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{displayPlace}</span>
                <span className="text-[10px] underline opacity-85 ml-0.5">
                  {editingHeroPlace ? t.cancel : t.changeLabel}
                </span>
              </button>
            </div>
            {editingHeroPlace && (
              <form
                onSubmit={handlePlaceSubmit}
                className="flex flex-wrap items-center justify-end gap-1.5"
              >
                <input
                  type="text"
                  value={placeInput}
                  onChange={(e) => setPlaceInput(e.target.value)}
                  placeholder={t.cityDistrictPlaceholder}
                  className="w-48 sm:w-56 px-2.5 py-1.5 rounded-xl bg-white/95 text-[#26362A] placeholder:text-emerald-950/50 text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={updatingPlace}
                  className="px-3 py-1.5 rounded-xl bg-[#718F72] hover:bg-[#567257] text-white text-xs font-semibold shrink-0"
                >
                  {updatingPlace ? '...' : t.setLabel}
                </button>
                <button
                  type="button"
                  onClick={handleDashboardGps}
                  disabled={updatingPlace}
                  title={t.useGpsTitle}
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

          <div className="relative z-10 my-4">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
              {greeting}, {farmerName}
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/85 mt-2 max-w-2xl">
              {weatherSnapshot?.fieldSummary || t.defaultFieldSummary}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActivePage('crops')}
              className="px-4 py-2.5 rounded-xl bg-[#FAFCF8] text-[#26362A] hover:bg-emerald-50 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t.analyzeCrop}
            </button>
            <button
              onClick={() => setIsKrishiBotOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#567257] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t.askKrishiBot}
            </button>
          </div>
        </div>

        {/* Live Weather Snapshot Card */}
        <div className="lg:col-span-4 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-950/65 dark:text-emerald-100/65">
              {t.liveLocalWeather}
            </span>
            <button
              onClick={() => setActivePage('weather')}
              className="text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
            >
              {t.sevenDayForecastLink} &rarr;
            </button>
          </div>

          {weatherSnapshot ? (
            <div className="my-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div className="text-4xl font-bold tabular-nums">{weatherSnapshot.temperature}°C</div>
                <div className="text-sm font-medium text-[#567257] dark:text-emerald-300">
                  {translateWeatherCondition(weatherSnapshot.condition, language)}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-emerald-950/70 dark:text-emerald-100/70">
                <span className="truncate flex items-center gap-1 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#718F72] shrink-0" />
                  <span className="truncate">{weatherSnapshot.locationName}</span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaceInput(weatherSnapshot.locationName.split(',')[0] || '');
                      setEditingPlace((v) => !v);
                    }}
                    className="text-[11px] font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
                  >
                    {editingPlace ? t.cancel : t.changeLabel}
                  </button>
                  <button
                    type="button"
                    onClick={handleDashboardGps}
                    disabled={updatingPlace}
                    title={t.useGpsTitle}
                    className="p-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-[#2D3F31] text-[#567257] dark:text-emerald-300"
                  >
                    {updatingPlace ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Compass className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              {editingPlace && (
                <form onSubmit={handlePlaceSubmit} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={placeInput}
                    onChange={(e) => setPlaceInput(e.target.value)}
                    placeholder={t.cityDistrictPlaceholder}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={updatingPlace}
                    className="px-3 py-1.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold shrink-0"
                  >
                    {updatingPlace ? '...' : t.setLabel}
                  </button>
                </form>
              )}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-emerald-900/10 dark:border-emerald-200/10 text-xs">
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">{t.humidity}</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.humidity}%</div>
                </div>
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">{t.wind}</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.windSpeed} km/h</div>
                </div>
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">{t.rainProb}</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.rainProbabilityMax}%</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="my-6 text-sm text-emerald-950/65 dark:text-emerald-100/65">
              {t.loadingWeather}
            </div>
          )}

          <div className="pt-3 border-t border-emerald-900/10 dark:border-emerald-200/10 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-emerald-950/80 dark:text-emerald-100/80">
              <strong className="font-semibold">{t.farmingTip}:</strong> {tipOfDay}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access to Five Primary Modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{t.quickModules}</h2>
          <span className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
            {t.coreToolsBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {primaryModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.page}
                onClick={() => setActivePage(mod.page)}
                className="group text-left p-5 rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 hover:border-[#718F72] dark:hover:border-emerald-400 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#2D3F31] text-[#718F72] dark:text-emerald-300 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm flex items-center justify-between gap-2">
                    <span>{mod.title}</span>
                    <ArrowRight className="w-4 h-4 opacity-50 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                  <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65 mt-1">
                    {mod.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Farm Tools + Recent Activity + Notifications */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent AI Recommendations & Activity */}
        <div className="lg:col-span-7 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t.recentActivity}</h2>
            <button
              onClick={() => setActivePage('history')}
              className="text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
            >
              {t.viewAllHistory} &rarr;
            </button>
          </div>

          {isGuest ? (
            <div className="p-5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10 text-sm text-emerald-950/75 dark:text-emerald-100/75">
              {t.guestActivityPrompt}
            </div>
          ) : cropHistory.length === 0 && diseaseHistory.length === 0 && fertilizerHistory.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10 text-sm text-emerald-950/75 dark:text-emerald-100/75">
              {t.noActivityPrompt}
            </div>
          ) : (
            <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
              {cropHistory.slice(0, 2).map((rec) => (
                <div key={rec.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">{t.cropRecPrefix}: {rec.topCrop}</div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                      {translateSeason(rec.season, language)} · {translateSoil(rec.soilType, language)} · {t.suitabilityLabel} {rec.suitabilityScore}%
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('crops')}
                    className="text-xs font-medium text-[#567257] dark:text-emerald-300 whitespace-nowrap"
                  >
                    {t.open}
                  </button>
                </div>
              ))}
              {diseaseHistory.slice(0, 2).map((scan) => (
                <div key={scan.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">
                      {t.leafScanPrefix}: {scan.diseaseName} ({scan.status})
                    </div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                      {scan.cropType || t.cropLabel} · {t.confidenceLabel} {scan.confidence}%
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('disease')}
                    className="text-xs font-medium text-[#567257] dark:text-emerald-300 whitespace-nowrap"
                  >
                    {t.review}
                  </button>
                </div>
              ))}
              {fertilizerHistory.slice(0, 1).map((plan) => (
                <div key={plan.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">{t.fertPlanPrefix}: {plan.crop}</div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65 tabular-nums">
                      Urea {plan.ureaKg} kg · DAP {plan.dapKg} kg · MOP {plan.mopKg} kg
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('fertilizer')}
                    className="text-xs font-medium text-[#567257] dark:text-emerald-300 whitespace-nowrap"
                  >
                    {t.view}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Secondary Farm Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => setActivePage('my-farm')}
              className="p-3.5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#718F72] text-left transition-colors"
            >
              <Tractor className="w-4 h-4 text-[#567257] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.myFarm}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60 tabular-nums">
                {farms.length} {farms.length === 1 ? t.plotSingular : t.plotPlural}
              </div>
            </button>

            <button
              onClick={() => setActivePage('profit')}
              className="p-3.5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#718F72] text-left transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#567257] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.profitCalc}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">{t.roiAndExpenses}</div>
            </button>

            <button
              onClick={() => setActivePage('schemes')}
              className="p-3.5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#718F72] text-left transition-colors"
            >
              <Landmark className="w-4 h-4 text-[#567257] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.schemes}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">{t.pmKisanPmfby}</div>
            </button>
          </div>
        </div>

        {/* Notifications & Published Advisories */}
        <div className="lg:col-span-5 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
              {t.notifications}
              {unreadNotifs.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#567257] dark:text-emerald-300">
                  ({unreadNotifs.length} {t.unreadLabel})
                </span>
              )}
            </h2>
            <button
              onClick={() => setActivePage('notifications')}
              className="text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
            >
              {t.manage} &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/10 dark:border-emerald-200/10"
              >
                <div className="flex items-center justify-between text-xs text-emerald-950/60 dark:text-emerald-100/60 mb-1">
                  <span className="capitalize">{n.category}</span>
                  <span>{n.dueDate || t.reminderLabel}</span>
                </div>
                <div className="text-sm font-semibold">{n.title}</div>
                <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-0.5">{n.message}</p>
              </div>
            ))}

            {knowledgeArticles.slice(0, 2).map((art) => (
              <div
                key={art.id}
                className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-[#2D3F31] border border-emerald-900/10 dark:border-emerald-200/10"
              >
                <div className="text-xs text-[#567257] dark:text-emerald-300 mb-1">
                  {t.advisoryLabel} · {art.cropTag || 'General'}
                </div>
                <div className="text-sm font-semibold">{art.title}</div>
                <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-0.5">{art.summary}</p>
              </div>
            ))}

            {notifications.length === 0 && knowledgeArticles.length === 0 && (
              <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] text-xs text-emerald-950/65 dark:text-emerald-100/65">
                {t.noActiveAlerts}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
