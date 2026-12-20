import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { resolveApiErrorStatus } from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const MAX_TARGET_TEXT_CHARS = 600;
const MAX_SPOKEN_TEXT_CHARS = 1000;
const MAX_WORD_COUNT = 120;
const MAX_WORD_CHARS = 64;

/** Space-optimized O(min(len1, len2)) Levenshtein distance calculation. */
function getLevenshteinDistance(s1: string, s2: string): number {
  if (s1 === s2) return 0;
  let a = s1;
  let b = s2;
  if (a.length < b.length) {
    a = s2;
    b = s1;
  }
  const len1 = a.length;
  const len2 = b.length;
  if (len2 === 0) return len1;

  let prev = new Array<number>(len2 + 1);
  let curr = new Array<number>(len2 + 1);
  for (let j = 0; j <= len2; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    curr[0] = i;
    const ch1 = a[i - 1];
    for (let j = 1; j <= len2; j++) {
      const cost = ch1 === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[len2];
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (
      isRateLimited(`ai_pronunciation_${userId}`, 30, 60 * 1000) ||
      (await isDistributedRateLimited(`ai_pronunciation_${userId}`, 30, 60 * 1000))
    ) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { spokenText, targetText } = body as Record<string, unknown>;
    if (typeof spokenText !== "string" || typeof targetText !== "string") {
      return NextResponse.json(
        { error: "spokenText and targetText must be strings" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const trimmedSpoken = spokenText.trim();
    const trimmedTarget = targetText.trim();
    if (!trimmedSpoken || !trimmedTarget) {
      return NextResponse.json(
        { error: "Missing spokenText or targetText" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (
      trimmedTarget.length > MAX_TARGET_TEXT_CHARS ||
      trimmedSpoken.length > MAX_SPOKEN_TEXT_CHARS
    ) {
      return NextResponse.json(
        { error: "Văn bản vượt quá độ dài tối đa cho phép." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Clean and split words
    const cleanWord = (w: string) =>
      w
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
        .trim()
        .slice(0, MAX_WORD_CHARS);

    const spokenWords = trimmedSpoken.split(/\s+/).map(cleanWord).filter(Boolean);
    const targetWordsOriginal = trimmedTarget.split(/\s+/);
    const targetWordsClean = targetWordsOriginal.map(cleanWord).filter(Boolean);

    if (spokenWords.length > MAX_WORD_COUNT || targetWordsOriginal.length > MAX_WORD_COUNT) {
      return NextResponse.json(
        { error: `Số lượng từ vượt quá giới hạn tối đa (${MAX_WORD_COUNT} từ).` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Map each target word to see if it exists in spoken words or is close enough
    let correctCount = 0;
    const wordsFeedback = targetWordsOriginal.map((origWord: string) => {
      const cleanTargetWord = cleanWord(origWord);
      if (!cleanTargetWord) return { word: origWord, isCorrect: true };

      // Find best match in spoken words
      let isWordCorrect = false;
      let bestDiff = 999;
      let matchedIndex = -1;
      const maxAllowedDist = Math.max(1, Math.floor(cleanTargetWord.length * 0.3));

      for (let i = 0; i < spokenWords.length; i++) {
        const spoken = spokenWords[i];
        if (Math.abs(cleanTargetWord.length - spoken.length) > maxAllowedDist) {
          continue;
        }
        const dist = getLevenshteinDistance(cleanTargetWord, spoken);
        if (dist < bestDiff) {
          bestDiff = dist;
          matchedIndex = i;
        }
      }

      // If word distance is small enough (relative to word length), it's correct
      if (bestDiff <= maxAllowedDist && matchedIndex !== -1) {
        isWordCorrect = true;
        correctCount++;
        // Remove matched word so it's not matched twice
        spokenWords.splice(matchedIndex, 1);
      }

      return {
        word: origWord,
        isCorrect: isWordCorrect,
      };
    });

    const overallScore =
      targetWordsClean.length > 0
        ? Math.round((correctCount / targetWordsClean.length) * 100)
        : 100;

    return NextResponse.json(
      {
        success: true,
        score: overallScore,
        isCorrect: overallScore >= 80,
        words: wordsFeedback,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể chấm điểm phát âm lúc này.") },
      { status: resolveApiErrorStatus(error, 500), headers: NO_STORE_HEADERS }
    );
  }
}