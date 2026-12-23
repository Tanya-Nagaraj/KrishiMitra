'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  CalendarDays,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Droplets,
  Landmark,
  LocateFixed,
  Moon,
  Radio,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sprout,
  Stethoscope,
  Store,
  Sun,
  TrendingUp,
  Umbrella,
  Users,
  WifiOff,
  Wind,
  X,
} from 'lucide-react';
import {
  DISTRICTS,
  fetchLiveWeather,
  reverseGeocodeLocation,
  WEATHER_BY_DISTRICT,
} from '@/lib/data/weather';
import { buildLocalizedAdvisoryFallback } from '@/lib/ai-fallbacks';
import { useApp } from '@/components/AppContext';
import type { TranslationKey } from '@/lib/i18n';
import type {
  AdvisoryResponse,
  DistrictWeather,
  WeatherCondition,
} from '@/lib/types';

function WeatherIcon({
  condition,
  isDay,
  className = 'h-6 w-6',
}: {
  condition: WeatherCondition;
  isDay?: boolean;
  className?: string;
}) {
  if (isDay === false) {
    if (condition === 'sunny') {
      return <Moon className={`${className} text-amber-200`} />;
    }
    if (condition === 'partly_cloudy') {
      return <CloudMoon className={`${className} text-amber-200`} />;
    }
  }
  switch (condition) {
    case 'sunny':
      return <Sun className={`${className} text-amber-500`} />;
    case 'partly_cloudy':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'light_rain':
      return <CloudRain className={`${className} text-sky-600`} />;
    case 'heavy_rain':
      return <CloudRain className={`${className} text-blue-700`} />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-amber-600`} />;
    case 'breezy':
      return <Wind className={`${className} text-teal-600`} />;
  }
}

function getConditionKey(condition: WeatherCondition): TranslationKey {
  switch (condition) {
    case 'sunny':
      return 'cond_sunny';
    case 'partly_cloudy':
      return 'cond_partly_cloudy';
    case 'cloudy':
      return 'cond_cloudy';
    case 'fog':
      return 'cond_fog';
    case 'light_rain':
      return 'cond_light_rain';
    case 'heavy_rain':
      return 'cond_heavy_rain';
    case 'thunderstorm':
      return 'cond_thunderstorm';
    case 'breezy':
      return 'cond_breezy';
  }
}

export function HomeTab() {
  const {
    mounted,
    district,
    setDistrict,
    activeLocation,
    setActiveLocation,
    language,
    setActiveTab,
    setMoreSubView,
    tr,
  } = useApp();

  const fallbackWeather = WEATHER_BY_DISTRICT[activeLocation.districtId ?? district];
  const locationKey = `${activeLocation.lat.toFixed(4)},${activeLocation.lon.toFixed(4)}:${activeLocation.name}`;

  const [liveWeatherState, setLiveWeatherState] = useState<{
    key: string;
    data: DistrictWeather;
  } | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsBanner, setGpsBanner] = useState<string | null>(null);

  const weather: DistrictWeather = useMemo(() => {
    if (liveWeatherState?.key === locationKey) {
      return liveWeatherState.data;
    }
    return {
      ...fallbackWeather,
      name: activeLocation.isGps ? activeLocation.name : fallbackWeather.name,
      lat: activeLocation.lat,
      lon: activeLocation.lon,
      isLive: false,
    };
  }, [activeLocation, fallbackWeather, liveWeatherState, locationKey]);

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    const targetName = activeLocation.isGps
      ? activeLocation.name
      : fallbackWeather.name;
    const targetState = activeLocation.isGps ? 'India' : fallbackWeather.state;

    fetchLiveWeather(activeLocation.lat, activeLocation.lon, {
      districtId: activeLocation.districtId ?? district,
      locationName: targetName,
      state: targetState,
    }).then((result) => {
      if (active) {
        setLiveWeatherState({ key: locationKey, data: result });
      }
    });

    return () => {
      active = false;
    };
  }, [
    mounted,
    activeLocation.lat,
    activeLocation.lon,
    activeLocation.isGps,
    activeLocation.name,
    activeLocation.districtId,
    district,
    fallbackWeather.name,
    fallbackWeather.state,
    locationKey,
  ]);

  useEffect(() => {
    if (!gpsBanner) return;
    const timer = window.setTimeout(() => setGpsBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [gpsBanner]);

  const handleUseGps = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setDistrict('mysuru');
      setGpsBanner(tr('gps_exact_unavailable'));
      return;
    }

    setDetectingGps(true);
    setGpsBanner(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const accuracy = position.coords.accuracy;
        if (
          typeof accuracy !== 'number' ||
          !Number.isFinite(accuracy) ||
          accuracy > 5000
        ) {
          setDistrict('mysuru');
          setDetectingGps(false);
          setGpsBanner(tr('gps_exact_unavailable'));
          return;
        }

        const lat = Number(position.coords.latitude.toFixed(4));
        const lon = Number(position.coords.longitude.toFixed(4));
        const geo = await reverseGeocodeLocation(lat, lon);
        const resolvedName = geo?.name || tr('gps_current_location');

        setActiveLocation({
          name: resolvedName,
          lat,
          lon,
          isGps: true,
          accuracy,
        });
        setDetectingGps(false);
      },
      () => {
        setDistrict('mysuru');
        setDetectingGps(false);
        setGpsBanner(tr('gps_exact_unavailable'));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [setActiveLocation, setDistrict, tr]);

  const advisoryKey = `${locationKey}:${weather.isLive ? 'live' : 'demo'}:${weather.tempC}:${language}`;

  const [fetchedAdvisory, setFetchedAdvisory] = useState<{
    key: string;
    data: AdvisoryResponse;
  } | null>(null);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);

  const advisory = useMemo(() => {
    if (fetchedAdvisory?.key === advisoryKey) {
      return fetchedAdvisory.data;
    }
    return buildLocalizedAdvisoryFallback(weather, language);
  }, [advisoryKey, fetchedAdvisory, language, weather]);

  const buildAdvisoryPayload = useCallback(
    () => ({
      districtId: activeLocation.districtId ?? district,
      language,
      locationName: weather.name,
      state: weather.state,
      tempC: weather.tempC,
      humidity: weather.humidity,
      windKmh: weather.windKmh,
      rainProb: weather.rainProb,
      condition: weather.condition,
      soilMoistureLabel: weather.soilMoistureLabel,
      daily: weather.daily,
    }),
    [activeLocation.districtId, district, language, weather]
  );

  const fetchAdvisory = useCallback(async () => {
    setLoadingAdvisory(true);
    try {
      const res = await fetch('/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildAdvisoryPayload()),
      });
      if (res.ok) {
        const data = (await res.json()) as AdvisoryResponse;
        setFetchedAdvisory({ key: advisoryKey, data });
      } else {
        setFetchedAdvisory({
          key: advisoryKey,
          data: buildLocalizedAdvisoryFallback(weather, language),
        });
      }
    } catch {
      setFetchedAdvisory({
        key: advisoryKey,
        data: buildLocalizedAdvisoryFallback(weather, language),
      });
    } finally {
      setLoadingAdvisory(false);
    }
  }, [advisoryKey, buildAdvisoryPayload, language, weather]);

  useEffect(() => {
    let active = true;
    fetch('/api/advisory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildAdvisoryPayload()),
    })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as AdvisoryResponse;
        if (active) {
          setFetchedAdvisory({ key: advisoryKey, data });
        }
      })
      .catch(() => {
        // Fallback already rendered via useMemo
      });
    return () => {
      active = false;
    };
  }, [advisoryKey, buildAdvisoryPayload]);

  const displayLocationName = activeLocation.isGps
    ? activeLocation.name
    : tr(
        (DISTRICTS.find((d) => d.id === district)?.labelKey ??
          'district_mysuru') as TranslationKey
      );

  return (
    <div className="space-y-4">
      {/* District Quick Switcher + GPS Button */}
      <section aria-label={tr('district_label')}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-gray-900">{tr('home_greeting')}</h2>
          <span className="text-xs font-semibold text-[#1B5E20] bg-[#E8F5E9] px-2.5 py-1 rounded-full">
            {weather.state}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={detectingGps}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
              activeLocation.isGps
                ? 'bg-[#1B5E20] border-[#1B5E20] text-white shadow-xs'
                : 'bg-emerald-50 border-emerald-300 text-[#1B5E20] hover:bg-emerald-100'
            } disabled:opacity-60`}
          >
            <LocateFixed
              className={`h-3.5 w-3.5 ${detectingGps ? 'animate-spin' : ''}`}
            />
            <span>{detectingGps ? tr('gps_detecting') : tr('use_my_gps')}</span>
          </button>

          {DISTRICTS.map((d) => {
            const active = !activeLocation.isGps && d.id === district;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setGpsBanner(null);
                  setDistrict(d.id);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                  active
                    ? 'bg-[#1B5E20] border-[#1B5E20] text-white shadow-xs'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-emerald-300'
                }`}
              >
                {tr(d.labelKey as TranslationKey)}
              </button>
            );
          })}
        </div>

        {gpsBanner && (
          <div
            role="status"
            className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900"
          >
            <span>{gpsBanner}</span>
            <button
              type="button"
              onClick={() => setGpsBanner(null)}
              aria-label={tr('close_btn')}
              className="rounded-md p-0.5 text-amber-700 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Main High-Contrast Weather Card */}
      <section className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
        <div className="bg-gradient-to-br from-[#1B5E20] to-[#2E7D32] p-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                  {tr('home_weather_title')}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    weather.isLive
                      ? 'bg-emerald-950/35 text-emerald-100 border border-emerald-300/30'
                      : 'bg-white/15 text-emerald-100 border border-white/20'
                  }`}
                >
                  {weather.isLive ? (
                    <Radio className="h-3 w-3 text-emerald-300" />
                  ) : (
                    <WifiOff className="h-3 w-3 text-amber-200" />
                  )}
                  <span>
                    {weather.isLive
                      ? tr('live_weather')
                      : tr('offline_demo_data')}
                  </span>
                </span>
                {activeLocation.isGps &&
                  typeof activeLocation.accuracy === 'number' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/35 border border-emerald-300/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-100">
                      <LocateFixed className="h-3 w-3 text-emerald-300" />
                      <span>{`GPS Live (±${Math.round(activeLocation.accuracy)} m)`}</span>
                    </span>
                  )}
              </div>
              <div className="mt-1 text-2xl font-bold flex items-center gap-2">
                <span>{displayLocationName}</span>
              </div>
              <div className="mt-1 text-sm text-emerald-100">
                {weather.condition === 'sunny' && weather.isDay === false
                  ? tr('cond_clear_night')
                  : tr(getConditionKey(weather.condition))}
                {typeof weather.isDay === 'boolean' && (
                  <span className="text-emerald-200/90">
                    {' · '}
                    {weather.isDay ? tr('time_day') : tr('time_night')}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right flex items-center gap-3">
              <div className="rounded-2xl bg-white/15 p-3">
                <WeatherIcon
                  condition={weather.condition}
                  isDay={weather.isDay}
                  className="h-9 w-9 text-amber-300"
                />
              </div>
              <div>
                <div className="text-4xl font-extrabold leading-none">
                  {weather.tempC}°C
                </div>
                <div className="mt-1 text-xs text-emerald-100">
                  {tr('feels_like')} {weather.feelsLikeC}°C
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-white/12 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Droplets className="h-3.5 w-3.5" />
                <span>{tr('humidity')}</span>
              </div>
              <div className="mt-1 text-base font-bold">{weather.humidity}%</div>
            </div>
            <div className="rounded-xl bg-white/12 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Wind className="h-3.5 w-3.5" />
                <span>{tr('wind')}</span>
              </div>
              <div className="mt-1 text-base font-bold">{weather.windKmh} km/h</div>
            </div>
            <div className="rounded-xl bg-white/12 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Umbrella className="h-3.5 w-3.5" />
                <span>{tr('rain_chance')}</span>
              </div>
              <div className="mt-1 text-base font-bold">{weather.rainProb}%</div>
            </div>
            <div className="rounded-xl bg-white/12 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Sprout className="h-3.5 w-3.5" />
                <span>{tr('soil_moisture')}</span>
              </div>
              <div className="mt-1 text-sm font-bold truncate">
                {weather.soilMoistureLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Hourly Forecast */}
        <div className="p-4 border-b border-gray-100">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2.5">
            {tr('hourly_forecast')}
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {weather.hourly.map((slot) => (
              <div
                key={slot.time}
                className="shrink-0 w-20 rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2.5 text-center"
              >
                <div className="text-xs font-semibold text-gray-600">{slot.time}</div>
                <div className="my-1.5 flex justify-center">
                  <WeatherIcon condition={slot.condition} className="h-5 w-5" />
                </div>
                <div className="text-sm font-bold text-gray-900">{slot.tempC}°C</div>
                <div className="mt-0.5 text-[11px] font-medium text-sky-700">
                  {slot.rainProb}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Day Outlook */}
        <div className="p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2.5">
            {tr('five_day_forecast')}
          </div>
          <div className="divide-y divide-gray-100">
            {weather.daily.map((day) => (
              <div
                key={day.dayKey}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-sm"
              >
                <div className="w-24 font-semibold text-gray-800">
                  {tr(day.dayKey as TranslationKey)}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                  <WeatherIcon condition={day.condition} className="h-5 w-5" />
                  <span>{day.rainProb}%</span>
                </div>
                <div className="font-bold text-gray-900">
                  {day.maxC}° <span className="text-gray-400 font-medium">/ {day.minC}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Actionable Farm Weather Advisory Card */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#1B5E20]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {tr('advisory_title')}
              </h3>
              <p className="text-xs text-gray-500">{weather.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchAdvisory()}
            disabled={loadingAdvisory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#E8F5E9] px-3 py-1.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100 disabled:opacity-60 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingAdvisory ? 'animate-spin' : ''}`} />
            <span>{tr('advisory_refresh')}</span>
          </button>
        </div>

        {loadingAdvisory ? (
          <div className="rounded-xl bg-gray-50 p-4 text-sm font-medium text-gray-600">
            {tr('advisory_loading')}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="rounded-xl bg-[#E8F5E9]/70 border border-emerald-100 px-3.5 py-2.5 text-sm font-semibold text-[#1B5E20]">
              {advisory.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sky-800 mb-1.5">
                  <Droplets className="h-4 w-4 text-sky-600" />
                  <span>{tr('advisory_irrigation')}</span>
                </div>
                <p className="text-sm text-gray-800 leading-relaxed">
                  {advisory.irrigationTip}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800 mb-1.5">
                  <Sprout className="h-4 w-4 text-[#1B5E20]" />
                  <span>{tr('advisory_sowing')}</span>
                </div>
                <p className="text-sm text-gray-800 leading-relaxed">
                  {advisory.sowingTip}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 mb-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                  <span>{tr('advisory_spraying')}</span>
                </div>
                <p className="text-sm text-gray-800 leading-relaxed">
                  {advisory.sprayingTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Quick Farm Shortcuts */}
      <section>
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2.5">
          {tr('quick_actions_title')}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Link
            href="/crop-doctor"
            className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-[#E8F5E9]/60 p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-white">
              <Stethoscope className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-[#1B5E20]">{tr('nav_crop_doctor')}</span>
          </Link>

          <Link
            href="/community"
            className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-amber-50/70 p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Users className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('nav_community')}</span>
          </Link>

          <button
            type="button"
            onClick={() => setActiveTab('mandi')}
            className="flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#1B5E20]">
              <TrendingUp className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('nav_mandi')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schemes')}
            className="flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Landmark className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('nav_schemes')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('market')}
            className="flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#1B5E20]">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('nav_market')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('more');
              setMoreSubView('calculator');
            }}
            className="flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Calculator className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('calc_title')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('more');
              setMoreSubView('events');
            }}
            className="sm:hidden col-span-2 flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white p-3.5 text-left hover:border-[#1B5E20] transition shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#1B5E20]">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-gray-900">{tr('events_title')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
