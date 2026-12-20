import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Loader2,
  Search,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../contexts/AppContext';
import { updateUserProfile } from '../lib/firestoreService';
import { getLocaleCode, translateSprayStatus, translateWeatherCondition } from '../lib/i18n';

interface FullWeatherReport {
  locationName: string;
  latitude: number;
  longitude: number;
  source: string;
  fetchedAt: string;
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    condition: string;
  };
  today: {
    sunrise: string;
    sunset: string;
    rainProbabilityMax: number;
    tempMax: number;
    tempMin: number;
  };
  hourly: Array<{
    time: string;
    temp: number;
    rainProb: number;
    humidity: number;
    windSpeed: number;
  }>;
  daily: Array<{
    date: string;
    dayLabel: string;
    tempMax: number;
    tempMin: number;
    rainProbMax: number;
    precipSum: number;
    windMax: number;
    condition: string;
  }>;
  alerts: Array<{
    severity: 'warning' | 'caution' | 'info';
    title: string;
    message: string;
  }>;
  farmingAdvice: {
    irrigationWindow: string;
    sprayingCondition: 'Suitable' | 'Caution' | 'Not Recommended';
    sprayingReason: string;
    fieldSummary: string;
  };
}

export function WeatherModule() {
  const { userProfile, firebaseUser, weatherSnapshot, setWeatherSnapshot, language, notify, refreshUserData, t } = useApp();
  const [searchText, setSearchText] = useState(
    weatherSnapshot?.query ||
      weatherSnapshot?.locationName?.split(',')[0]?.trim() ||
      userProfile?.district ||
      userProfile?.state ||
      'Kolkata'
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [report, setReport] = useState<FullWeatherReport | null>(null);

  const loadWeather = async (params: { q?: string; lat?: number; lon?: number }, persist = true) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const url =
        params.lat !== undefined && params.lon !== undefined
          ? `/api/weather?lat=${params.lat}&lon=${params.lon}&lang=${language}`
          : `/api/weather?q=${encodeURIComponent(params.q || 'Kolkata')}&lang=${language}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Weather request failed.');
      setReport(data as FullWeatherReport);
      setWeatherSnapshot(
        {
          locationName: data.locationName,
          query: params.q?.trim(),
          latitude: data.latitude,
          longitude: data.longitude,
          temperature: data.current.temperature,
          feelsLike: data.current.feelsLike,
          humidity: data.current.humidity,
          windSpeed: data.current.windSpeed,
          condition: data.current.condition,
          rainProbabilityMax: data.today.rainProbabilityMax,
          fieldSummary: data.farmingAdvice.fieldSummary,
        },
        persist
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch weather.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      !weatherSnapshot?.query &&
      weatherSnapshot?.latitude !== undefined &&
      weatherSnapshot?.longitude !== undefined
    ) {
      loadWeather({ lat: weatherSnapshot.latitude, lon: weatherSnapshot.longitude }, false);
    } else {
      loadWeather({ q: searchText }, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    const nextLabel =
      weatherSnapshot?.query || weatherSnapshot?.locationName?.split(',')[0]?.trim();
    if (nextLabel) {
      setSearchText(nextLabel);
    }
  }, [weatherSnapshot?.query, weatherSnapshot?.locationName]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported in this browser. Search your district manually.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        loadWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }, true);
      },
      () => {
        setLoading(false);
        setErrorMsg('Location permission denied. Enter your city or district name manually.');
      }
    );
  };

  const toggleWeatherAlerts = async () => {
    if (!firebaseUser || !userProfile) {
      notify('info', 'Sign in to save weather alert preferences.');
      return;
    }
    const next = !userProfile.weatherAlertsEnabled;
    await updateUserProfile(firebaseUser.uid, { weatherAlertsEnabled: next });
    await refreshUserData(true);
    notify(
      'success',
      language === 'hi'
        ? next
          ? 'मौसम अलर्ट चालू किए गए।'
          : 'मौसम अलर्ट बंद किए गए।'
        : language === 'bn'
        ? next
          ? 'আবহাওয়া সতর্কতা চালু হয়েছে।'
          : 'আবহাওয়া সতর্কতা বন্ধ হয়েছে।'
        : next
        ? 'Weather alerts enabled.'
        : 'Weather alerts paused.'
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
            {t.weatherSubheading}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.weatherTitle}</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchText.trim()) loadWeather({ q: searchText.trim() }, true);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.searchCityPlaceholder}
              className="pl-9 pr-3 py-2 rounded-xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/15 dark:border-emerald-200/15 text-sm w-56"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold transition-colors"
          >
            {t.search}
          </button>
          <button
            type="button"
            onClick={handleUseGps}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold"
          >
            <Compass className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
            {t.gpsLabel}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      {loading && !report && (
        <div className="p-12 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 flex items-center justify-center gap-3 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#718F72]" />
          {t.fetchingWeather}
        </div>
      )}

      {report && (
        <>
          {/* Weather Alerts */}
          {report.alerts.length > 0 && (
            <div className="space-y-3">
              {report.alerts.map((al, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-2xl border flex items-start gap-3 text-sm ${
                    al.severity === 'warning'
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{al.title}</div>
                    <p className="text-xs mt-0.5">{al.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Current Metrics + Farming Advisory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
                    {report.source}
                  </div>
                  <h2 className="text-xl font-bold mt-0.5">{report.locationName}</h2>
                </div>
                <CloudSun className="w-8 h-8 text-[#718F72]" />
              </div>

              <div className="flex items-baseline gap-4">
                <div className="text-5xl font-bold tabular-nums">{report.current.temperature}°C</div>
                <div className="text-sm">
                  <div className="font-semibold text-[#567257] dark:text-emerald-300">
                    {translateWeatherCondition(report.current.condition, language)}
                  </div>
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65 tabular-nums">
                    {t.feelsLike} {report.current.feelsLike}°C · {t.highLabel} {report.today.tempMax}° / {t.lowLabel} {report.today.tempMin}°
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10 text-xs">
                <div>
                  <div className="flex items-center gap-1 text-emerald-950/60 dark:text-emerald-100/60">
                    <Droplets className="w-3.5 h-3.5" /> {t.humidity}
                  </div>
                  <div className="text-base font-bold tabular-nums mt-0.5">{report.current.humidity}%</div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-emerald-950/60 dark:text-emerald-100/60">
                    <Wind className="w-3.5 h-3.5" /> {t.wind}
                  </div>
                  <div className="text-base font-bold tabular-nums mt-0.5">{report.current.windSpeed} km/h</div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-emerald-950/60 dark:text-emerald-100/60">
                    <CloudRain className="w-3.5 h-3.5" /> {t.rainProb}
                  </div>
                  <div className="text-base font-bold tabular-nums mt-0.5">{report.today.rainProbabilityMax}%</div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-emerald-950/60 dark:text-emerald-100/60">
                    <Sunrise className="w-3.5 h-3.5" /> {t.sunLabel}
                  </div>
                  <div className="text-xs font-semibold tabular-nums mt-1 flex items-center gap-1">
                    {report.today.sunrise} <Sunset className="w-3 h-3 ml-1" /> {report.today.sunset}
                  </div>
                </div>
              </div>
            </div>

            {/* Farming Advisory Card */}
            <div className="lg:col-span-6 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{t.farmingWeatherAdvice}</h3>
                <button
                  onClick={toggleWeatherAlerts}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {t.alertsLabel}: {userProfile?.weatherAlertsEnabled === false ? t.offLabel : t.onLabel}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1">
                <div className="text-xs font-semibold text-[#567257] dark:text-emerald-300">
                  {t.bestIrrigationWindow}
                </div>
                <p className="text-sm">{report.farmingAdvice.irrigationWindow}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{t.sprayingConditions}</span>
                  <span
                    className={`text-xs font-bold ${
                      report.farmingAdvice.sprayingCondition === 'Suitable'
                        ? 'text-[#718F72]'
                        : report.farmingAdvice.sprayingCondition === 'Caution'
                        ? 'text-amber-600'
                        : 'text-red-600'
                    }`}
                  >
                    {translateSprayStatus(report.farmingAdvice.sprayingCondition, language)}
                  </span>
                </div>
                <p className="text-sm text-emerald-950/80 dark:text-emerald-100/80">
                  {report.farmingAdvice.sprayingReason}
                </p>
              </div>

              <p className="text-xs text-emerald-950/70 dark:text-emerald-100/70">
                {report.farmingAdvice.fieldSummary}
              </p>
            </div>
          </div>

          {/* Hourly Forecast Chart */}
          <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{t.hourlyChartTitle}</h3>
              <span className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
                {t.updatedLabel} {new Date(report.fetchedAt).toLocaleTimeString(getLocaleCode(language))}
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={report.hourly}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    name={t.tempUnitChart}
                    stroke="#718F72"
                    fill="#718F72"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="rainProb"
                    name={t.rainProbChart}
                    stroke="#0284c7"
                    fill="#0284c7"
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7-Day Forecast Table */}
          <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <h3 className="text-lg font-bold">{t.sevenDayForecastTitle}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-emerald-900/10 dark:border-emerald-200/10 text-xs text-emerald-950/60 dark:text-emerald-100/60">
                    <th className="py-2.5 pr-4">{t.dayLabel}</th>
                    <th className="py-2.5 pr-4">{t.conditionLabel}</th>
                    <th className="py-2.5 pr-4 text-right">{t.highLowLabel}</th>
                    <th className="py-2.5 pr-4 text-right">{t.rainProb}</th>
                    <th className="py-2.5 pr-4 text-right">{t.rainMmLabel}</th>
                    <th className="py-2.5 text-right">{t.maxWindLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                  {report.daily.map((d) => (
                    <tr key={d.date}>
                      <td className="py-3 pr-4 font-semibold">
                        {new Date(`${d.date}T00:00:00`).toLocaleDateString(getLocaleCode(language), {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </td>
                      <td className="py-3 pr-4 text-xs">{translateWeatherCondition(d.condition, language)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">
                        {d.tempMax}° / {d.tempMin}°C
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">{d.rainProbMax}%</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{d.precipSum} mm</td>
                      <td className="py-3 text-right tabular-nums">{d.windMax} km/h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
