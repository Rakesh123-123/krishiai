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

export async function fetchLiveWeather(params: {
  query?: string;
  lat?: number;
  lon?: number;
}): Promise<WeatherReport> {
  let lat = params.lat;
  let lon = params.lon;
  let locationName = params.query || 'New Delhi, India';

  if (typeof lat !== 'number' || typeof lon !== 'number' || Number.isNaN(lat) || Number.isNaN(lon)) {
    const searchQuery = (params.query || 'New Delhi').trim();
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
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
      // Fallback to Nominatim for Indian towns, blocks, villages, and alternate spellings
      let resolvedFromNom = false;
      for (const extraParams of ['&countrycodes=in', '']) {
        try {
          const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            searchQuery
          )}${extraParams}&format=json&limit=3&addressdetails=1`;
          const nomRes = await fetch(nomUrl, {
            headers: { 'User-Agent': 'KrishiAI/1.0' },
            signal: AbortSignal.timeout(4500),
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
  } else {
    locationName = params.query || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
    if (!params.query) {
      try {
        const revUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`;
        const revRes = await fetch(revUrl, {
          headers: { 'User-Agent': 'KrishiAI/1.0' },
          signal: AbortSignal.timeout(3500),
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
            if (resolved) locationName = resolved;
          }
        }
      } catch {
        // Fallback to formatted coordinates when reverse geocoding is slow/unavailable
      }
    }
  }

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(forecastUrl);
  if (!res.ok) {
    throw new Error(`Open-Meteo weather API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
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

  const hourly = data.hourly.time.slice(0, 24).map((t, idx) => ({
    time: t.slice(11, 16),
    temp: Math.round(data.hourly.temperature_2m[idx] ?? 0),
    rainProb: data.hourly.precipitation_probability[idx] ?? 0,
    humidity: data.hourly.relative_humidity_2m[idx] ?? 0,
    windSpeed: Math.round(data.hourly.wind_speed_10m[idx] ?? 0),
  }));

  const daily = data.daily.time.map((date, idx) => {
    const d = new Date(date);
    const dayLabel = idx === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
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
  const curWind = Math.round(data.current.wind_speed_10m);
  const rainProbToday = data.daily.precipitation_probability_max[0] ?? 0;
  const maxTempToday = Math.round(data.daily.temperature_2m_max[0] ?? curTemp);
  const minTempToday = Math.round(data.daily.temperature_2m_min[0] ?? curTemp);

  const alerts: WeatherReport['alerts'] = [];
  if (data.current.weather_code >= 95 || data.daily.weather_code[0] >= 95) {
    alerts.push({
      severity: 'warning',
      title: 'Thunderstorm Alert',
      message: 'Thunderstorm activity forecast. Avoid open-field work and postpone foliar spraying.',
    });
  }
  if (rainProbToday >= 70 || (data.daily.precipitation_sum[0] ?? 0) >= 20) {
    alerts.push({
      severity: 'warning',
      title: 'Heavy Rain Advisory',
      message: `High rainfall likelihood (${rainProbToday}%). Clear field drainage channels and delay irrigation.`,
    });
  }
  if (maxTempToday >= 40) {
    alerts.push({
      severity: 'warning',
      title: 'Extreme Heat Alert',
      message: `Peak temperature reaching ${maxTempToday}°C. Apply light evening irrigation and mulching to prevent heat stress.`,
    });
  } else if (minTempToday <= 5) {
    alerts.push({
      severity: 'caution',
      title: 'Cold / Frost Caution',
      message: `Night temperature dropping near ${minTempToday}°C. Light evening irrigation helps protect tender Rabi seedlings.`,
    });
  }
  if (curWind >= 25) {
    alerts.push({
      severity: 'caution',
      title: 'High Wind Speed',
      message: `Winds around ${curWind} km/h. Avoid pesticide/fertilizer spraying due to drift risk.`,
    });
  }

  let sprayingCondition: 'Suitable' | 'Caution' | 'Not Recommended' = 'Suitable';
  let sprayingReason = `Calm winds (${curWind} km/h) and low rain chance (${rainProbToday}%) allow accurate spraying.`;
  if (rainProbToday >= 60 || curWind >= 20 || data.current.precipitation > 0.2) {
    sprayingCondition = 'Not Recommended';
    sprayingReason = `Rain probability (${rainProbToday}%) or wind (${curWind} km/h) can wash off or drift spray chemicals.`;
  } else if (rainProbToday >= 35 || curWind >= 13 || curTemp >= 34) {
    sprayingCondition = 'Caution';
    sprayingReason = `Spray early morning (6:00–8:30 AM) or late evening when wind and heat subside.`;
  }

  const irrigationWindow =
    rainProbToday >= 60
      ? 'Pause irrigation today — natural rainfall is likely.'
      : curTemp >= 32
      ? 'Irrigate between 5:30–8:00 AM or after 5:30 PM to minimize evaporation.'
      : 'Morning window (6:00–9:30 AM) is optimal for root absorption.';

  const fieldSummary = `Current ${describeWmoCode(data.current.weather_code).toLowerCase()} at ${curTemp}°C with ${data.current.relative_humidity_2m}% humidity. ${
    rainProbToday >= 50 ? 'Keep drainage clear and hold fertilizer top-dressing.' : 'Good conditions for routine field inspection and weeding.'
  }`;

  return {
    locationName,
    latitude: lat,
    longitude: lon,
    source: 'Open-Meteo Meteorological API (Live)',
    fetchedAt: new Date().toISOString(),
    current: {
      temperature: curTemp,
      feelsLike: Math.round(data.current.apparent_temperature),
      humidity: Math.round(data.current.relative_humidity_2m),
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
