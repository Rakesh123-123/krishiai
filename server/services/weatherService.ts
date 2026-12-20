export interface WeatherReport {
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
    weatherCode: number;
    condition: string;
    isDay: boolean;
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

type SupportedLang = 'en' | 'hi' | 'bn';

interface GeoCacheEntry {
  lat: number;
  lon: number;
  locationName: string;
  expiresAt: number;
}

interface RawWeatherCacheEntry {
  expiresAt: number;
  lat: number;
  lon: number;
  locationName: string;
  fetchedAt: string;
  data: {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      is_day: number;
      precipitation: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    hourly: {
      time: string[];
      temperature_2m: number[];
      relative_humidity_2m: number[];
      precipitation_probability: number[];
      wind_speed_10m: number[];
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      sunrise: string[];
      sunset: string[];
      precipitation_sum: number[];
      precipitation_probability_max: number[];
      wind_speed_10m_max: number[];
    };
  };
}

const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const geoCache = new Map<string, GeoCacheEntry>();
const weatherCache = new Map<string, RawWeatherCacheEntry>();

function trimCache<T>(map: Map<string, T>, max = 120) {
  if (map.size <= max) return;
  const firstKey = map.keys().next().value;
  if (firstKey !== undefined) map.delete(firstKey);
}

function normalizeLang(lang?: string): SupportedLang {
  return lang === 'hi' || lang === 'bn' ? lang : 'en';
}

function describeWmoCode(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Fog / Mist';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow / Hail';
  if (code <= 82) return 'Rain Showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Variable Skies';
}

function localizedCondition(code: number, lang: SupportedLang): string {
  if (lang === 'hi') {
    if (code === 0) return 'साफ आसमान';
    if (code <= 3) return 'आंशिक बादल';
    if (code <= 48) return 'कोहरा / धुंध';
    if (code <= 57) return 'बूंदाबांदी';
    if (code <= 67) return 'बारिश';
    if (code <= 77) return 'बर्फ / ओलावृष्टि';
    if (code <= 82) return 'तेज बौछारें';
    if (code <= 99) return 'आंधी-तूफान';
    return 'बदलता मौसम';
  }
  if (lang === 'bn') {
    if (code === 0) return 'পরিষ্কার আকাশ';
    if (code <= 3) return 'আংশিক মেঘলা';
    if (code <= 48) return 'কুয়াশা';
    if (code <= 57) return 'গুঁড়ি গুঁড়ি বৃষ্টি';
    if (code <= 67) return 'বৃষ্টি';
    if (code <= 77) return 'তুষার / শিলাবৃষ্টি';
    if (code <= 82) return 'বজ্রসহ বৃষ্টি';
    if (code <= 99) return 'বজ্রঝড়';
    return 'পরিবর্তনশীল আকাশ';
  }
  return describeWmoCode(code);
}

function buildWeatherReport(entry: RawWeatherCacheEntry, lang: SupportedLang): WeatherReport {
  const { data, lat, lon, locationName, fetchedAt } = entry;
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
  const pick = (en: string, hi: string, bn: string) =>
    lang === 'hi' ? hi : lang === 'bn' ? bn : en;

  const hourly = data.hourly.time.slice(0, 24).map((t, idx) => ({
    time: t.slice(11, 16),
    temp: Math.round(data.hourly.temperature_2m[idx] ?? 0),
    rainProb: data.hourly.precipitation_probability[idx] ?? 0,
    humidity: data.hourly.relative_humidity_2m[idx] ?? 0,
    windSpeed: Math.round(data.hourly.wind_speed_10m[idx] ?? 0),
  }));

  const daily = data.daily.time.map((date, idx) => {
    const d = new Date(`${date}T00:00:00`);
    const dayLabel =
      idx === 0
        ? pick('Today', 'आज', 'আজ')
        : d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
    return {
      date,
      dayLabel,
      tempMax: Math.round(data.daily.temperature_2m_max[idx] ?? 0),
      tempMin: Math.round(data.daily.temperature_2m_min[idx] ?? 0),
      rainProbMax: data.daily.precipitation_probability_max[idx] ?? 0,
      precipSum: Math.round((data.daily.precipitation_sum[idx] ?? 0) * 10) / 10,
      windMax: Math.round(data.daily.wind_speed_10m_max[idx] ?? 0),
      condition: describeWmoCode(data.daily.weather_code[idx] ?? 0),
    };
  });

  const curTemp = Math.round(data.current.temperature_2m);
  const curHumidity = Math.round(data.current.relative_humidity_2m);
  const curWind = Math.round(data.current.wind_speed_10m);
  const rainProbToday = data.daily.precipitation_probability_max[0] ?? 0;
  const maxTempToday = Math.round(data.daily.temperature_2m_max[0] ?? curTemp);
  const minTempToday = Math.round(data.daily.temperature_2m_min[0] ?? curTemp);

  const alerts: WeatherReport['alerts'] = [];
  if (data.current.weather_code >= 95 || data.daily.weather_code[0] >= 95) {
    alerts.push({
      severity: 'warning',
      title: pick('Thunderstorm Alert', 'आंधी-तूफान चेतावनी', 'বজ্রঝড়ের সতর্কতা'),
      message: pick(
        'Thunderstorm activity forecast. Avoid open-field work and postpone foliar spraying.',
        'आंधी-तूफान की संभावना है। खुले खेत में काम से बचें और छिड़काव टाल दें।',
        'বজ্রঝড়ের সম্ভাবনা রয়েছে। খোলা মাঠে কাজ এড়িয়ে চলুন এবং স্প্রে করা স্থগিত রাখুন।'
      ),
    });
  }
  if (rainProbToday >= 70 || (data.daily.precipitation_sum[0] ?? 0) >= 20) {
    alerts.push({
      severity: 'warning',
      title: pick('Heavy Rain Advisory', 'भारी बारिश सलाह', 'ভারী বৃষ্টির পরামর্শ'),
      message: pick(
        `High rainfall likelihood (${rainProbToday}%). Clear field drainage channels and delay irrigation.`,
        `भारी बारिश की संभावना (${rainProbToday}%)। खेत की जल निकासी नालियाँ साफ रखें और सिंचाई रोकें।`,
        `ভারী বৃষ্টির সম্ভাবনা (${rainProbToday}%)। জমির নিকাশি নালা পরিষ্কার রাখুন এবং সেচ বন্ধ রাখুন।`
      ),
    });
  }
  if (maxTempToday >= 40) {
    alerts.push({
      severity: 'warning',
      title: pick('Extreme Heat Alert', 'अत्यधिक गर्मी चेतावनी', 'তীব্র গরমের সতর্কতা'),
      message: pick(
        `Peak temperature reaching ${maxTempToday}°C. Apply light evening irrigation and mulching to prevent heat stress.`,
        `अधिकतम तापमान ${maxTempToday}°C तक पहुँच सकता है। शाम को हल्की सिंचाई और मल्चिंग करें।`,
        `সর্বোচ্চ তাপমাত্রা ${maxTempToday}°C হতে পারে। বিকেলে হালকা সেচ ও মালচিং ব্যবহার করুন।`
      ),
    });
  } else if (minTempToday <= 5) {
    alerts.push({
      severity: 'caution',
      title: pick('Cold / Frost Caution', 'ठंड / पाला सावधानी', 'শীত / কুয়াশা সতর্কতা'),
      message: pick(
        `Night temperature dropping near ${minTempToday}°C. Light evening irrigation helps protect tender Rabi seedlings.`,
        `रात का तापमान ${minTempToday}°C तक गिर सकता है। हल्की शाम की सिंचाई से रबी पौध सुरक्षित रहती है।`,
        `রাতের তাপমাত্রা ${minTempToday}°C-এর কাছে নামতে পারে। হালকা সন্ধ্যার সেচে চারা রক্ষা পাবে।`
      ),
    });
  }
  if (curWind >= 25) {
    alerts.push({
      severity: 'caution',
      title: pick('High Wind Speed', 'तेज हवा चेतावनी', 'প্রবল বাতাসের সতর্কতা'),
      message: pick(
        `Winds around ${curWind} km/h. Avoid pesticide/fertilizer spraying due to drift risk.`,
        `हवा की गति लगभग ${curWind} किमी/घंटा है। दवा या खाद का छिड़काव न करें।`,
        `বাতাসের গতি প্রায় ${curWind} কিমি/ঘণ্টা। স্প্রে করলে ওষুধ উড়ে যেতে পারে, তাই বিরত থাকুন।`
      ),
    });
  }

  let sprayingCondition: 'Suitable' | 'Caution' | 'Not Recommended' = 'Suitable';
  let sprayingReason = pick(
    `Calm winds (${curWind} km/h) and low rain chance (${rainProbToday}%) allow accurate spraying.`,
    `शांत हवा (${curWind} किमी/घंटा) और बारिश की कम संभावना (${rainProbToday}%) छिड़काव के लिए उपयुक्त है।`,
    `শান্ত বাতাস (${curWind} কিমি/ঘণ্টা) ও বৃষ্টির কম সম্ভাবনা (${rainProbToday}%) স্প্রে করার জন্য উপযুক্ত।`
  );
  if (rainProbToday >= 60 || curWind >= 20 || data.current.precipitation > 0.2) {
    sprayingCondition = 'Not Recommended';
    sprayingReason = pick(
      `Rain probability (${rainProbToday}%) or wind (${curWind} km/h) can wash off or drift spray chemicals.`,
      `बारिश की संभावना (${rainProbToday}%) या तेज हवा (${curWind} किमी/घंटा) से दवा बह सकती है या उड़ सकती है।`,
      `বৃষ্টির সম্ভাবনা (${rainProbToday}%) বা বাতাস (${curWind} কিমি/ঘণ্টা) থাকায় স্প্রে ধুয়ে বা উড়ে যেতে পারে।`
    );
  } else if (rainProbToday >= 35 || curWind >= 13 || curTemp >= 34) {
    sprayingCondition = 'Caution';
    sprayingReason = pick(
      'Spray early morning (6:00–8:30 AM) or late evening when wind and heat subside.',
      'हवा और गर्मी कम होने पर सुबह 6:00–8:30 या शाम को ही छिड़काव करें।',
      'বাতাস ও রোদ কমলে সকাল ৬:০০–৮:৩০ বা বিকেলের দিকে স্প্রে করুন।'
    );
  }

  const irrigationWindow =
    rainProbToday >= 60
      ? pick(
          'Pause irrigation today — natural rainfall is likely.',
          'आज सिंचाई रोकें — बारिश होने की संभावना है।',
          'আজ সেচ দেওয়া বন্ধ রাখুন — বৃষ্টির সম্ভাবনা রয়েছে।'
        )
      : curTemp >= 32
      ? pick(
          'Irrigate between 5:30–8:00 AM or after 5:30 PM to minimize evaporation.',
          'वाष्पीकरण कम करने के लिए सुबह 5:30–8:00 या शाम 5:30 के बाद सिंचाई करें।',
          'বাষ্পীভবন কমাতে সকাল ৫:৩০–৮:০০ অথবা বিকেল ৫:৩০-এর পরে সেচ দিন।'
        )
      : pick(
          'Morning window (6:00–9:30 AM) is optimal for root absorption.',
          'जड़ों में नमी अवशोषण के लिए सुबह 6:00–9:30 का समय सबसे अच्छा है।',
          'শিকড়ের শোষণের জন্য সকাল ৬:০০–৯:৩০ সবচেয়ে ভালো সময়।'
        );

  const condLocalized = localizedCondition(data.current.weather_code, lang);
  const fieldSummary = pick(
    `Current ${condLocalized.toLowerCase()} at ${curTemp}°C with ${curHumidity}% humidity. ${
      rainProbToday >= 50
        ? 'Keep drainage clear and hold fertilizer top-dressing.'
        : 'Good conditions for routine field inspection and weeding.'
    }`,
    `अभी ${condLocalized}, तापमान ${curTemp}°C और नमी ${curHumidity}% है। ${
      rainProbToday >= 50
        ? 'खेत की जल निकासी साफ रखें और यूरिया छिड़काव अभी रोकें।'
        : 'फसल की निगरानी और निराई-गुड़ाई के लिए मौसम अच्छा है।'
    }`,
    `বর্তমানে ${condLocalized}, তাপমাত্রা ${curTemp}°C এবং আর্দ্রতা ${curHumidity}%। ${
      rainProbToday >= 50
        ? 'জমির জল নিকাশি পরিষ্কার রাখুন এবং এখন সার ছিটানো বন্ধ রাখুন।'
        : 'ফসল পরিদর্শন ও আগাছা পরিষ্কারের জন্য আবহাওয়া অনুকূল।'
    }`
  );

  return {
    locationName,
    latitude: lat,
    longitude: lon,
    source: 'Open-Meteo Meteorological API (Live)',
    fetchedAt,
    current: {
      temperature: curTemp,
      feelsLike: Math.round(data.current.apparent_temperature),
      humidity: curHumidity,
      windSpeed: curWind,
      precipitation: data.current.precipitation,
      weatherCode: data.current.weather_code,
      condition: describeWmoCode(data.current.weather_code),
      isDay: data.current.is_day === 1,
    },
    today: {
      sunrise: (data.daily.sunrise[0] || '').slice(11, 16),
      sunset: (data.daily.sunset[0] || '').slice(11, 16),
      rainProbabilityMax: rainProbToday,
      tempMax: maxTempToday,
      tempMin: minTempToday,
    },
    hourly,
    daily,
    alerts,
    farmingAdvice: {
      irrigationWindow,
      sprayingCondition,
      sprayingReason,
      fieldSummary,
    },
  };
}

export async function fetchLiveWeather(params: {
  query?: string;
  lat?: number;
  lon?: number;
  lang?: string;
}): Promise<WeatherReport> {
  const lang = normalizeLang(params.lang);
  let lat = params.lat;
  let lon = params.lon;
  let locationName = params.query || 'New Delhi, India';

  if (typeof lat !== 'number' || typeof lon !== 'number' || Number.isNaN(lat) || Number.isNaN(lon)) {
    const searchQuery = (params.query || 'New Delhi').trim();
    const geoKey = searchQuery.toLowerCase();
    const cachedGeo = geoCache.get(geoKey);

    if (cachedGeo && cachedGeo.expiresAt > Date.now()) {
      lat = cachedGeo.lat;
      lon = cachedGeo.lon;
      locationName = cachedGeo.locationName;
    } else {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`;
      const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(4500) });
      if (!geoRes.ok) {
        throw new Error(`Geocoding service returned HTTP ${geoRes.status}`);
      }
      const geoJson = (await geoRes.json()) as {
        results?: Array<{ name: string; admin1?: string; country?: string; latitude: number; longitude: number }>;
      };
      const indianMatch = geoJson.results?.find((r) => r.country?.toLowerCase() === 'india');
      const best = indianMatch || geoJson.results?.[0];

      if (best) {
        lat = best.latitude;
        lon = best.longitude;
        locationName = [best.name, best.admin1, best.country].filter(Boolean).join(', ');
      } else {
        let resolvedFromNom = false;
        for (const extraParams of ['&countrycodes=in', '']) {
          try {
            const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
              searchQuery
            )}${extraParams}&format=json&limit=3&addressdetails=1`;
            const nomRes = await fetch(nomUrl, {
              headers: { 'User-Agent': 'KrishiAI/1.0' },
              signal: AbortSignal.timeout(3500),
            });
            if (nomRes.ok) {
              const nomHits = (await nomRes.json()) as Array<{
                lat: string;
                lon: string;
                name?: string;
                display_name?: string;
                address?: {
                  city?: string;
                  town?: string;
                  village?: string;
                  state_district?: string;
                  county?: string;
                  state?: string;
                  country?: string;
                };
              }>;
              const hit = nomHits?.[0];
              if (hit) {
                lat = Number(hit.lat);
                lon = Number(hit.lon);
                const addr = hit.address;
                const place =
                  addr?.city ||
                  addr?.town ||
                  addr?.village ||
                  hit.name ||
                  addr?.state_district ||
                  addr?.county ||
                  searchQuery;
                const formatted = [place, addr?.state, addr?.country].filter(Boolean).join(', ');
                locationName = formatted || hit.display_name || searchQuery;
                resolvedFromNom = !Number.isNaN(lat) && !Number.isNaN(lon);
                if (resolvedFromNom) break;
              }
            }
          } catch {
            // Ignore timeout and try next fallback
          }
        }
        if (!resolvedFromNom || typeof lat !== 'number' || typeof lon !== 'number' || Number.isNaN(lat) || Number.isNaN(lon)) {
          throw new Error(`Could not find location "${searchQuery}". Try a district or city name.`);
        }
      }

      trimCache(geoCache);
      geoCache.set(geoKey, {
        lat,
        lon,
        locationName,
        expiresAt: Date.now() + GEO_CACHE_TTL_MS,
      });
    }
  } else {
    const revKey = `rev:${lat.toFixed(2)},${lon.toFixed(2)}`;
    const cachedGeo = geoCache.get(revKey);
    if (params.query) {
      locationName = params.query;
    } else if (cachedGeo && cachedGeo.expiresAt > Date.now()) {
      locationName = cachedGeo.locationName;
    } else {
      locationName = `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
      try {
        const revUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`;
        const revRes = await fetch(revUrl, {
          headers: { 'User-Agent': 'KrishiAI/1.0' },
          signal: AbortSignal.timeout(2500),
        });
        if (revRes.ok) {
          const revJson = (await revRes.json()) as {
            address?: {
              city?: string;
              town?: string;
              village?: string;
              state_district?: string;
              county?: string;
              state?: string;
              country?: string;
            };
          };
          const addr = revJson.address;
          if (addr) {
            const place =
              addr.city || addr.town || addr.village || addr.state_district || addr.county;
            const resolved = [place, addr.state, addr.country].filter(Boolean).join(', ');
            if (resolved) {
              locationName = resolved;
              trimCache(geoCache);
              geoCache.set(revKey, {
                lat,
                lon,
                locationName,
                expiresAt: Date.now() + GEO_CACHE_TTL_MS,
              });
            }
          }
        }
      } catch {
        // Fallback to formatted coordinates when reverse geocoding is slow/unavailable
      }
    }
  }

  const weatherKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cachedWeather = weatherCache.get(weatherKey);
  if (cachedWeather && cachedWeather.expiresAt > Date.now()) {
    return buildWeatherReport({ ...cachedWeather, locationName }, lang);
  }

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(forecastUrl, { signal: AbortSignal.timeout(5500) });
  if (!res.ok) {
    throw new Error(`Open-Meteo weather API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as RawWeatherCacheEntry['data'];
  const entry: RawWeatherCacheEntry = {
    expiresAt: Date.now() + WEATHER_CACHE_TTL_MS,
    lat,
    lon,
    locationName,
    fetchedAt: new Date().toISOString(),
    data,
  };
  trimCache(weatherCache);
  weatherCache.set(weatherKey, entry);

  return buildWeatherReport(entry, lang);
}
