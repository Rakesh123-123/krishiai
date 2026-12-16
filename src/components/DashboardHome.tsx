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
import { DAILY_FARMING_TIPS } from '../lib/indianAgroData';

export function DashboardHome() {
  const {
    userProfile,
    firebaseUser,
    isGuest,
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
    notify,
    t,
  } = useApp();

  const [editingPlace, setEditingPlace] = useState(false);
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
      setPlaceInput('');
      notify('success', `Weather location updated to ${target}.`);
    } else {
      notify('error', `Could not find weather for "${target}". Try a city or district name.`);
    }
  };

  const handleDashboardGps = () => {
    if (!navigator.geolocation) {
      notify('error', 'Geolocation is not supported in this browser.');
      return;
    }
    setUpdatingPlace(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const ok = await refreshWeatherByCoords(pos.coords.latitude, pos.coords.longitude, true);
        setUpdatingPlace(false);
        if (ok) {
          setEditingPlace(false);
          notify('success', 'Updated weather to your current GPS location.');
        } else {
          notify('error', 'Could not load weather for your GPS coordinates.');
        }
      },
      () => {
        setUpdatingPlace(false);
        notify('error', 'Location permission denied. Enter your city or district manually.');
      }
    );
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.goodMorning : hour < 17 ? t.goodAfternoon : t.goodEvening;
  const farmerName = isGuest
    ? 'Guest Farmer'
    : userProfile?.fullName || firebaseUser?.displayName || 'Farmer';

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const dayIndex = new Date().getDate() % DAILY_FARMING_TIPS.length;
  const tipOfDay =
    knowledgeArticles.find((a) => a.category === 'tip')?.summary || DAILY_FARMING_TIPS[dayIndex];

  const primaryModules: Array<{
    page: NavPage;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      page: 'crops',
      title: 'AI Crop Recommendation',
      subtitle: 'ML soil & climate suitability',
      icon: Sprout,
    },
    {
      page: 'disease',
      title: 'Leaf Disease Detection',
      subtitle: 'Camera & gallery pathology scan',
      icon: Microscope,
    },
    {
      page: 'weather',
      title: 'Smart Weather Forecast',
      subtitle: '7-day forecast & spray window',
      icon: CloudSun,
    },
    {
      page: 'fertilizer',
      title: 'Smart Fertilizer Guide',
      subtitle: 'NPK dosage & bag calculator',
      icon: FlaskConical,
    },
    {
      page: 'market',
      title: 'Agricultural Market',
      subtitle: 'Mandi prices & MSP benchmarks',
      icon: Store,
    },
  ];

  const unreadNotifs = notifications.filter((n) => !n.isRead);

  return (
    <div className="space-y-8">
      {/* Top Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-emerald-900/12 dark:border-emerald-200/15 bg-[#14532d] text-white min-h-[240px] flex flex-col justify-between p-6 sm:p-8">
          <img
            src="/src/assets/images/dashboard_farm_banner_1797402399999.jpg"
            alt="Irrigated Indian farmland rows"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071a10]/90 via-[#0d2818]/75 to-[#0d2818]/45" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
            <span>{todayFormatted}</span>
            <span>
              {weatherSnapshot?.locationName ||
                (userProfile?.district
                  ? `${userProfile.district}, ${userProfile.state}`
                  : userProfile?.state || 'India')}
            </span>
          </div>

          <div className="relative z-10 my-4">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
              {greeting}, {farmerName}
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/85 mt-2 max-w-2xl">
              {weatherSnapshot?.fieldSummary ||
                'Check local weather conditions, run soil crop diagnostics, or ask KrishiBot for crop guidance.'}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActivePage('crops')}
              className="px-4 py-2.5 rounded-xl bg-white text-[#0d2818] hover:bg-emerald-50 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t.analyzeCrop}
            </button>
            <button
              onClick={() => setIsKrishiBotOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t.askKrishiBot}
            </button>
          </div>
        </div>

        {/* Live Weather Snapshot Card */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-950/65 dark:text-emerald-100/65">
              Live Local Weather
            </span>
            <button
              onClick={() => setActivePage('weather')}
              className="text-xs font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
            >
              7-Day Forecast &rarr;
            </button>
          </div>

          {weatherSnapshot ? (
            <div className="my-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div className="text-4xl font-bold tabular-nums">{weatherSnapshot.temperature}°C</div>
                <div className="text-sm font-medium text-[#15803d] dark:text-emerald-300">
                  {weatherSnapshot.condition}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-emerald-950/70 dark:text-emerald-100/70">
                <span className="truncate flex items-center gap-1 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
                  <span className="truncate">{weatherSnapshot.locationName}</span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaceInput(weatherSnapshot.locationName.split(',')[0] || '');
                      setEditingPlace((v) => !v);
                    }}
                    className="text-[11px] font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
                  >
                    {editingPlace ? 'Cancel' : 'Change'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDashboardGps}
                    disabled={updatingPlace}
                    title="Use current GPS location"
                    className="p-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-[#163d28] text-[#15803d] dark:text-emerald-300"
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
                    placeholder="City or district (e.g. Nashik)"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={updatingPlace}
                    className="px-3 py-1.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white text-xs font-semibold shrink-0"
                  >
                    {updatingPlace ? '...' : 'Set'}
                  </button>
                </form>
              )}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-emerald-900/10 dark:border-emerald-200/10 text-xs">
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">Humidity</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.humidity}%</div>
                </div>
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">Wind</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.windSpeed} km/h</div>
                </div>
                <div>
                  <div className="text-emerald-950/55 dark:text-emerald-100/55">Rain Prob</div>
                  <div className="font-semibold tabular-nums">{weatherSnapshot.rainProbabilityMax}%</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="my-6 text-sm text-emerald-950/65 dark:text-emerald-100/65">
              Loading live Open-Meteo weather...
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
            5 Core AI &amp; Live Tools
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {primaryModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.page}
                onClick={() => setActivePage(mod.page)}
                className="group text-left p-5 rounded-2xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 hover:border-[#16a34a] dark:hover:border-emerald-400 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#163d28] text-[#14532d] dark:text-emerald-300 flex items-center justify-center">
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
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t.recentActivity}</h2>
            <button
              onClick={() => setActivePage('history')}
              className="text-xs font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
            >
              View All History &rarr;
            </button>
          </div>

          {isGuest ? (
            <div className="p-5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 text-sm text-emerald-950/75 dark:text-emerald-100/75">
              Sign in with your farmer account to automatically save crop recommendations, leaf disease scans, and fertilizer plans across devices.
            </div>
          ) : cropHistory.length === 0 && diseaseHistory.length === 0 && fertilizerHistory.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 text-sm text-emerald-950/75 dark:text-emerald-100/75">
              No saved activity yet. Run your first Crop Recommendation or Leaf Disease Scan to see results here.
            </div>
          ) : (
            <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
              {cropHistory.slice(0, 2).map((rec) => (
                <div key={rec.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">Crop Recommendation: {rec.topCrop}</div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                      {rec.season} · {rec.soilType} · Suitability {rec.suitabilityScore}%
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('crops')}
                    className="text-xs font-medium text-[#15803d] dark:text-emerald-300 whitespace-nowrap"
                  >
                    Open
                  </button>
                </div>
              ))}
              {diseaseHistory.slice(0, 2).map((scan) => (
                <div key={scan.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">
                      Leaf Scan: {scan.diseaseName} ({scan.status})
                    </div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                      {scan.cropType || 'Crop sample'} · Confidence {scan.confidence}%
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('disease')}
                    className="text-xs font-medium text-[#15803d] dark:text-emerald-300 whitespace-nowrap"
                  >
                    Review
                  </button>
                </div>
              ))}
              {fertilizerHistory.slice(0, 1).map((plan) => (
                <div key={plan.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">Fertilizer Plan: {plan.crop}</div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65 tabular-nums">
                      Urea {plan.ureaKg} kg · DAP {plan.dapKg} kg · MOP {plan.mopKg} kg
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('fertilizer')}
                    className="text-xs font-medium text-[#15803d] dark:text-emerald-300 whitespace-nowrap"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Secondary Farm Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => setActivePage('my-farm')}
              className="p-3.5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#16a34a] text-left transition-colors"
            >
              <Tractor className="w-4 h-4 text-[#15803d] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.myFarm}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60 tabular-nums">
                {farms.length} {farms.length === 1 ? 'plot' : 'plots'}
              </div>
            </button>

            <button
              onClick={() => setActivePage('profit')}
              className="p-3.5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#16a34a] text-left transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#15803d] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.profitCalc}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">ROI &amp; Expenses</div>
            </button>

            <button
              onClick={() => setActivePage('schemes')}
              className="p-3.5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10 hover:border-[#16a34a] text-left transition-colors"
            >
              <Landmark className="w-4 h-4 text-[#15803d] dark:text-emerald-300 mb-1.5" />
              <div className="text-sm font-semibold">{t.schemes}</div>
              <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">PM-KISAN &amp; PMFBY</div>
            </button>
          </div>
        </div>

        {/* Notifications & Published Advisories */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#15803d] dark:text-emerald-300" />
              {t.notifications}
              {unreadNotifs.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#15803d] dark:text-emerald-300">
                  ({unreadNotifs.length} unread)
                </span>
              )}
            </h2>
            <button
              onClick={() => setActivePage('notifications')}
              className="text-xs font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
            >
              Manage &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/10 dark:border-emerald-200/10"
              >
                <div className="flex items-center justify-between text-xs text-emerald-950/60 dark:text-emerald-100/60 mb-1">
                  <span className="capitalize">{n.category}</span>
                  <span>{n.dueDate || 'Reminder'}</span>
                </div>
                <div className="text-sm font-semibold">{n.title}</div>
                <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-0.5">{n.message}</p>
              </div>
            ))}

            {knowledgeArticles.slice(0, 2).map((art) => (
              <div
                key={art.id}
                className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-[#163d28] border border-emerald-900/10 dark:border-emerald-200/10"
              >
                <div className="text-xs text-[#15803d] dark:text-emerald-300 mb-1">
                  Advisory · {art.cropTag || 'General'}
                </div>
                <div className="text-sm font-semibold">{art.title}</div>
                <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-0.5">{art.summary}</p>
              </div>
            ))}

            {notifications.length === 0 && knowledgeArticles.length === 0 && (
              <div className="p-4 rounded-2xl bg-[#f7faf7] dark:bg-[#071a10] text-xs text-emerald-950/65 dark:text-emerald-100/65">
                No active alerts. Visit Notifications to set irrigation, fertilizer, or harvest reminders.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
