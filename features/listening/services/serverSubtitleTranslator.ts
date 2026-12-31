/**
 * Server-only subtitle translation fallback using Gemini.
 * Invoked only when free Google Translate (GTX) misses lines or returns 429,
 * keeping `subtitleTranslateHelper.ts` strictly isomorphic and secret-free.
 */

import {
  GEMINI_MODELS,
  buildGeminiEndpointUrl,
  buildGeminiRequestInit,
  getServerGeminiApiKey,
} from "@/infrastructure/security/aiGuard";
import type { SubtitleTranslateOptions } from "@/features/listening/services/subtitleTranslateHelper";

/**
 * Translates a bounded slice of English subtitle lines into Vietnamese using Gemini.
 * Returns a positional array matching `texts.length` (with `null` on failure per item).
 */
export async function translateTextsWithGeminiFallback(
  texts: string[]
): Promise<(string | null)[]> {
  if (!Array.isArray(texts) || texts.length === 0) return [];

  const apiKey = getServerGeminiApiKey();
  if (!apiKey) {
    return texts.map(() => null);
  }

  const boundedTexts = texts.slice(0, 25).map((t) => String(t || "").trim().slice(0, 400));
  const indexedPayload = boundedTexts.map((t, idx) => `${idx}: ${t}`).join("\n");

  const prompt = `Translate each English subtitle line below into concise, natural Vietnamese suitable for English learners.
CRITICAL RULES:
1. Return ONLY a raw JSON array of strings with EXACTLY ${boundedTexts.length} items, in the exact same order (index 0 to ${boundedTexts.length - 1}).
2. Never merge, skip, or add lines. Do not include numbering prefixes in the Vietnamese strings.
3. No markdown code blocks.

Lines:
${indexedPayload}`;

  for (const modelName of GEMINI_MODELS) {
    try {
      const res = await fetch(
        buildGeminiEndpointUrl(modelName),
        buildGeminiRequestInit(
          apiKey,
          {
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 2500,
              responseMimeType: "application/json",
            },
          },
          7500
        )
      );

      if (res.status === 401 || res.status === 403) {
        return texts.map(() => null);
      }
      if (!res.ok) continue;

      const data = await res.json();
      let rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      rawText = rawText
        .trim()
        .replace(/^```json/i, "")
        .replace(/^```/i, "")
        .replace(/```$/i, "")
        .trim();
      const jsonMatch = rawText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) continue;

      const parsed = JSON.parse(jsonMatch[0]);
      if (!Array.isArray(parsed) || parsed.length !== boundedTexts.length) continue;

      return texts.map((orig, idx) => {
        if (idx >= boundedTexts.length) return null;
        const candidate = typeof parsed[idx] === "string" ? parsed[idx].trim() : "";
        if (!candidate || candidate.toLowerCase() === orig.trim().toLowerCase()) {
          return null;
        }
        return candidate;
      });
    } catch {
      continue;
    }
  }

  return texts.map(() => null);
}

export const SERVER_SUBTITLE_TRANSLATE_OPTIONS: SubtitleTranslateOptions = {
  fallbackTranslator: translateTextsWithGeminiFallback,
};
