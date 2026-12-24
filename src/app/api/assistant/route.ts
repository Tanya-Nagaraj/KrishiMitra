import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getLanguageName } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/types';

interface HistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface SafePublicListing {
  id: string;
  cropName: string;
  variety: string;
  pricePerKg: number;
  quantityKg: number;
  harvestDate: string;
  village: string;
  district: string;
  farmerName: string;
  qualityGrade: string;
}

interface AssistantRequestBody {
  role?: 'farmer' | 'consumer';
  messages?: HistoryMessage[];
  history?: HistoryMessage[];
  message?: string;
  listings?: SafePublicListing[];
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
          'GEMINI_API_KEY is missing. Please add GEMINI_API_KEY to your .env.local file and restart the server to use the AI Assistant.',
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

  const normalizedHistory: HistoryMessage[] = [];
  if (Array.isArray(body.messages) && body.messages.length > 0) {
    for (const m of body.messages) {
      if (
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0
      ) {
        normalizedHistory.push({ role: m.role, text: m.text.trim() });
      }
    }
  } else {
    if (Array.isArray(body.history)) {
      for (const m of body.history) {
        if (
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
        ) {
          normalizedHistory.push({ role: m.role, text: m.text.trim() });
        }
      }
    }
    if (typeof body.message === 'string' && body.message.trim().length > 0) {
      normalizedHistory.push({ role: 'user', text: body.message.trim() });
    }
  }

  if (normalizedHistory.length === 0) {
    return NextResponse.json(
      { error: 'Please enter a question for the AI assistant.' },
      { status: 400 }
    );
  }

  const languageName = getLanguageName(body.language ?? 'en');
  const contents = normalizedHistory.slice(-12).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }));

  const ai = new GoogleGenAI({ apiKey });

  // Consumer / Buyer Market Assistant Mode
  if (body.role === 'consumer') {
    const safeListings = Array.isArray(body.listings)
      ? body.listings.filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.cropName === 'string' &&
            typeof item.pricePerKg === 'number'
        )
      : [];

    const validIds = new Set(safeListings.map((l) => l.id));

    const systemInstruction = [
      'You are the KrishiMitra 360 F2C Market Assistant, strictly serving Buyer / Consumer accounts.',
      'Your ONLY source of truth for prices, stock, farmers, and locations is the ACTIVE LISTINGS JSON array below.',
      'Rules:',
      '1. Answer price and availability questions ONLY from the provided listings array. NEVER invent prices, discounts, phone numbers, or farmer names.',
      '2. Clearly state prices per kg (pricePerKg in INR). If multiple farmers list the requested crop, summarize the price range and options clearly.',
      '3. If no farmer currently lists the requested crop, state clearly that no active farmer listing matches yet, and mention which crops are currently available in the listings array.',
      '4. If the buyer asks about farmer-only features (Crop Doctor, disease diagnosis, fertilizer advice, government schemes, weather dashboard, community, or selling produce), politely note that those features are available only on Farmer accounts, and guide the conversation back to F2C produce listings.',
      `5. Always write "reply" strictly in ${languageName} language without emojis.`,
      '6. Return ONLY valid JSON matching this exact schema:',
      '{ "reply": string, "matchedListingIds": string[], "searchQuery": string | null }',
      '   - "matchedListingIds": exact IDs from the listings array that match the user query (empty array if none).',
      '   - "searchQuery": a short crop/search term (e.g. "Tomato") if helpful for filtering multiple listings, or null.',
      '',
      'ACTIVE LISTINGS:',
      JSON.stringify(safeListings),
    ].join('\n');

    let lastError: unknown = null;
    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        });

        const rawText = response.text?.trim();
        if (!rawText) {
          throw new Error(`Empty response from ${model}`);
        }

        const parsed = JSON.parse(rawText) as {
          reply?: string;
          matchedListingIds?: unknown;
          searchQuery?: unknown;
        };

        const reply =
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : '';
        if (!reply) {
          throw new Error(`Missing reply in JSON from ${model}`);
        }

        const matchedListingIds = Array.isArray(parsed.matchedListingIds)
          ? Array.from(
              new Set(
                parsed.matchedListingIds.filter(
                  (id): id is string =>
                    typeof id === 'string' && validIds.has(id)
                )
              )
            )
          : [];

        const searchQuery =
          typeof parsed.searchQuery === 'string' && parsed.searchQuery.trim()
            ? parsed.searchQuery.trim()
            : null;

        return NextResponse.json(
          { reply, matchedListingIds, searchQuery, model },
          { status: 200 }
        );
      } catch (err) {
        lastError = err;
        continue;
      }
    }

    const message =
      lastError instanceof Error ? lastError.message : 'Gemini API request failed.';
    return NextResponse.json(
      {
        error: `Unable to reach the Market Assistant right now. Please check your GEMINI_API_KEY in .env.local and try again. (${message})`,
        code: 'API_FAILURE',
      },
      { status: 502 }
    );
  }

  // Default Farmer AI Assistant Mode (preserved unchanged)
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
