import type {
  ConversationDifficulty,
  ConversationGrammarNote,
  ConversationResultSnapshot,
  Message,
  PastSession,
  SessionEvaluation,
  Topic,
} from "../types";
import { aiTopics, DEFAULT_FREE_TALK_TOPIC } from "../data/aiTopics";
import {
  AI_PERSONAS,
  DEFAULT_AI_PERSONA,
  normalizeConversationPersonaId,
} from "../data/aiPersonas";
import {
  getScopedStorageKey,
  resolveActiveStorageUserId,
} from "@/shared/utils/storageKeys";
import { AI_CONVERSATION_XP_BY_GRADE } from "@/shared/constants/aiConversationXp";
import { normalizeAiPhraseKey } from "@/features/vocabulary/utils/aiSavedVocabUtils";

export const CONV_LAST_RESULT_KEY = "xp_conv_last_result";
export const CONV_RESULT_KEY_PREFIX = "xp_conv_result_";
const LEGACY_TUTOR_LAST_RESULT_KEY = "xp_tutor_last_result";
const LEGACY_TUTOR_RESULT_KEY_PREFIX = "xp_tutor_result_";

export function formatElapsedTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function getConversationTopic(
  topicId?: string | null,
  customTopic?: Topic | null
): Topic {
  if (customTopic && (!topicId || customTopic.id === topicId)) {
    return customTopic;
  }
  if (!topicId || topicId === DEFAULT_FREE_TALK_TOPIC.id) {
    return DEFAULT_FREE_TALK_TOPIC;
  }
  return aiTopics.find((t) => t.id === topicId) || customTopic || DEFAULT_FREE_TALK_TOPIC;
}

export function getConversationPersona(personaId?: string | null) {
  const safeId = normalizeConversationPersonaId(personaId);
  return AI_PERSONAS.find((p) => p.id === safeId) || DEFAULT_AI_PERSONA;
}

export function extractConversationGrammarCorrections(
  messages: Message[]
): ConversationGrammarNote[] {
  return messages
    .filter((m) => m.grammarCorrection?.hasError || m.betterPhrasing)
    .map((m) => ({
      original: m.grammarCorrection?.original || m.text,
      corrected: m.grammarCorrection?.corrected || "",
      explanation: m.grammarCorrection?.explanation,
      betterPhrasing: m.betterPhrasing,
    }));
}

export function getConversationGradeMetadata(
  overallScore: number
): Pick<SessionEvaluation, "grade" | "label" | "color" | "xpAward"> {
  if (overallScore >= 90) {
    return {
      grade: "S",
      label: "Xuất sắc",
      color: "text-brand-text bg-brand-tint border-brand-subtle",
      xpAward: AI_CONVERSATION_XP_BY_GRADE.S,
    };
  }
  if (overallScore >= 80) {
    return {
      grade: "A",
      label: "Thành thạo",
      color: "text-emerald-text bg-emerald-tint border-theme",
      xpAward: AI_CONVERSATION_XP_BY_GRADE.A,
    };
  }
  if (overallScore >= 70) {
    return {
      grade: "B",
      label: "Khá tốt",
      color: "text-brand-text bg-brand-tint border-brand-subtle",
      xpAward: AI_CONVERSATION_XP_BY_GRADE.B,
    };
  }
  return {
    grade: "C",
    label: "Cần cố gắng",
    color: "text-amber-text bg-amber-tint border-theme",
    xpAward: AI_CONVERSATION_XP_BY_GRADE.C,
  };
}

const FILLER_TURN_TOKENS = new Set([
  "hi",
  "hello",
  "hey",
  "ok",
  "okay",
  "yes",
  "yeah",
  "yep",
  "no",
  "nah",
  "sure",
  "fine",
  "good",
  "nice",
  "cool",
  "great",
  "thanks",
  "thank",
  "bye",
  "uh",
  "um",
  "hmm",
  "test",
  "testing",
  "u",
  "pls",
  "thx",
]);

const TEXTING_ONLY_TOKENS = new Set(["u", "pls", "thx"]);

const VALID_TWO_LETTER_ENGLISH = new Set([
  "am",
  "an",
  "as",
  "at",
  "be",
  "by",
  "do",
  "go",
  "he",
  "hi",
  "if",
  "in",
  "is",
  "it",
  "me",
  "my",
  "no",
  "of",
  "ok",
  "on",
  "or",
  "so",
  "to",
  "up",
  "us",
  "we",
]);

// Multi-word communicative beginner answers still qualify even when composed of polite filler words.
const A1_POLITE_MULTIWORD_SET = new Set([
  "yes please",
  "no thanks",
  "no thank you",
  "thank you",
  "thanks a lot",
  "of course",
  "excuse me",
  "see you",
  "good morning",
  "good afternoon",
  "good evening",
  "good night",
  "nice to meet you",
  "i'm fine",
  "i am fine",
  "i'm good",
  "i am good",
  "i'm okay",
  "i'm ok",
  "me too",
]);

// Zero-collision unaccented Vietnamese words to prevent Vietnamese-only text from scoring as English.
const UNACCENTED_VIETNAMESE_WORDS = new Set([
  "khong",
  "nhung",
  "nhieu",
  "nguoi",
  "duoc",
  "chua",
  "cung",
  "nhu",
  "voi",
  "cua",
  "toi",
  "hom",
  "nay",
  "ngay",
  "viec",
  "roi",
  "nhe",
  "nua",
  "dau",
  "nao",
  "vua",
  "biet",
  "hieu",
  "muon",
  "thich",
  "yeu",
  "nghe",
  "noi",
  "viet",
  "ngu",
  "uong",
  "cong",
  "truong",
  "dep",
  "xau",
  "vui",
  "buon",
  "kho",
  "luon",
  "thoi",
  "thi",
  "hoac",
  "nen",
  "neu",
  "ngoai",
  "tren",
  "duoi",
  "truoc",
  "giua",
  "nhat",
  "thap",
  "chao",
  "giup",
  "xin",
  "loi",
  "khoe",
  "chuc",
  "nhanh",
  "cham",
  "phai",
  "vay",
  "chac",
  "chuyen",
  "nha",
  "choi",
  "xem",
  "phim",
  "di",
  "lam",
  "ban",
  "gi",
]);

const STOPWORD_CONTENT_TOKENS = new Set([
  ...FILLER_TURN_TOKENS,
  "the",
  "and",
  "for",
  "are",
  "but",
  "not",
  "you",
  "all",
  "can",
  "had",
  "her",
  "was",
  "one",
  "our",
  "out",
  "has",
  "his",
  "how",
  "its",
  "may",
  "now",
  "see",
  "two",
  "way",
  "who",
  "did",
  "get",
  "let",
  "say",
  "she",
  "too",
  "use",
  "that",
  "this",
  "with",
  "have",
  "from",
  "they",
  "will",
  "would",
  "there",
  "their",
  "what",
  "about",
  "which",
  "when",
  "just",
  "like",
  "into",
  "than",
  "then",
  "them",
  "some",
  "could",
  "very",
  "also",
  "well",
  "really",
]);

interface AnalyzedTurnTokens {
  normalizedText: string;
  validEnglishTokens: string[];
  vietTokens: string[];
  numbers: string[];
  invalidAsciiTokens: string[];
}

function normalizeTurnInput(text: string): string {
  return String(text || "")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
    .trim();
}

function isRepeatedCharacterNoise(lowerToken: string): boolean {
  const plain = lowerToken.replace(/'/g, "");
  return /(.)\1{2,}/.test(plain);
}

function isValidEnglishCandidate(lowerToken: string): boolean {
  if (!/^[a-z]+(?:'[a-z]+)?$/.test(lowerToken)) return false;
  if (isRepeatedCharacterNoise(lowerToken)) return false;
  if (UNACCENTED_VIETNAMESE_WORDS.has(lowerToken)) return false;
  if (lowerToken.includes("'")) {
    return /^[a-z]+'(?:m|s|d|re|ve|ll|t)$/.test(lowerToken) || /^[a-z]+n't$/.test(lowerToken);
  }
  if (lowerToken.length >= 3) return true;
  if (lowerToken.length === 2) return VALID_TWO_LETTER_ENGLISH.has(lowerToken);
  return lowerToken === "i" || lowerToken === "a";
}

function analyzeTurnTokens(text: string): AnalyzedTurnTokens {
  const normalizedText = normalizeTurnInput(text);
  const rawTokens = normalizedText.match(/\p{L}+(?:['’]\p{L}+)?/gu) ?? [];
  const numbers = normalizedText.match(/\b\d+(?:[.,]\d+)?\b/g) ?? [];

  const validEnglishTokens: string[] = [];
  const vietTokens: string[] = [];
  const invalidAsciiTokens: string[] = [];

  for (const raw of rawTokens) {
    const lower = raw.toLowerCase();
    if (/[^\u0000-\u007f]/.test(lower) || UNACCENTED_VIETNAMESE_WORDS.has(lower)) {
      vietTokens.push(lower);
      continue;
    }
    if (isValidEnglishCandidate(lower)) {
      validEnglishTokens.push(lower);
    } else if (/^[a-z']+$/i.test(lower)) {
      invalidAsciiTokens.push(lower);
    }
  }

  return {
    normalizedText,
    validEnglishTokens,
    vietTokens,
    numbers,
    invalidAsciiTokens,
  };
}

function extractAlphabeticWords(text: string): string[] {
  return analyzeTurnTokens(text).validEnglishTokens;
}

function hasExcessivePhraseRepetition(tokens: string[]): boolean {
  if (tokens.length < 3) return false;
  const unique = new Set(tokens);
  if (unique.size <= 1) return true;

  const counts = new Map<string, number>();
  let maxFreq = 0;
  for (const t of tokens) {
    const next = (counts.get(t) ?? 0) + 1;
    counts.set(t, next);
    if (next > maxFreq) maxFreq = next;
  }
  if (maxFreq / tokens.length >= 0.65) return true;

  if (tokens.length >= 6 && unique.size / tokens.length < 0.35) {
    return true;
  }
  return false;
}

/**
 * Checks whether a user utterance reflects genuine English practice (including valid short A1
 * replies and beginner EN-VI code-switching) while blocking fillers, pure Vietnamese, URLs,
 * emoji-only turns, meaningless 2-letter pairs, and repetition loops.
 */
export function isGenuineConversationTurn(rawText: string): boolean {
  const {
    normalizedText,
    validEnglishTokens,
    vietTokens,
    numbers,
    invalidAsciiTokens,
  } = analyzeTurnTokens(rawText);

  if (normalizedText.length < 4 || validEnglishTokens.length === 0) return false;
  if (validEnglishTokens.length === 1 && numbers.length === 0) return false;
  if (invalidAsciiTokens.length > validEnglishTokens.length && validEnglishTokens.length < 2) {
    return false;
  }

  // Pure or dominant Vietnamese without substantive English framing
  const totalWords = validEnglishTokens.length + vietTokens.length;
  if (vietTokens.length > 0 && validEnglishTokens.length / Math.max(1, totalWords) < 0.22) {
    return false;
  }

  // Block word/phrase repetition spam ("banana banana banana", repeated 4x loop)
  if (hasExcessivePhraseRepetition(validEnglishTokens)) return false;

  const uniqueValid = new Set(validEnglishTokens);
  const nonFillerTokens = validEnglishTokens.filter((w) => !FILLER_TURN_TOKENS.has(w));
  const nonTextingTokens = validEnglishTokens.filter((w) => !TEXTING_ONLY_TOKENS.has(w));
  if (nonTextingTokens.length === 0) return false;

  const collapsedEnglish = validEnglishTokens.join(" ");
  if (A1_POLITE_MULTIWORD_SET.has(collapsedEnglish)) {
    return true;
  }

  // Valid A1 reply with personal/numeric context ("I am 20", "Room 101")
  if (validEnglishTokens.length >= 2 && numbers.length > 0 && nonFillerTokens.length >= 1) {
    return true;
  }

  // Require at least 2 distinct valid English words with >= 1 non-filler English word
  // and at least 1 word of >= 3 chars (or valid contraction like "i'm")
  const hasRichEnglishWord = validEnglishTokens.some(
    (w) => w.length >= 3 && !TEXTING_ONLY_TOKENS.has(w)
  );
  if (
    uniqueValid.size >= 2 &&
    nonFillerTokens.length >= 1 &&
    (hasRichEnglishWord || vietTokens.length === 0 || uniqueValid.size >= 3)
  ) {
    if (vietTokens.length >= 2 && nonFillerTokens.length === 1 && !hasRichEnglishWord) {
      return false;
    }
    return true;
  }

  return false;
}

export function countSubstantiveConversationTurns(
  messages: Array<Pick<Message, "role" | "text">>
): number {
  if (!Array.isArray(messages)) return 0;
  return messages.filter(
    (m) => m && m.role === "user" && typeof m.text === "string" && isGenuineConversationTurn(m.text)
  ).length;
}

export function countUniqueContentWords(
  messages: Array<Pick<Message, "role" | "text">>
): number {
  const unique = new Set<string>();
  for (const m of messages) {
    if (!m || m.role !== "user" || typeof m.text !== "string") continue;
    for (const w of extractAlphabeticWords(m.text)) {
      if (w.length >= 3 && !STOPWORD_CONTENT_TOKENS.has(w)) {
        unique.add(w);
      }
    }
  }
  return unique.size;
}

/**
 * Computes overall English share (excluding Vietnamese words) & total distinct valid English
 * words across user utterances so Free Talk scales fairly without over-scoring tiny/mixed turns.
 */
function summarizeEnglishRichness(
  messages: Array<Pick<Message, "role" | "text">>
): { uniqueValidEnglishWords: number; englishShare: number } {
  const uniqueEnglish = new Set<string>();
  let totalEnglish = 0;
  let totalViet = 0;

  for (const m of messages) {
    if (!m || m.role !== "user" || typeof m.text !== "string") continue;
    const analyzed = analyzeTurnTokens(m.text);
    for (const w of analyzed.validEnglishTokens) {
      uniqueEnglish.add(w);
    }
    totalEnglish += analyzed.validEnglishTokens.length;
    totalViet += analyzed.vietTokens.length;
  }

  const total = totalEnglish + totalViet;
  return {
    uniqueValidEnglishWords: uniqueEnglish.size,
    englishShare: total > 0 ? totalEnglish / total : 1,
  };
}

/**
 * Deterministic idempotent ID for saving AI grammar/phrasing corrections into SM-2.
 */
export function buildAiFixVocabId(seedText: string): string {
  const normalized = normalizeAiPhraseKey(seedText);
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hexHash = (hash >>> 0).toString(36);
  const slug = normalized
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  return `ai_fix_${hexHash}_${slug || "phrase"}`;
}

/**
 * Derives verified topic goals directly from genuine user utterances (server & client safe).
 */
export function deriveCompletedGoalIdsForTopic(
  messages: Array<Pick<Message, "role" | "text">>,
  topic: Topic,
  clientGoalIds: string[] = []
): string[] {
  const userMessages = Array.isArray(messages)
    ? messages.filter((m) => m && m.role === "user" && typeof m.text === "string")
    : [];
  const substantiveTurns = countSubstantiveConversationTurns(userMessages);
  if (substantiveTurns === 0) return [];

  const combinedText = userMessages.map((m) => m.text.toLowerCase()).join(" ");
  const clientSet = new Set(Array.isArray(clientGoalIds) ? clientGoalIds : []);
  const matchedIds = new Set<string>();

  for (let idx = 0; idx < topic.goals.length; idx++) {
    const goal = topic.goals[idx];
    const hasKeywordMatch = Array.isArray(goal.keywords)
      ? goal.keywords.some((kw) => kw && combinedText.includes(kw.toLowerCase()))
      : false;
    if (hasKeywordMatch) {
      matchedIds.add(goal.id);
    } else if (
      topic.id === DEFAULT_FREE_TALK_TOPIC.id &&
      substantiveTurns > idx
    ) {
      matchedIds.add(goal.id);
    } else if (clientSet.has(goal.id) && substantiveTurns >= idx + 2) {
      matchedIds.add(goal.id);
    }
  }

  return Array.from(matchedIds);
}

export function evaluateConversationSession({
  messages,
  topic,
  completedGoalIds,
}: {
  messages: Message[];
  topic: Topic;
  completedGoalIds: string[];
}): SessionEvaluation {
  const userMessages = messages.filter((m) => m.role === "user");
  const userTurnsCount = userMessages.length;
  if (userTurnsCount === 0) {
    return {
      overallScore: 0,
      goalsScore: 0,
      grammarScore: 0,
      interactionScore: 0,
      vocabScore: 0,
      grade: "C",
      label: "Chưa đánh giá",
      color:
        "text-sub bg-canvas-subtle border-theme",
      xpAward: 0,
    };
  }

  const substantiveTurns = countSubstantiveConversationTurns(userMessages);
  const uniqueContentWords = countUniqueContentWords(userMessages);
  const { uniqueValidEnglishWords, englishShare } = summarizeEnglishRichness(userMessages);
  const totalGoals = topic.goals.length || 3;

  const rawCompletedCount = completedGoalIds.filter((id) =>
    id.startsWith(topic.id)
  ).length;
  // Require substantive utterances before crediting goals; cap Free Talk when vocabulary breadth
  // or English share is low, while granting baseline dialogue engagement on multi-turn presets.
  const effectiveGoalsCount =
    substantiveTurns === 0
      ? 0
      : topic.id === DEFAULT_FREE_TALK_TOPIC.id
      ? Math.max(rawCompletedCount, Math.min(totalGoals, substantiveTurns))
      : rawCompletedCount > 0
      ? rawCompletedCount
      : substantiveTurns >= 2
      ? 0.9
      : 0;
  let goalsScore = Math.min(100, Math.round((effectiveGoalsCount / totalGoals) * 100));
  if (topic.id === DEFAULT_FREE_TALK_TOPIC.id && substantiveTurns > 0) {
    if (uniqueValidEnglishWords <= 2) {
      goalsScore = Math.min(goalsScore, 40);
    } else if (uniqueValidEnglishWords <= 5) {
      goalsScore = Math.min(goalsScore, 55);
    } else if (uniqueValidEnglishWords < 12) {
      goalsScore = Math.min(goalsScore, 90);
    }
  }
  const codeSwitchFactor = englishShare < 0.75 ? 0.4 + 0.6 * englishShare : 1;
  if (topic.id === DEFAULT_FREE_TALK_TOPIC.id && codeSwitchFactor < 1) {
    goalsScore = Math.round(goalsScore * codeSwitchFactor);
  }

  const corrections = extractConversationGrammarCorrections(messages);
  const errorsCount = corrections.filter((g) => g.corrected).length;
  const grammarScore =
    substantiveTurns === 0
      ? 45
      : Math.max(50, Math.min(100, 100 - errorsCount * 15));

  const interactionScore =
    substantiveTurns === 0
      ? Math.min(30, userTurnsCount * 10)
      : Math.min(100, Math.max(45, substantiveTurns * 22 + Math.min(12, Math.floor(uniqueContentWords / 2))));

  const baseVocabScore =
    substantiveTurns === 0
      ? Math.min(25, uniqueContentWords * 6)
      : Math.min(100, Math.max(45, 36 + uniqueContentWords * 4));
  const vocabScore =
    codeSwitchFactor < 1 ? Math.round(baseVocabScore * codeSwitchFactor) : baseVocabScore;

  const overallScore = Math.round(
    0.4 * goalsScore + 0.3 * grammarScore + 0.2 * interactionScore + 0.1 * vocabScore
  );

  const meta = getConversationGradeMetadata(overallScore);

  return {
    overallScore,
    goalsScore,
    grammarScore,
    interactionScore,
    vocabScore,
    ...meta,
    ...(substantiveTurns === 0 ? { xpAward: 0 } : {}),
  };
}

function legacyTutorSnapshotToConversationSnapshot(
  rawParsed: any
): ConversationResultSnapshot | null {
  if (!rawParsed || typeof rawParsed.sessionId !== "string" || !Array.isArray(rawParsed.messages)) {
    return null;
  }
  const ev = rawParsed.evaluation || {};
  const overall = typeof ev.overallScore === "number" ? ev.overallScore : 80;
  const meta = getConversationGradeMetadata(overall);
  const userTurns = rawParsed.messages.filter((m: any) => m?.role === "user").length;

  return {
    sessionId: rawParsed.sessionId,
    topicId: DEFAULT_FREE_TALK_TOPIC.id,
    personaId: normalizeConversationPersonaId(rawParsed.personaId),
    difficulty: "Beginner",
    ...(typeof rawParsed.speechSpeed === "number" ? { speechSpeed: rawParsed.speechSpeed } : {}),
    messages: rawParsed.messages,
    completedGoalIds:
      userTurns >= 3
        ? ["free_talk_g1", "free_talk_g2", "free_talk_g3"]
        : userTurns >= 2
        ? ["free_talk_g1", "free_talk_g2"]
        : userTurns >= 1
        ? ["free_talk_g1"]
        : [],
    elapsedTime: Number(rawParsed.elapsedTime || 0),
    createdAt: rawParsed.createdAt || new Date().toISOString(),
    evaluation: {
      overallScore: overall,
      goalsScore: typeof ev.fluencyScore === "number" ? ev.fluencyScore : overall,
      grammarScore: typeof ev.grammarScore === "number" ? ev.grammarScore : 90,
      interactionScore: Math.min(100, Math.max(60, userTurns * 25)),
      vocabScore: typeof ev.pronunciationScore === "number" ? ev.pronunciationScore : overall,
      grade:
        ev.grade === "S" || ev.grade === "A" || ev.grade === "B" || ev.grade === "C"
          ? ev.grade
          : meta.grade,
      label: ev.label || meta.label,
      color: ev.color || meta.color,
      xpAward: typeof ev.xpAward === "number" ? ev.xpAward : meta.xpAward,
    },
  };
}

export function saveConversationResultSnapshot(
  snapshot: ConversationResultSnapshot,
  explicitUserId?: string | null
): void {
  if (typeof window === "undefined") return;
  try {
    const uid = resolveActiveStorageUserId(explicitUserId);
    const serialized = JSON.stringify({ ...snapshot, userId: uid });
    localStorage.setItem(
      getScopedStorageKey(`${CONV_RESULT_KEY_PREFIX}${snapshot.sessionId}`, uid),
      serialized
    );
    localStorage.setItem(getScopedStorageKey(CONV_LAST_RESULT_KEY, uid), serialized);
  } catch {}
}

export function loadConversationResultSnapshot(
  sessionId?: string | null,
  explicitUserId?: string | null
): ConversationResultSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const uid = resolveActiveStorageUserId(explicitUserId);
    const raw = sessionId
      ? localStorage.getItem(getScopedStorageKey(`${CONV_RESULT_KEY_PREFIX}${sessionId}`, uid))
      : localStorage.getItem(getScopedStorageKey(CONV_LAST_RESULT_KEY, uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.sessionId === "string" &&
        Array.isArray(parsed.messages) &&
        parsed.evaluation
      ) {
        return parsed as ConversationResultSnapshot;
      }
    }

    // Legacy fallback ONLY for non-authenticated guest sessions
    if (uid === "local_user") {
      const legacyTutorRaw = sessionId
        ? localStorage.getItem(`${LEGACY_TUTOR_RESULT_KEY_PREFIX}${sessionId}`)
        : localStorage.getItem(LEGACY_TUTOR_LAST_RESULT_KEY);
      if (legacyTutorRaw) {
        return legacyTutorSnapshotToConversationSnapshot(JSON.parse(legacyTutorRaw));
      }
      const legacyConvRaw = sessionId
        ? localStorage.getItem(`${CONV_RESULT_KEY_PREFIX}${sessionId}`)
        : localStorage.getItem(CONV_LAST_RESULT_KEY);
      if (legacyConvRaw) {
        const parsed = JSON.parse(legacyConvRaw);
        if (parsed && typeof parsed.sessionId === "string" && Array.isArray(parsed.messages)) {
          return parsed as ConversationResultSnapshot;
        }
      }
    }
  } catch {}
  return null;
}

export function sessionRecordToConversationSnapshot(
  session: any
): ConversationResultSnapshot {
  const metrics = session?.evaluationMetrics || {};
  const customTopic: Topic | undefined =
    session?.customTopic || metrics?.customTopic || undefined;
  const topic = getConversationTopic(session?.topicId, customTopic);
  const persona = getConversationPersona(session?.personaId);
  const messages: Message[] = Array.isArray(session?.messages)
    ? session.messages
    : [];
  const completedGoalIds: string[] = Array.isArray(session?.completedGoalIds)
    ? session.completedGoalIds
    : Array.isArray(metrics?.completedGoalIds)
    ? metrics.completedGoalIds
    : [];

  const computed = evaluateConversationSession({
    messages,
    topic,
    completedGoalIds,
  });

  const overallScore =
    typeof session?.overallScore === "number"
      ? session.overallScore
      : computed.overallScore;
  const meta = getConversationGradeMetadata(overallScore);

  const rawDifficulty = session?.difficulty || metrics?.difficulty;
  const difficulty: ConversationDifficulty =
    rawDifficulty === "Intermediate" ||
    rawDifficulty === "Advanced" ||
    rawDifficulty === "Beginner"
      ? rawDifficulty
      : topic.level;

  return {
    sessionId: session.sessionId,
    topicId: topic.id,
    ...(customTopic ? { customTopic } : {}),
    personaId: persona.id,
    difficulty,
    ...(typeof metrics?.speechSpeed === "number" ? { speechSpeed: metrics.speechSpeed } : {}),
    messages,
    completedGoalIds,
    elapsedTime: Number(session?.timeSpentSeconds || 0),
    createdAt: session?.createdAt || new Date().toISOString(),
    ...(typeof metrics?.xpQuotaReached === "boolean"
      ? { xpQuotaReached: metrics.xpQuotaReached }
      : {}),
    evaluation: {
      overallScore,
      goalsScore:
        typeof metrics.goalsScore === "number"
          ? metrics.goalsScore
          : typeof metrics.fluencyScore === "number"
          ? metrics.fluencyScore
          : computed.goalsScore,
      grammarScore:
        typeof metrics.grammarScore === "number"
          ? metrics.grammarScore
          : computed.grammarScore,
      interactionScore:
        typeof metrics.interactionScore === "number"
          ? metrics.interactionScore
          : computed.interactionScore,
      vocabScore:
        typeof metrics.vocabScore === "number"
          ? metrics.vocabScore
          : typeof metrics.pronunciationScore === "number"
          ? metrics.pronunciationScore
          : computed.vocabScore,
      grade:
        session?.grade === "S" ||
        session?.grade === "A" ||
        session?.grade === "B" ||
        session?.grade === "C"
          ? session.grade
          : meta.grade,
      label: meta.label,
      color: meta.color,
      xpAward:
        typeof session?.xpEarned === "number"
          ? session.xpEarned
          : meta.xpAward,
    },
  };
}

export function loadLocalConversationResultHistory(explicitUserId?: string | null): PastSession[] {
  if (typeof window === "undefined") return [];
  const items: PastSession[] = [];
  const seen = new Set<string>();
  const uid = resolveActiveStorageUserId(explicitUserId);
  const expectedSuffix = `_${uid}`;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        !key ||
        (!key.startsWith(CONV_RESULT_KEY_PREFIX) &&
          !key.startsWith(LEGACY_TUTOR_RESULT_KEY_PREFIX))
      ) {
        continue;
      }
      const isConvKey = key.startsWith(CONV_RESULT_KEY_PREFIX);
      if (isConvKey) {
        const matchesUser = key.endsWith(expectedSuffix);
        if (!matchesUser && uid !== "local_user") {
          continue;
        }
      } else if (uid !== "local_user") {
        continue;
      }
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed?.userId && parsed.userId !== uid) {
        continue;
      }
      if (uid === "local_user" && isConvKey && !key.endsWith(expectedSuffix) && parsed?.userId && parsed.userId !== "local_user") {
        continue;
      }
      const snap = key.startsWith(LEGACY_TUTOR_RESULT_KEY_PREFIX)
        ? legacyTutorSnapshotToConversationSnapshot(parsed)
        : (parsed as ConversationResultSnapshot);
      if (snap && typeof snap.sessionId === "string" && Array.isArray(snap.messages) && !seen.has(snap.sessionId)) {
        seen.add(snap.sessionId);
        items.push({
          sessionId: snap.sessionId,
          topicId: snap.topicId,
          ...(snap.customTopic ? { customTopic: snap.customTopic } : {}),
          personaId: snap.personaId,
          messages: snap.messages,
          timeSpentSeconds: snap.elapsedTime ?? 0,
          overallScore: snap.evaluation?.overallScore ?? 85,
          grade: snap.evaluation?.grade ?? "A",
          xpEarned: snap.evaluation?.xpAward ?? 35,
          createdAt: snap.createdAt,
          ...({
            evaluationMetrics: snap.evaluation,
            completedGoalIds: snap.completedGoalIds,
            difficulty: snap.difficulty,
            ...(typeof snap.speechSpeed === "number" ? { speechSpeed: snap.speechSpeed } : {}),
            customTopic: snap.customTopic,
          } as Record<string, unknown>),
        });
      }
    }
  } catch {}
  return items.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/**
 * Fetches unified AI Conversation + legacy AI Tutor history from `/api/ai/sessions`
 * and merges local snapshot fallbacks when offline/unauthenticated.
 */
export async function fetchConversationHistorySessions(): Promise<PastSession[]> {
  const localItems = loadLocalConversationResultHistory();
  let remoteItems: PastSession[] = [];

  try {
    const res = await fetch("/api/ai/sessions?mode=conversation&includeLegacyTutor=true");
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.sessions)) {
        remoteItems = data.sessions;
      }
    }
  } catch (err) {
    console.warn("Could not fetch conversation session history:", err);
  }

  if (remoteItems.length === 0) return localItems;
  if (localItems.length === 0) return remoteItems;

  const seen = new Set(remoteItems.map((s) => s?.sessionId).filter(Boolean));
  return [
    ...remoteItems,
    ...localItems.filter((s) => s?.sessionId && !seen.has(s.sessionId)),
  ];
}
