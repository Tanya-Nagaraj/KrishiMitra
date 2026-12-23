import type {
  DailyForecast,
  DistrictId,
  DistrictWeather,
  HourlyForecast,
  WeatherCondition,
} from '@/lib/types';

export const DISTRICTS: Array<{
  id: DistrictId;
  labelKey: string;
  lat: number;
  lon: number;
}> = [
  { id: 'mysuru', labelKey: 'district_mysuru', lat: 12.2958, lon: 76.6394 },
  { id: 'mandya', labelKey: 'district_mandya', lat: 12.5218, lon: 76.8951 },
  { id: 'bengaluru_rural', labelKey: 'district_bengaluru_rural', lat: 13.2846, lon: 77.6078 },
  { id: 'belagavi', labelKey: 'district_belagavi', lat: 15.8497, lon: 74.4977 },
  { id: 'hubballi', labelKey: 'district_hubballi', lat: 15.3647, lon: 75.124 },
];

export const DISTRICT_COORDS: Record<DistrictId, { lat: number; lon: number }> = {
  mysuru: { lat: 12.2958, lon: 76.6394 },
  mandya: { lat: 12.5218, lon: 76.8951 },
  bengaluru_rural: { lat: 13.2846, lon: 77.6078 },
  belagavi: { lat: 15.8497, lon: 74.4977 },
  hubballi: { lat: 15.3647, lon: 75.124 },
};

export const WEATHER_BY_DISTRICT: Record<DistrictId, DistrictWeather> = {
  mysuru: {
    id: 'mysuru',
    name: 'Mysuru',
    state: 'Karnataka',
    lat: 12.2958,
    lon: 76.6394,
    isLive: false,
    tempC: 27,
    feelsLikeC: 28,
    condition: 'partly_cloudy',
    humidity: 64,
    windKmh: 14,
    rainProb: 25,
    soilMoistureLabel: 'Optimal (58%)',
    hourly: [
      { time: '09:00', tempC: 24, rainProb: 15, condition: 'sunny' },
      { time: '12:00', tempC: 28, rainProb: 20, condition: 'partly_cloudy' },
      { time: '15:00', tempC: 29, rainProb: 25, condition: 'partly_cloudy' },
      { time: '18:00', tempC: 25, rainProb: 30, condition: 'cloudy' },
      { time: '21:00', tempC: 22, rainProb: 20, condition: 'partly_cloudy' },
      { time: '00:00', tempC: 20, rainProb: 15, condition: 'cloudy' },
      { time: '03:00', tempC: 19, rainProb: 10, condition: 'partly_cloudy' },
      { time: '06:00', tempC: 21, rainProb: 10, condition: 'sunny' },
    ],
    daily: [
      { dayKey: 'day_today', dateLabel: 'Mon', minC: 19, maxC: 29, rainProb: 25, condition: 'partly_cloudy' },
      { dayKey: 'day_tue', dateLabel: 'Tue', minC: 19, maxC: 28, rainProb: 40, condition: 'light_rain' },
      { dayKey: 'day_wed', dateLabel: 'Wed', minC: 18, maxC: 27, rainProb: 55, condition: 'light_rain' },
      { dayKey: 'day_thu', dateLabel: 'Thu', minC: 19, maxC: 29, rainProb: 20, condition: 'partly_cloudy' },
      { dayKey: 'day_fri', dateLabel: 'Fri', minC: 20, maxC: 30, rainProb: 10, condition: 'sunny' },
    ],
  },
  mandya: {
    id: 'mandya',
    name: 'Mandya',
    state: 'Karnataka',
    lat: 12.5218,
    lon: 76.8951,
    isLive: false,
    tempC: 28,
    feelsLikeC: 30,
    condition: 'sunny',
    humidity: 58,
    windKmh: 12,
    rainProb: 15,
    soilMoistureLabel: 'Adequate (54%)',
    hourly: [
      { time: '09:00', tempC: 25, rainProb: 10, condition: 'sunny' },
      { time: '12:00', tempC: 29, rainProb: 15, condition: 'sunny' },
      { time: '15:00', tempC: 31, rainProb: 15, condition: 'partly_cloudy' },
      { time: '18:00', tempC: 26, rainProb: 20, condition: 'partly_cloudy' },
      { time: '21:00', tempC: 23, rainProb: 10, condition: 'cloudy' },
      { time: '00:00', tempC: 21, rainProb: 10, condition: 'partly_cloudy' },
      { time: '03:00', tempC: 20, rainProb: 10, condition: 'sunny' },
      { time: '06:00', tempC: 22, rainProb: 10, condition: 'sunny' },
    ],
    daily: [
      { dayKey: 'day_today', dateLabel: 'Mon', minC: 20, maxC: 31, rainProb: 15, condition: 'sunny' },
      { dayKey: 'day_tue', dateLabel: 'Tue', minC: 20, maxC: 30, rainProb: 25, condition: 'partly_cloudy' },
      { dayKey: 'day_wed', dateLabel: 'Wed', minC: 19, maxC: 29, rainProb: 35, condition: 'light_rain' },
      { dayKey: 'day_thu', dateLabel: 'Thu', minC: 20, maxC: 30, rainProb: 15, condition: 'sunny' },
      { dayKey: 'day_fri', dateLabel: 'Fri', minC: 21, maxC: 31, rainProb: 10, condition: 'sunny' },
    ],
  },
  bengaluru_rural: {
    id: 'bengaluru_rural',
    name: 'Bengaluru Rural',
    state: 'Karnataka',
    lat: 13.2846,
    lon: 77.6078,
    isLive: false,
    tempC: 25,
    feelsLikeC: 25,
    condition: 'breezy',
    humidity: 68,
    windKmh: 19,
    rainProb: 35,
    soilMoistureLabel: 'Good (62%)',
    hourly: [
      { time: '09:00', tempC: 22, rainProb: 20, condition: 'partly_cloudy' },
      { time: '12:00', tempC: 26, rainProb: 30, condition: 'breezy' },
      { time: '15:00', tempC: 27, rainProb: 35, condition: 'cloudy' },
      { time: '18:00', tempC: 23, rainProb: 45, condition: 'light_rain' },
      { time: '21:00', tempC: 20, rainProb: 30, condition: 'cloudy' },
      { time: '00:00', tempC: 18, rainProb: 20, condition: 'partly_cloudy' },
      { time: '03:00', tempC: 18, rainProb: 15, condition: 'partly_cloudy' },
      { time: '06:00', tempC: 19, rainProb: 15, condition: 'partly_cloudy' },
    ],
    daily: [
      { dayKey: 'day_today', dateLabel: 'Mon', minC: 18, maxC: 27, rainProb: 35, condition: 'breezy' },
      { dayKey: 'day_tue', dateLabel: 'Tue', minC: 18, maxC: 26, rainProb: 50, condition: 'light_rain' },
      { dayKey: 'day_wed', dateLabel: 'Wed', minC: 17, maxC: 25, rainProb: 60, condition: 'light_rain' },
      { dayKey: 'day_thu', dateLabel: 'Thu', minC: 18, maxC: 27, rainProb: 25, condition: 'partly_cloudy' },
      { dayKey: 'day_fri', dateLabel: 'Fri', minC: 18, maxC: 28, rainProb: 15, condition: 'sunny' },
    ],
  },
  belagavi: {
    id: 'belagavi',
    name: 'Belagavi',
    state: 'Karnataka',
    lat: 15.8497,
    lon: 74.4977,
    isLive: false,
    tempC: 26,
    feelsLikeC: 27,
    condition: 'light_rain',
    humidity: 76,
    windKmh: 21,
    rainProb: 65,
    soilMoistureLabel: 'High (74%)',
    hourly: [
      { time: '09:00', tempC: 23, rainProb: 50, condition: 'cloudy' },
      { time: '12:00', tempC: 26, rainProb: 65, condition: 'light_rain' },
      { time: '15:00', tempC: 26, rainProb: 70, condition: 'light_rain' },
      { time: '18:00', tempC: 23, rainProb: 55, condition: 'cloudy' },
      { time: '21:00', tempC: 21, rainProb: 40, condition: 'cloudy' },
      { time: '00:00', tempC: 20, rainProb: 35, condition: 'cloudy' },
      { time: '03:00', tempC: 19, rainProb: 30, condition: 'partly_cloudy' },
      { time: '06:00', tempC: 21, rainProb: 35, condition: 'cloudy' },
    ],
    daily: [
      { dayKey: 'day_today', dateLabel: 'Mon', minC: 19, maxC: 26, rainProb: 65, condition: 'light_rain' },
      { dayKey: 'day_tue', dateLabel: 'Tue', minC: 19, maxC: 26, rainProb: 60, condition: 'light_rain' },
      { dayKey: 'day_wed', dateLabel: 'Wed', minC: 20, maxC: 27, rainProb: 40, condition: 'cloudy' },
      { dayKey: 'day_thu', dateLabel: 'Thu', minC: 20, maxC: 28, rainProb: 25, condition: 'partly_cloudy' },
      { dayKey: 'day_fri', dateLabel: 'Fri', minC: 20, maxC: 29, rainProb: 20, condition: 'partly_cloudy' },
    ],
  },
  hubballi: {
    id: 'hubballi',
    name: 'Hubballi',
    state: 'Karnataka',
    lat: 15.3647,
    lon: 75.124,
    isLive: false,
    tempC: 29,
    feelsLikeC: 30,
    condition: 'sunny',
    humidity: 49,
    windKmh: 16,
    rainProb: 10,
    soilMoistureLabel: 'Moderate (46%)',
    hourly: [
      { time: '09:00', tempC: 25, rainProb: 5, condition: 'sunny' },
      { time: '12:00', tempC: 30, rainProb: 10, condition: 'sunny' },
      { time: '15:00', tempC: 32, rainProb: 10, condition: 'sunny' },
      { time: '18:00', tempC: 27, rainProb: 15, condition: 'partly_cloudy' },
      { time: '21:00', tempC: 23, rainProb: 10, condition: 'partly_cloudy' },
      { time: '00:00', tempC: 21, rainProb: 5, condition: 'partly_cloudy' },
      { time: '03:00', tempC: 20, rainProb: 5, condition: 'sunny' },
      { time: '06:00', tempC: 22, rainProb: 5, condition: 'sunny' },
    ],
    daily: [
      { dayKey: 'day_today', dateLabel: 'Mon', minC: 20, maxC: 32, rainProb: 10, condition: 'sunny' },
      { dayKey: 'day_tue', dateLabel: 'Tue', minC: 20, maxC: 32, rainProb: 15, condition: 'sunny' },
      { dayKey: 'day_wed', dateLabel: 'Wed', minC: 21, maxC: 31, rainProb: 20, condition: 'partly_cloudy' },
      { dayKey: 'day_thu', dateLabel: 'Thu', minC: 20, maxC: 30, rainProb: 30, condition: 'partly_cloudy' },
      { dayKey: 'day_fri', dateLabel: 'Fri', minC: 20, maxC: 31, rainProb: 15, condition: 'sunny' },
    ],
  },
};

const DAY_KEYS = [
  'day_sun',
  'day_mon',
  'day_tue',
  'day_wed',
  'day_thu',
  'day_fri',
  'day_sat',
] as const;

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function mapWmoCodeToCondition(code: number, windKmh = 0): WeatherCondition {
  if (code === 0) return windKmh >= 22 ? 'breezy' : 'sunny';
  if (code === 1 || code === 2) return windKmh >= 22 ? 'breezy' : 'partly_cloudy';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (
    code === 51 ||
    code === 53 ||
    code === 55 ||
    code === 56 ||
    code === 57 ||
    code === 61 ||
    code === 63 ||
    code === 80 ||
    code === 81
  ) {
    return 'light_rain';
  }
  if (code === 65 || code === 66 || code === 67 || code === 82) {
    return 'heavy_rain';
  }
  if (code === 95 || code === 96 || code === 99) {
    return 'thunderstorm';
  }
  return 'partly_cloudy';
}

export function getWmoConditionLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1 || code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code === 61 || code === 63 || code === 80 || code === 81) return 'Light Rain';
  if (code === 65 || code === 66 || code === 67 || code === 82) return 'Heavy Rain';
  if (code === 95 || code === 96 || code === 99) return 'Thunderstorm';
  return 'Partly Cloudy';
}

interface OpenMeteoResponse {
  current?: {
    time?: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    is_day?: number;
    weather_code?: number;
    cloud_cover?: number;
    wind_speed_10m?: number;
    wind_gusts_10m?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    precipitation_probability?: number[];
    weather_code?: number[];
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  };
}

function deriveSoilMoistureLabel(humidity: number, rainProb: number): string {
  if (rainProb >= 60 || humidity >= 80) return 'High (74%)';
  if (humidity >= 65 || rainProb >= 35) return 'Good (62%)';
  if (humidity >= 50) return 'Optimal (56%)';
  return 'Moderate (45%)';
}

export async function fetchLiveWeather(
  lat: number,
  lon: number,
  options?: {
    districtId?: DistrictId;
    locationName?: string;
    state?: string;
  }
): Promise<DistrictWeather> {
  const fallbackId: DistrictId = options?.districtId ?? 'mysuru';
  const fallback = WEATHER_BY_DISTRICT[fallbackId];
  const resolvedName = options?.locationName ?? fallback.name;
  const resolvedState = options?.state ?? fallback.state;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(
    lon
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const data = (await res.json()) as OpenMeteoResponse;
    const current = data.current;
    const hourlyRaw = data.hourly;
    const dailyRaw = data.daily;

    if (
      !current ||
      typeof current.temperature_2m !== 'number' ||
      typeof current.relative_humidity_2m !== 'number' ||
      typeof current.weather_code !== 'number' ||
      typeof current.wind_speed_10m !== 'number'
    ) {
      throw new Error('Incomplete Open-Meteo current payload');
    }

    const tempC = Math.round(current.temperature_2m);
    const humidity = Math.round(current.relative_humidity_2m);
    const windKmh = Math.round(current.wind_speed_10m);
    const condition = mapWmoCodeToCondition(current.weather_code, windKmh);
    const isDay =
      typeof current.is_day === 'number' ? current.is_day === 1 : undefined;
    const cloudCover =
      typeof current.cloud_cover === 'number'
        ? Math.round(current.cloud_cover)
        : undefined;
    const windGustsKmh =
      typeof current.wind_gusts_10m === 'number'
        ? Math.round(current.wind_gusts_10m)
        : undefined;
    const feelsLikeC =
      typeof current.apparent_temperature === 'number'
        ? Math.round(current.apparent_temperature)
        : Math.round(
            tempC + (humidity >= 75 ? 2 : humidity >= 60 ? 1 : humidity < 35 ? -1 : 0)
          );

    const hourlyTimes = hourlyRaw?.time ?? [];
    const hourlyTemps = hourlyRaw?.temperature_2m ?? [];
    const hourlyRain = hourlyRaw?.precipitation_probability ?? [];
    const hourlyCodes = hourlyRaw?.weather_code ?? [];

    let startIdx = 0;
    if (current.time && hourlyTimes.length > 0) {
      const currentHourPrefix = current.time.slice(0, 13);
      const foundIdx = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
      if (foundIdx >= 0) startIdx = foundIdx;
    }

    const hourly: HourlyForecast[] = [];
    for (let i = startIdx; i < hourlyTimes.length && hourly.length < 8; i += 3) {
      const isoTime = hourlyTimes[i];
      const hhmm = isoTime?.slice(11, 16) || '12:00';
      hourly.push({
        time: hhmm,
        tempC: Math.round(hourlyTemps[i] ?? tempC),
        rainProb: Math.round(hourlyRain[i] ?? 0),
        condition: mapWmoCodeToCondition(hourlyCodes[i] ?? current.weather_code),
      });
    }

    const dailyTimes = dailyRaw?.time ?? [];
    const dailyCodes = dailyRaw?.weather_code ?? [];
    const dailyMax = dailyRaw?.temperature_2m_max ?? [];
    const dailyMin = dailyRaw?.temperature_2m_min ?? [];
    const dailyRain = dailyRaw?.precipitation_probability_max ?? [];

    const daily: DailyForecast[] = dailyTimes.slice(0, 5).map((dateStr, idx) => {
      const parsedDate = new Date(`${dateStr}T00:00:00`);
      const dayOfWeek = Number.isNaN(parsedDate.getTime()) ? idx % 7 : parsedDate.getDay();
      return {
        dayKey: idx === 0 ? 'day_today' : DAY_KEYS[dayOfWeek],
        dateLabel: DAY_LABELS[dayOfWeek],
        minC: Math.round(dailyMin[idx] ?? tempC - 4),
        maxC: Math.round(dailyMax[idx] ?? tempC + 4),
        rainProb: Math.round(dailyRain[idx] ?? 0),
        condition: mapWmoCodeToCondition(dailyCodes[idx] ?? current.weather_code),
      };
    });

    const todayRainProb =
      daily[0]?.rainProb ?? Math.round(hourlyRain[startIdx] ?? 0);

    return {
      id: fallbackId,
      name: resolvedName,
      state: resolvedState,
      lat,
      lon,
      isLive: true,
      isDay,
      cloudCover,
      windGustsKmh,
      tempC,
      feelsLikeC,
      condition,
      humidity,
      windKmh,
      rainProb: todayRainProb,
      soilMoistureLabel: deriveSoilMoistureLabel(humidity, todayRainProb),
      hourly: hourly.length > 0 ? hourly : fallback.hourly,
      daily: daily.length > 0 ? daily : fallback.daily,
    };
  } catch {
    return {
      ...fallback,
      name: resolvedName,
      state: resolvedState,
      lat,
      lon,
      isLive: false,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function reverseGeocodeLocation(
  lat: number,
  lon: number
): Promise<{ name: string; state: string } | null> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
    };
    const name =
      data.city?.trim() ||
      data.locality?.trim() ||
      data.principalSubdivision?.trim();
    if (!name) return null;
    return {
      name,
      state: data.principalSubdivision?.trim() || 'India',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
