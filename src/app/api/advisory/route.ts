import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { WEATHER_BY_DISTRICT } from '@/lib/data/weather';
import { getLanguageName } from '@/lib/i18n';
import { buildLocalizedAdvisoryFallback } from '@/lib/ai-fallbacks';
import type {
  AdvisoryResponse,
  DailyForecast,
  DistrictId,
  DistrictWeather,
  LanguageCode,
  WeatherCondition,
} from '@/lib/types';

interface AdvisoryRequestBody {
  districtId?: DistrictId;
  language?: LanguageCode;
  locationName?: string;
  state?: string;
  tempC?: number;
  humidity?: number;
  windKmh?: number;
  rainProb?: number;
  condition?: WeatherCondition;
  soilMoistureLabel?: string;
  daily?: DailyForecast[];
}

export async function POST(request: Request) {
  let districtId: DistrictId = 'mysuru';
  let language: LanguageCode = 'en';
  let body: AdvisoryRequestBody = {};

  try {
    body = (await request.json()) as AdvisoryRequestBody;
    if (body.districtId && WEATHER_BY_DISTRICT[body.districtId]) {
      districtId = body.districtId;
    }
    if (body.language) {
      language = body.language;
    }
  } catch {
    // Use defaults if request body is malformed
  }

  const baseWeather = WEATHER_BY_DISTRICT[districtId];
  const weather: DistrictWeather = {
    ...baseWeather,
    name: body.locationName?.trim() || baseWeather.name,
    state: body.state?.trim() || baseWeather.state,
    tempC: typeof body.tempC === 'number' ? body.tempC : baseWeather.tempC,
    humidity: typeof body.humidity === 'number' ? body.humidity : baseWeather.humidity,
    windKmh: typeof body.windKmh === 'number' ? body.windKmh : baseWeather.windKmh,
    rainProb: typeof body.rainProb === 'number' ? body.rainProb : baseWeather.rainProb,
    condition: body.condition ?? baseWeather.condition,
    soilMoistureLabel: body.soilMoistureLabel || baseWeather.soilMoistureLabel,
    daily: Array.isArray(body.daily) && body.daily.length > 0 ? body.daily : baseWeather.daily,
  };

  const fallback = buildLocalizedAdvisoryFallback(weather, language);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(fallback, { status: 200 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const languageName = getLanguageName(language);

    const prompt = [
      `You are an Indian agricultural extension advisor helping smallholder farmers in ${weather.name}, ${weather.state}.`,
      `Current weather: ${weather.tempC}°C, condition ${weather.condition}, humidity ${weather.humidity}%, wind ${weather.windKmh} km/h, rain probability ${weather.rainProb}%, soil moisture ${weather.soilMoistureLabel}.`,
      `5-day outlook rain probabilities: ${weather.daily.map((d) => `${d.dateLabel}:${d.rainProb}%`).join(', ')}.`,
      `Write concise, practical farm advice strictly in ${languageName} language (no emojis, simple farmer-friendly words).`,
      `Return ONLY valid JSON with keys: "summary", "irrigationTip", "sowingTip", "sprayingTip". Each field should be 1-2 short sentences.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return NextResponse.json(fallback, { status: 200 });
    }

    const parsed = JSON.parse(rawText) as Partial<AdvisoryResponse>;
    if (
      parsed.summary &&
      parsed.irrigationTip &&
      parsed.sowingTip &&
      parsed.sprayingTip
    ) {
      const result: AdvisoryResponse = {
        summary: parsed.summary,
        irrigationTip: parsed.irrigationTip,
        sowingTip: parsed.sowingTip,
        sprayingTip: parsed.sprayingTip,
        source: 'gemini',
      };
      return NextResponse.json(result, { status: 200 });
    }

    return NextResponse.json(fallback, { status: 200 });
  } catch {
    return NextResponse.json(fallback, { status: 200 });
  }
}
