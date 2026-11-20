import type {
  ConversationDifficulty,
  ConversationGrammarNote,
  ConversationResultSnapshot,
  Message,
  PastSession,
  SessionEvaluation,
  Topic,
} from "../types";
import { aiTopics } from "../data/aiTopics";
import { AI_PERSONAS, DEFAULT_AI_PERSONA } from "../data/aiPersonas";

export const CONV_LAST_RESULT_KEY = "xp_conv_last_result";
export const CONV_RESULT_KEY_PREFIX = "xp_conv_result_";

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
  return aiTopics.find((t) => t.id === topicId) || customTopic || aiTopics[0];
}

export function getConversationPersona(personaId?: string | null) {
  return AI_PERSONAS.find((p) => p.id === personaId) || DEFAULT_AI_PERSONA;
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
      color: "text-[#0059bb] dark:text-sky-300 bg-[#0059bb]/10 border-[#0059bb]/30",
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

  const completedGoalsCount = completedGoalIds.filter((id) =>
    id.startsWith(topic.id)
  ).length;
  const totalGoals = topic.goals.length || 3;
  const goalsScore = Math.min(100, Math.round((completedGoalsCount / totalGoals) * 100));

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

export function saveConversationResultSnapshot(
  snapshot: ConversationResultSnapshot
): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(snapshot);
    localStorage.setItem(
      `${CONV_RESULT_KEY_PREFIX}${snapshot.sessionId}`,
      serialized
    );
    localStorage.setItem(CONV_LAST_RESULT_KEY, serialized);
  } catch {}
}

export function loadConversationResultSnapshot(
  sessionId?: string | null
): ConversationResultSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionId
      ? localStorage.getItem(`${CONV_RESULT_KEY_PREFIX}${sessionId}`)
      : localStorage.getItem(CONV_LAST_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.sessionId === "string" &&
      Array.isArray(parsed.messages) &&
      parsed.evaluation
    ) {
      return parsed as ConversationResultSnapshot;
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

export function loadLocalConversationResultHistory(): PastSession[] {
  if (typeof window === "undefined") return [];
  const items: PastSession[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(CONV_RESULT_KEY_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const snap = JSON.parse(raw) as ConversationResultSnapshot;
      if (snap && typeof snap.sessionId === "string" && Array.isArray(snap.messages)) {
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
          ...( { evaluationMetrics: snap.evaluation, completedGoalIds: snap.completedGoalIds, difficulty: snap.difficulty, customTopic: snap.customTopic } as Record<string, unknown> ),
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
 * Fetches AI Conversation history from `/api/ai/sessions?mode=conversation`
 * and merges local snapshot fallbacks when offline/unauthenticated.
 */
export async function fetchConversationHistorySessions(): Promise<PastSession[]> {
  const localItems = loadLocalConversationResultHistory();
  let remoteItems: PastSession[] = [];

  try {
    const res = await fetch("/api/ai/sessions?mode=conversation");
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
