import type {
  ChatMessage,
  PersonaId,
  TutorGrammarNote,
  TutorResultSnapshot,
  TutorSessionEvaluation,
} from "../types";
import { normalizePersonaId } from "../data/personas";

export const TUTOR_LAST_RESULT_KEY = "xp_tutor_last_result";
export const TUTOR_RESULT_KEY_PREFIX = "xp_tutor_result_";

export function formatElapsedTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function extractGrammarCorrections(
  messages: ChatMessage[]
): TutorGrammarNote[] {
  return messages
    .filter((m) => m.grammarCorrection?.hasError || m.betterPhrasing)
    .map((m) => ({
      original: m.grammarCorrection?.original || m.text,
      corrected: m.grammarCorrection?.corrected,
      explanation: m.grammarCorrection?.explanation,
      betterPhrasing: m.betterPhrasing,
    }));
}

export function getGradeMetadata(
  overallScore: number
): Pick<TutorSessionEvaluation, "grade" | "label" | "color" | "xpAward"> {
  if (overallScore >= 90) {
    return {
      grade: "S",
      label: "Xuất Sắc",
      color:
        "text-purple-700 dark:text-purple-300 bg-purple-500/10 border-purple-500/30",
      xpAward: 45,
    };
  }
  if (overallScore >= 80) {
    return {
      grade: "A",
      label: "Thành Thạo",
      color:
        "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
      xpAward: 35,
    };
  }
  if (overallScore >= 70) {
    return {
      grade: "B",
      label: "Khá Tốt",
      color:
        "text-[#0059bb] dark:text-sky-300 bg-[#0059bb]/10 border-[#0059bb]/30",
      xpAward: 25,
    };
  }
  return {
    grade: "C",
    label: "Cần Cố Gắng",
    color:
      "text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30",
    xpAward: 15,
  };
}

export function evaluateTutorSession(
  messages: ChatMessage[],
  personaId: PersonaId | string
): TutorSessionEvaluation {
  const userMessages = messages.filter((m) => m.role === "user");
  const userTurnsCount = userMessages.length;

  if (userTurnsCount === 0) {
    return {
      overallScore: 0,
      pronunciationScore: 0,
      fluencyScore: 0,
      intonationScore: 0,
      grammarScore: 0,
      grade: "C",
      label: "Chưa Đánh Giá",
      color:
        "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
      xpAward: 0,
      coachFeedback: "Hãy bắt đầu trò chuyện để nhận đánh giá chi tiết nhé!",
    };
  }

  const scores = userMessages.map((m) => m.pronunciationScore || 92);
  const avgPronunciation =
    scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 92;

  const grammarCorrections = extractGrammarCorrections(messages);
  const errorsCount = grammarCorrections.filter((g) => g.corrected).length;
  const grammarScore = Math.max(50, Math.min(100, 100 - errorsCount * 15));
  const fluencyScore = Math.min(100, Math.max(70, 75 + userTurnsCount * 6));
  const intonationScore = Math.min(100, Math.max(75, avgPronunciation - 3));

  const overallScore = Math.round(
    0.35 * avgPronunciation +
      0.25 * fluencyScore +
      0.2 * intonationScore +
      0.2 * grammarScore
  );

  const { grade, label, color, xpAward } = getGradeMetadata(overallScore);
  const safePersona = normalizePersonaId(personaId);

  let coachFeedback = "";
  if (safePersona === "emma") {
    coachFeedback =
      overallScore >= 85
        ? "Excellent speaking flow and natural British rhythm! Your articulation was clear and vocabulary choice was sophisticated."
        : "Good effort! Try focusing on sentence connection and linking words smoothly to elevate your fluency.";
  } else if (safePersona === "alex") {
    coachFeedback =
      overallScore >= 85
        ? "Awesome energy! Your spoken responses were sharp, direct, and sound very natural in a professional conversational setting."
        : "Keep it up! Try to expand on your thoughts by giving one more example or reason in each turn.";
  } else {
    coachFeedback =
      overallScore >= 85
        ? "Brilliant chat today! You spoke so freely and with wonderful confidence. Love your natural expressions!"
        : "You did great today! Remember that making mistakes is part of the journey. Keep practicing with me anytime!";
  }

  return {
    overallScore,
    pronunciationScore: avgPronunciation,
    fluencyScore,
    intonationScore,
    grammarScore,
    grade,
    label,
    color,
    xpAward,
    coachFeedback,
  };
}

export function saveTutorResultSnapshot(snapshot: TutorResultSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(snapshot);
    localStorage.setItem(
      `${TUTOR_RESULT_KEY_PREFIX}${snapshot.sessionId}`,
      serialized
    );
    localStorage.setItem(TUTOR_LAST_RESULT_KEY, serialized);
  } catch {}
}

export function loadTutorResultSnapshot(
  sessionId?: string | null
): TutorResultSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionId
      ? localStorage.getItem(`${TUTOR_RESULT_KEY_PREFIX}${sessionId}`)
      : localStorage.getItem(TUTOR_LAST_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.sessionId === "string" &&
      Array.isArray(parsed.messages) &&
      parsed.evaluation
    ) {
      return parsed as TutorResultSnapshot;
    }
  } catch {}
  return null;
}

export function sessionRecordToSnapshot(session: any): TutorResultSnapshot {
  const personaId = normalizePersonaId(session?.personaId);
  const messages: ChatMessage[] = Array.isArray(session?.messages)
    ? session.messages
    : [];
  const computed = evaluateTutorSession(messages, personaId);
  const overall =
    typeof session?.overallScore === "number"
      ? session.overallScore
      : computed.overallScore;
  const gradeMeta = getGradeMetadata(overall);
  const metrics = session?.evaluationMetrics || {};

  return {
    sessionId: session.sessionId,
    personaId,
    messages,
    elapsedTime: Number(session.timeSpentSeconds || 0),
    createdAt: session.createdAt || new Date().toISOString(),
    evaluation: {
      overallScore: overall,
      pronunciationScore:
        typeof metrics.pronunciationScore === "number"
          ? metrics.pronunciationScore
          : computed.pronunciationScore,
      fluencyScore:
        typeof metrics.fluencyScore === "number"
          ? metrics.fluencyScore
          : computed.fluencyScore,
      intonationScore:
        typeof metrics.intonationScore === "number"
          ? metrics.intonationScore
          : computed.intonationScore,
      grammarScore:
        typeof metrics.grammarScore === "number"
          ? metrics.grammarScore
          : computed.grammarScore,
      grade:
        session.grade === "S" ||
        session.grade === "A" ||
        session.grade === "B" ||
        session.grade === "C"
          ? session.grade
          : gradeMeta.grade,
      label: gradeMeta.label,
      color: gradeMeta.color,
      xpAward:
        typeof session.xpEarned === "number"
          ? session.xpEarned
          : gradeMeta.xpAward,
      coachFeedback: metrics.coachFeedback || computed.coachFeedback,
    },
  };
}

export function loadLocalTutorResultHistory(): any[] {
  if (typeof window === "undefined") return [];
  const items: any[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(TUTOR_RESULT_KEY_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const snap = JSON.parse(raw) as TutorResultSnapshot;
      if (snap && typeof snap.sessionId === "string" && Array.isArray(snap.messages)) {
        items.push({
          sessionId: snap.sessionId,
          mode: "tutor",
          personaId: snap.personaId,
          messages: snap.messages,
          overallScore: snap.evaluation?.overallScore ?? 85,
          grade: snap.evaluation?.grade ?? "A",
          evaluationMetrics: snap.evaluation,
          timeSpentSeconds: snap.elapsedTime ?? 0,
          xpEarned: snap.evaluation?.xpAward ?? 35,
          status: "COMPLETED",
          createdAt: snap.createdAt,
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
 * Fetches AI Tutor session history from `/api/ai/sessions?mode=tutor` and merges
 * any local result snapshots (useful when practicing before login or offline).
 */
export async function fetchTutorHistorySessions(): Promise<any[]> {
  const localItems = loadLocalTutorResultHistory();
  let remoteItems: any[] = [];

  try {
    const res = await fetch("/api/ai/sessions?mode=tutor");
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.sessions)) {
        remoteItems = data.sessions;
      }
    }
  } catch (err) {
    console.warn("Could not fetch session history:", err);
  }

  if (remoteItems.length === 0) return localItems;
  if (localItems.length === 0) return remoteItems;

  const seen = new Set(remoteItems.map((s) => s?.sessionId).filter(Boolean));
  return [...remoteItems, ...localItems.filter((s) => s?.sessionId && !seen.has(s.sessionId))];
}
