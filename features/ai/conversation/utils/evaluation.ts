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
      label: "Xuất Sắc",
      color: "text-purple-700 dark:text-purple-300 bg-purple-500/10 border-purple-500/30",
      xpAward: 45,
    };
  }
  if (overallScore >= 80) {
    return {
      grade: "A",
      label: "Thành Thạo",
      color: "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
      xpAward: 35,
    };
  }
  if (overallScore >= 70) {
    return {
      grade: "B",
      label: "Khá Tốt",
      color: "text-brand-text bg-brand-tint border-brand-subtle",
      xpAward: 25,
    };
  }
  return {
    grade: "C",
    label: "Cần Cố Gắng",
    color: "text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30",
    xpAward: 15,
  };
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
  const userTurnsCount = messages.filter((m) => m.role === "user").length;
  if (userTurnsCount === 0) {
    return {
      overallScore: 0,
      goalsScore: 0,
      grammarScore: 0,
      interactionScore: 0,
      vocabScore: 0,
      grade: "C",
      label: "Chưa Đánh Giá",
      color:
        "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
      xpAward: 0,
    };
  }

  const rawCompletedCount = completedGoalIds.filter((id) =>
    id.startsWith(topic.id)
  ).length;
  const totalGoals = topic.goals.length || 3;
  // In free-talk mode, natural multi-turn participation should count fairly alongside keyword matches
  const effectiveGoalsCount =
    topic.id === DEFAULT_FREE_TALK_TOPIC.id
      ? Math.max(rawCompletedCount, Math.min(totalGoals, userTurnsCount))
      : rawCompletedCount;
  const goalsScore = Math.min(100, Math.round((effectiveGoalsCount / totalGoals) * 100));

  const corrections = extractConversationGrammarCorrections(messages);
  const errorsCount = corrections.filter((g) => g.corrected).length;
  const grammarScore = Math.max(50, Math.min(100, 100 - errorsCount * 15));
  const interactionScore = Math.min(100, Math.max(60, userTurnsCount * 25));
  const vocabScore = Math.min(100, Math.max(65, 60 + userTurnsCount * 10));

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
    messages,
    completedGoalIds,
    elapsedTime: Number(session?.timeSpentSeconds || 0),
    createdAt: session?.createdAt || new Date().toISOString(),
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
