'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Camera,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Leaf,
  Loader2,
  MapPin,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Thermometer,
  Umbrella,
  Upload,
  Wind,
  X,
} from 'lucide-react';
import { NavigationShell } from '@/components/NavigationShell';
import { useApp } from '@/components/AppContext';
import { DEFAULT_SOIL_BY_DISTRICT, SOIL_TYPES } from '@/lib/data/soil';
import { compressImageFile, type CompressedImage } from '@/lib/image-utils';
import type { CropDoctorResult, SoilType } from '@/lib/types';

export default function CropDoctorPage() {
  const router = useRouter();
  const {
    district,
    activeLocation,
    currentWeather,
    soilType,
    setSoilType,
    language,
    openAssistantWithPrompt,
    setCommunityDraft,
    tr,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [image, setImage] = useState<CompressedImage | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [cropName, setCropName] = useState('');
  const [soilPh, setSoilPh] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropDoctorResult | null>(null);

  const regionalDefaultSoil = DEFAULT_SOIL_BY_DISTRICT[district];
  const isRegionalDefault = soilType === regionalDefaultSoil;
  const locationLabel = activeLocation.isGps
    ? activeLocation.name
    : `${currentWeather.name}, ${currentWeather.state}`;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setResult(null);
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file, 800, 0.72);
      setImage(compressed);
    } catch {
      setErrorMsg('Could not process this image file. Please try another photo.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!image) {
      setErrorMsg('Please upload or capture a crop, fruit, or leaf photo first.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch('/api/crop-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: image.base64,
          mimeType: image.mimeType,
          cropName: cropName.trim() || undefined,
          soilType,
          soilPh: soilPh.trim() || undefined,
          nitrogen: nitrogen.trim() || undefined,
          phosphorus: phosphorus.trim() || undefined,
          potassium: potassium.trim() || undefined,
          locationName: locationLabel,
          weather: {
            tempC: currentWeather.tempC,
            humidity: currentWeather.humidity,
            windKmh: currentWeather.windKmh,
            rainProb: currentWeather.rainProb,
            condition: currentWeather.condition,
          },
          language,
        }),
      });

      const data = (await res.json()) as {
        result?: CropDoctorResult;
        error?: string;
      };

      if (!res.ok || !data.result) {
        setErrorMsg(
          data.error ||
            'Unable to analyze image. Please check GEMINI_API_KEY in .env.local.'
        );
        return;
      }

      setResult(data.result);
    } catch {
      setErrorMsg(
        'Network error while connecting to AI Crop Disease Doctor. Please try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function handleAskAssistant() {
    if (!result) return;
    const summary = `My ${result.cropName} in ${locationLabel} (${soilType} soil) was diagnosed by Crop Doctor as: ${result.conditionName} (Confidence: ${result.confidence}). Symptoms: ${result.symptomsFound.join(', ')}. Can you give me step-by-step advice for today's weather (${currentWeather.tempC}°C, ${currentWeather.humidity}% humidity, ${currentWeather.rainProb}% rain chance)?`;
    openAssistantWithPrompt(summary);
  }

  function handleShareToCommunity() {
    if (!result) return;
    const text = `My ${result.cropName} in ${locationLabel} shows "${result.conditionName}" (AI confidence: ${result.confidence}). Symptoms: ${result.symptomsFound.slice(0, 2).join('; ')}. Has anyone else seen this and what worked for you?`;
    setCommunityDraft({
      category: 'Disease Help',
      text,
      imageDataUrl: image?.dataUrl,
    });
    router.push('/community');
  }

  return (
    <NavigationShell>
      <div className="space-y-4">
        {/* Back + Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E20] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{tr('back_to_home')}</span>
          </button>
        </div>

        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#1B5E20] to-[#2E7D32] p-5 text-white shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Stethoscope className="h-6 w-6 text-emerald-100" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{tr('crop_doctor_title')}</h1>
              <p className="mt-0.5 text-sm text-emerald-100">
                {tr('crop_doctor_subtitle')}
              </p>
            </div>
          </div>

          {/* Live Location & Weather Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-200" />
              <span>{locationLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <Thermometer className="h-3.5 w-3.5 text-amber-300" />
              <span>{currentWeather.tempC}°C</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <Droplets className="h-3.5 w-3.5 text-sky-200" />
              <span>{currentWeather.humidity}%</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <Wind className="h-3.5 w-3.5 text-teal-200" />
              <span>{currentWeather.windKmh} km/h</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <Umbrella className="h-3.5 w-3.5 text-sky-200" />
              <span>{currentWeather.rainProb}%</span>
            </span>
          </div>
        </section>

        {/* Upload & Context Form */}
        <form
          onSubmit={handleAnalyze}
          className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
        >
          {/* Image Upload / Capture */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              {tr('crop_doctor_upload_label')}
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {image ? (
              <div className="relative rounded-2xl border border-emerald-200 bg-gray-50 overflow-hidden">
                <img
                  src={image.dataUrl}
                  alt="Uploaded crop preview"
                  className="max-h-72 w-full object-contain bg-gray-900/5"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setResult(null);
                  }}
                  aria-label="Remove image"
                  className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-900/75 text-white hover:bg-gray-900 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-center">
                <Leaf className="mx-auto h-9 w-9 text-[#1B5E20]/70 mb-2" />
                <p className="text-sm font-medium text-gray-700 mb-3">
                  {tr('crop_doctor_upload_hint')}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={compressing}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white hover:bg-[#144A18] transition"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{tr('crop_doctor_capture_btn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={compressing}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1B5E20] bg-white px-4 py-2 text-xs font-bold text-[#1B5E20] hover:bg-emerald-50 transition"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{tr('crop_doctor_choose_btn')}</span>
                  </button>
                </div>
                {compressing && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E20]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Compressing image...</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Soil & Optional Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-xs font-bold text-gray-700">
                  {tr('crop_doctor_soil_label')}
                </label>
                {isRegionalDefault && (
                  <span className="text-[11px] font-semibold text-[#1B5E20] bg-[#E8F5E9] px-2 py-0.5 rounded-full">
                    {tr('crop_doctor_regional_default')}
                  </span>
                )}
              </div>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value as SoilType)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              >
                {SOIL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {tr('crop_doctor_crop_label')} (Optional)
              </label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g., Mango, Tomato, Ragi"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                Soil pH (Optional)
              </label>
              <input
                type="text"
                value={soilPh}
                onChange={(e) => setSoilPh(e.target.value)}
                placeholder="e.g., 6.5"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                N (Optional)
              </label>
              <input
                type="text"
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                placeholder="kg/ha"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                P (Optional)
              </label>
              <input
                type="text"
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                placeholder="kg/ha"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                K (Optional)
              </label>
              <input
                type="text"
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                placeholder="kg/ha"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-950"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing || compressing || !image}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-3 text-sm font-bold text-white hover:bg-[#144A18] disabled:opacity-50 transition"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{tr('crop_doctor_analyzing')}</span>
              </>
            ) : (
              <>
                <Stethoscope className="h-4 w-4" />
                <span>{tr('crop_doctor_analyze_btn')}</span>
              </>
            )}
          </button>
        </form>

        {/* Diagnosis Results */}
        {result && (
          <section className="space-y-3">
            <div
              className={`rounded-2xl border p-5 shadow-xs ${
                result.isHealthy
                  ? 'border-emerald-300 bg-[#E8F5E9]'
                  : 'border-amber-300 bg-amber-50'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  {result.isHealthy ? (
                    <CheckCircle2 className="h-7 w-7 text-[#1B5E20] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-7 w-7 text-amber-700 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide text-gray-600">
                      {result.cropName}
                    </div>
                    <h2 className="text-xl font-extrabold text-gray-900">
                      {result.conditionName}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full bg-white border border-gray-200 px-3 py-1 text-xs font-bold text-gray-800">
                  Confidence: {result.confidence}
                </span>
              </div>

              {result.weatherAndSoilNotes && (
                <p className="mt-3 text-sm text-gray-800 leading-relaxed bg-white/80 rounded-xl p-3 border border-gray-200/70">
                  {result.weatherAndSoilNotes}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleAskAssistant}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#144A18] transition"
                >
                  <Bot className="h-4 w-4" />
                  <span>{tr('crop_doctor_ask_ai')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareToCommunity}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1B5E20] bg-white px-4 py-2.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-50 transition"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{tr('crop_doctor_share_community')}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.symptomsFound.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    <span>Symptoms Found</span>
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
                    {result.symptomsFound.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.organicTreatments.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                    <Leaf className="h-4 w-4 text-[#1B5E20]" />
                    <span>Organic Treatments</span>
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
                    {result.organicTreatments.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.chemicalTreatments.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                    <FlaskConical className="h-4 w-4 text-sky-700" />
                    <span>Chemical Treatments</span>
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
                    {result.chemicalTreatments.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.fertilizerAdvice.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                    <Sprout className="h-4 w-4 text-[#1B5E20]" />
                    <span>Fertilizer & Soil Advice</span>
                  </h3>
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
                    {result.fertilizerAdvice.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {result.preventionTips.length > 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                  <ShieldCheck className="h-4 w-4 text-[#1B5E20]" />
                  <span>Prevention Tips</span>
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-700">
                  {result.preventionTips.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-950 flex items-start gap-2.5">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-700 mt-0.5" />
              <div>
                <div className="font-bold text-red-900 mb-0.5">Safety Notice</div>
                <p>{result.safetyNote}</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </NavigationShell>
  );
}
