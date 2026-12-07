import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { GOV_SCHEMES } from '@/lib/data/schemes';
import { getLanguageName } from '@/lib/i18n';
import { buildLocalizedSchemeGuideFallback } from '@/lib/ai-fallbacks';
import type { LanguageCode, SchemeGuideResponse } from '@/lib/types';

export async function POST(request: Request) {
  let schemeId = 'pm-kisan';
  let language: LanguageCode = 'en';

  try {
    const body = (await request.json()) as {
      schemeId?: string;
      language?: LanguageCode;
    };
    if (body.schemeId) {
      schemeId = body.schemeId;
    }
    if (body.language) {
      language = body.language;
    }
  } catch {
    // Use defaults on invalid JSON
  }

  const scheme =
    GOV_SCHEMES.find((s) => s.id === schemeId) ?? GOV_SCHEMES[0];
  const fallback = buildLocalizedSchemeGuideFallback(scheme, language);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(fallback, { status: 200 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const languageName = getLanguageName(language);

    const prompt = [
      `You are an Indian agriculture scheme assistant helping a smallholder farmer apply for "${scheme.name}" (${scheme.code}).`,
      `State scope: ${scheme.stateScope}. Benefit: ${scheme.benefitSummary}. Deadline: ${scheme.deadline}. Portal: ${scheme.officialPortal}.`,
      `Required documents: ${scheme.requiredDocuments.join(', ')}.`,
      `Explain step-by-step how to apply clearly and simply in ${languageName} language (no emojis).`,
      `Return ONLY valid JSON with keys: "steps" (array of 4 concise action strings), "tips" (1 short practical tip string), "helpline" (string mentioning ${scheme.officialPortal} and Kisan Call Centre 1800-180-1551).`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return NextResponse.json(fallback, { status: 200 });
    }

    const parsed = JSON.parse(rawText) as Partial<SchemeGuideResponse>;
    if (
      Array.isArray(parsed.steps) &&
      parsed.steps.length > 0 &&
      typeof parsed.tips === 'string' &&
      typeof parsed.helpline === 'string'
    ) {
      const result: SchemeGuideResponse = {
        steps: parsed.steps.slice(0, 6).map(String),
        tips: parsed.tips,
        helpline: parsed.helpline,
        source: 'gemini',
      };
      return NextResponse.json(result, { status: 200 });
    }

    return NextResponse.json(fallback, { status: 200 });
  } catch {
    return NextResponse.json(fallback, { status: 200 });
  }
}
