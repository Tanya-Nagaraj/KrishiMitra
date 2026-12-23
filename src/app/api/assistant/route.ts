import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getLanguageName } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/types';

interface HistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AssistantRequestBody {
  messages?: HistoryMessage[];
  locationName?: string;
  soilType?: string;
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

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is missing. Please add GEMINI_API_KEY to your .env.local file and restart the server to chat with the AI Farming Assistant.',
        code: 'MISSING_API_KEY',
      },
      { status: 503 }
    );
  }

  let body: AssistantRequestBody;
  try {
    body = (await request.json()) as AssistantRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const messages = Array.isArray(body.messages)
    ? body.messages.filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
    : [];

  if (messages.length === 0) {
    return NextResponse.json(
      { error: 'Please enter a question for the AI assistant.' },
      { status: 400 }
    );
  }

  const languageName = getLanguageName(body.language ?? 'en');
  const locationName = body.locationName?.trim() || 'Mysuru, Karnataka';
  const soilType = body.soilType?.trim() || 'Not specified';
  const weatherSummary = body.weather
    ? `${body.weather.tempC ?? 'N/A'}°C, humidity ${body.weather.humidity ?? 'N/A'}%, wind ${body.weather.windKmh ?? 'N/A'} km/h, rain probability ${body.weather.rainProb ?? 'N/A'}%, condition ${body.weather.condition ?? 'unknown'}`
    : 'Unavailable';

  const systemInstruction = [
    'You are KrishiMitra AI, a practical, trustworthy agricultural advisor for Indian smallholder farmers.',
    `Active farmer location: ${locationName}.`,
    `Selected soil type: ${soilType}.`,
    `Current live weather: ${weatherSummary}.`,
    `Always reply strictly in ${languageName} language. Do not use emojis.`,
    'Keep answers concise, actionable, and tailored to the farmer’s location, weather, and soil.',
    'Whenever discussing chemical sprays or fertilizers, remind farmers to follow product labels and verify dosages with a local Raitha Samparka Kendra or KVK officer.',
  ].join('\n');

  const contents = messages.slice(-12).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text.trim() }],
  }));

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.4,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        throw new Error(`Empty response from ${model}`);
      }

      return NextResponse.json({ reply, model }, { status: 200 });
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  const message =
    lastError instanceof Error ? lastError.message : 'Gemini API request failed.';
  return NextResponse.json(
    {
      error: `Unable to reach the AI assistant right now. Please check your GEMINI_API_KEY in .env.local and try again. (${message})`,
      code: 'API_FAILURE',
    },
    { status: 502 }
  );
}
