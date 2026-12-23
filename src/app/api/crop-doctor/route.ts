import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getLanguageName } from '@/lib/i18n';
import type { CropDoctorResult, LanguageCode } from '@/lib/types';

interface CropDoctorRequestBody {
  imageBase64?: string;
  mimeType?: string;
  cropName?: string;
  soilType?: string;
  soilPh?: string;
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
  locationName?: string;
  weather?: {
    tempC?: number;
    humidity?: number;
    windKmh?: number;
    rainProb?: number;
    condition?: string;
  };
  language?: LanguageCode;
}

const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'] as const;

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is missing. Please add GEMINI_API_KEY to your .env.local file and restart the server to use AI Crop Disease Doctor.',
        code: 'MISSING_API_KEY',
      },
      { status: 503 }
    );
  }

  let body: CropDoctorRequestBody;
  try {
    body = (await request.json()) as CropDoctorRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const imageBase64 = body.imageBase64?.trim();
  const mimeType = body.mimeType?.trim() || 'image/jpeg';
  if (!imageBase64) {
    return NextResponse.json(
      { error: 'Please upload or capture a crop, fruit, or leaf image first.' },
      { status: 400 }
    );
  }

  const languageName = getLanguageName(body.language ?? 'en');
  const locationName = body.locationName?.trim() || 'Mysuru, Karnataka';
  const soilType = body.soilType?.trim() || 'Red Loamy';
  const cropHint = body.cropName?.trim() || 'Identify from image';

  const optionalSoilMetrics = [
    body.soilPh ? `pH: ${body.soilPh}` : null,
    body.nitrogen ? `N: ${body.nitrogen}` : null,
    body.phosphorus ? `P: ${body.phosphorus}` : null,
    body.potassium ? `K: ${body.potassium}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const weatherLine = body.weather
    ? `${body.weather.tempC ?? 'N/A'}°C, humidity ${body.weather.humidity ?? 'N/A'}%, wind ${body.weather.windKmh ?? 'N/A'} km/h, rain chance ${body.weather.rainProb ?? 'N/A'}%, condition ${body.weather.condition ?? 'unknown'}`
    : 'Weather unavailable';

  const prompt = [
    'You are an expert Indian agricultural plant pathologist and soil advisor.',
    `Analyze the attached crop/fruit/leaf image carefully for a farmer in ${locationName}.`,
    `Crop hint: ${cropHint}.`,
    `Soil type: ${soilType}${optionalSoilMetrics ? ` (${optionalSoilMetrics})` : ''}.`,
    `Current live weather: ${weatherLine}.`,
    `Write every user-facing string strictly in ${languageName} language (no emojis, clear farmer-friendly terms).`,
    'Return ONLY valid JSON with these exact keys:',
    '{',
    '  "cropName": string,',
    '  "conditionName": string,',
    '  "isHealthy": boolean,',
    '  "confidence": string (e.g. "High", "Medium", "Low" or percentage),',
    '  "symptomsFound": string[],',
    '  "fertilizerAdvice": string[],',
    '  "organicTreatments": string[],',
    '  "chemicalTreatments": string[],',
    '  "weatherAndSoilNotes": string,',
    '  "preventionTips": string[],',
    '  "safetyNote": string',
    '}',
    'The "safetyNote" must clearly advise farmers to follow product labels and verify chemical dosages with a local Raitha Samparka Kendra or KVK officer before spraying.',
  ].join('\n');

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error(`Empty response from ${model}`);
      }

      const parsed = JSON.parse(rawText) as Partial<CropDoctorResult>;
      const result: CropDoctorResult = {
        cropName:
          typeof parsed.cropName === 'string' && parsed.cropName.trim()
            ? parsed.cropName.trim()
            : cropHint,
        conditionName:
          typeof parsed.conditionName === 'string' && parsed.conditionName.trim()
            ? parsed.conditionName.trim()
            : 'Unable to determine condition',
        isHealthy: Boolean(parsed.isHealthy),
        confidence:
          typeof parsed.confidence === 'string' && parsed.confidence.trim()
            ? parsed.confidence.trim()
            : 'Medium',
        symptomsFound: sanitizeStringArray(parsed.symptomsFound),
        fertilizerAdvice: sanitizeStringArray(parsed.fertilizerAdvice),
        organicTreatments: sanitizeStringArray(parsed.organicTreatments),
        chemicalTreatments: sanitizeStringArray(parsed.chemicalTreatments),
        weatherAndSoilNotes:
          typeof parsed.weatherAndSoilNotes === 'string'
            ? parsed.weatherAndSoilNotes.trim()
            : '',
        preventionTips: sanitizeStringArray(parsed.preventionTips),
        safetyNote:
          typeof parsed.safetyNote === 'string' && parsed.safetyNote.trim()
            ? parsed.safetyNote.trim()
            : 'Always follow product labels and verify chemical dosages with your local Raitha Samparka Kendra or KVK officer before spraying.',
      };

      return NextResponse.json({ result, model }, { status: 200 });
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  const message =
    lastError instanceof Error ? lastError.message : 'Gemini API request failed.';
  return NextResponse.json(
    {
      error: `Unable to analyze the image right now. Please check your GEMINI_API_KEY in .env.local and try again. (${message})`,
      code: 'API_FAILURE',
    },
    { status: 502 }
  );
}
