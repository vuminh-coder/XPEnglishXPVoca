import { LearnedVocabulary } from "@/shared/types";
import { isVocabDueForReview } from "@/shared/utils/sm2";

const GENERIC_AI_SUBTITLES = new Set([
  "mẫu câu đàm thoại chuẩn từ ai tutor",
  "từ vựng luyện nói cùng ai",
  "thuật ngữ từ vựng",
  "standard vocabulary term",
]);

export interface AiSavedSubtitle {
  kind: "meaning" | "original";
  text: string;
}

export interface AiSavedDisplayItem {
  id: string;
  wordText: string;
  phonetic?: string;
  subtitle: AiSavedSubtitle | null;
  isDue: boolean;
  proficiency: number;
  lastPracticedMs: number;
}

/**
 * Normalizes an English word or conversation phrase for duplicate detection across
 * legacy/punctuated `vocabId` variants.
 */
export function normalizeAiPhraseKey(text: string): string {
  return String(text || "")
    .trim()
    .replace(/[.!?…]+$/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function cleanMeaningCandidate(
  candidate: unknown,
  normalizedWordKey: string
): string | null {
  const text = String(candidate || "").trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  if (GENERIC_AI_SUBTITLES.has(lower)) return null;
  if (lower.startsWith("nghĩa tiếng việt của từ ")) return null;
  if (normalizeAiPhraseKey(text) === normalizedWordKey) return null;
  return text;
}

function resolveAiSubtitle(
  raw: Record<string, unknown>,
  normalizedWordKey: string
): AiSavedSubtitle | null {
  const vnMeaning = cleanMeaningCandidate(raw.definitionVn, normalizedWordKey);
  if (vnMeaning) {
    if (vnMeaning.startsWith("Thay cho:")) {
      const cleanedOrig = vnMeaning.replace(/^Thay cho:\s*[“"]?|[”"]$/g, "").trim();
      if (cleanedOrig && normalizeAiPhraseKey(cleanedOrig) !== normalizedWordKey) {
        return { kind: "original", text: cleanedOrig };
      }
      return null;
    }
    return { kind: "meaning", text: vnMeaning };
  }

  const examples = Array.isArray(raw.examples) ? raw.examples : [];
  const originalSentence = String(examples[0] || "").trim();
  if (
    originalSentence &&
    normalizeAiPhraseKey(originalSentence) !== normalizedWordKey
  ) {
    return { kind: "original", text: originalSentence };
  }

  const enDef = cleanMeaningCandidate(raw.definition, normalizedWordKey);
  if (enDef) {
    return { kind: "meaning", text: enDef };
  }

  return null;
}

function scoreItemRichness(item: AiSavedDisplayItem): number {
  let score = 0;
  if (item.subtitle?.kind === "meaning") score += 40;
  else if (item.subtitle?.kind === "original") score += 25;
  if (item.phonetic) score += 10;
  if (/[.!?]$/.test(item.wordText)) score += 4;
  if (item.isDue) score += 2;
  score += Math.min(5, item.proficiency);
  return score;
}

/**
 * Filters AI Conversation saved words/phrases from `learned`, removes duplicate sentences
 * caused by legacy or punctuated `vocabId` hashes, strips generic filler subtitles, and sorts
 * due items before scheduled items.
 */
export function dedupeAndFormatAiSavedItems(
  learnedList: LearnedVocabulary[],
  now: Date = new Date()
): AiSavedDisplayItem[] {
  const byNormalizedKey = new Map<string, AiSavedDisplayItem>();

  for (const entry of learnedList) {
    const raw = entry as unknown as Record<string, unknown>;
    const themeId = raw.themeId;
    const vid = String(entry.vocabId || "");
    const isAiSaved =
      themeId === "t_ai_conversation_saved" ||
      themeId === "t_ai_speaking_fixes" ||
      vid.startsWith("ai_fix_");

    if (!isAiSaved) continue;

    const wordText = String(raw.word || entry.vocabId || "")
      .replace(/^ai_fix_[a-z0-9]+_/, "")
      .trim();
    if (!wordText) continue;

    const normKey = normalizeAiPhraseKey(wordText);
    if (!normKey) continue;

    const phoneticRaw = typeof raw.phonetic === "string" ? raw.phonetic.trim() : "";
    const parsedPractice = entry.lastPracticed
      ? Date.parse(String(entry.lastPracticed))
      : 0;
    const candidate: AiSavedDisplayItem = {
      id: vid || normKey,
      wordText,
      ...(phoneticRaw ? { phonetic: phoneticRaw } : {}),
      subtitle: resolveAiSubtitle(raw, normKey),
      isDue: isVocabDueForReview(entry, now),
      proficiency: Number(entry.proficiency ?? 0),
      lastPracticedMs: Number.isNaN(parsedPractice) ? 0 : parsedPractice,
    };

    const existing = byNormalizedKey.get(normKey);
    if (!existing) {
      byNormalizedKey.set(normKey, candidate);
      continue;
    }

    const candidateScore = scoreItemRichness(candidate);
    const existingScore = scoreItemRichness(existing);
    const pickCandidate =
      candidateScore > existingScore ||
      (candidateScore === existingScore &&
        candidate.lastPracticedMs > existing.lastPracticedMs);

    const winner = pickCandidate ? candidate : existing;
    const fallback = pickCandidate ? existing : candidate;
    const bestWordText =
      /[.!?…]$/.test(fallback.wordText) && !/[.!?…]$/.test(winner.wordText)
        ? fallback.wordText
        : winner.wordText;

    byNormalizedKey.set(normKey, {
      ...winner,
      wordText: bestWordText,
      phonetic: winner.phonetic || fallback.phonetic,
      subtitle: winner.subtitle || fallback.subtitle,
      isDue: winner.isDue || fallback.isDue,
      lastPracticedMs: Math.max(winner.lastPracticedMs, fallback.lastPracticedMs),
    });
  }

  return Array.from(byNormalizedKey.values()).sort((a, b) => {
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    return b.lastPracticedMs - a.lastPracticedMs;
  });
}
