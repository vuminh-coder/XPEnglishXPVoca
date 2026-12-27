export type PracticeSkillMode = "dictation" | "shadowing";

export interface DualModeProgressSummary {
  dictationCompleted: number;
  shadowingCompleted: number;
  dictationStatus: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  shadowingStatus: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

function countNumericItems(arr: unknown): number {
  if (!Array.isArray(arr)) return 0;
  return new Set(arr.map((x) => String(x))).size;
}

/**
 * Evaluates independent Dictation & Shadowing progress from a `ListeningProgress` row
 * without letting Shadowing completions falsely mark Dictation as COMPLETED (and vice versa).
 */
export function evaluateDualModeLessonProgress(
  progressRow: {
    status?: string | null;
    completedSentences?: unknown;
    inlineAiScores?: unknown;
  } | null | undefined,
  totalSentences = 0
): DualModeProgressSummary {
  if (!progressRow) {
    return {
      dictationCompleted: 0,
      shadowingCompleted: 0,
      dictationStatus: "NOT_STARTED",
      shadowingStatus: "NOT_STARTED",
    };
  }

  const scoresObj =
    progressRow.inlineAiScores &&
    typeof progressRow.inlineAiScores === "object" &&
    !Array.isArray(progressRow.inlineAiScores)
      ? (progressRow.inlineAiScores as Record<string, unknown>)
      : null;

  const hasExplicitShadowingArr = Array.isArray(scoresObj?.__shadowingDone);
  const hasExplicitShadowingBool = scoresObj?.__shadowingDone === true;
  let shadowingCompleted = hasExplicitShadowingArr
    ? countNumericItems(scoresObj!.__shadowingDone)
    : 0;

  let hasHighAiScore = false;
  if (scoresObj) {
    let scorePassedCount = 0;
    for (const [k, v] of Object.entries(scoresObj)) {
      if (k.startsWith("__")) continue;
      const numericScore =
        typeof v === "number"
          ? v
          : v && typeof v === "object" && typeof (v as { overall?: unknown }).overall === "number"
            ? (v as { overall: number }).overall
            : null;
      if (numericScore !== null && numericScore >= 80) {
        scorePassedCount += 1;
        hasHighAiScore = true;
      }
    }
    if (!hasExplicitShadowingArr && scorePassedCount > 0) {
      shadowingCompleted = scorePassedCount;
    }
  }

  const hasShadowingEvidence =
    hasExplicitShadowingArr || hasExplicitShadowingBool || hasHighAiScore;
  const hasExplicitDictationArr = Array.isArray(scoresObj?.__dictationDone);
  const hasExplicitDictationBool = scoresObj?.__dictationDone === true;
  const legacyCount = countNumericItems(progressRow.completedSentences);

  let dictationCompleted = 0;
  if (hasExplicitDictationArr) {
    dictationCompleted = countNumericItems(scoresObj!.__dictationDone);
  } else if (hasExplicitDictationBool || !hasShadowingEvidence) {
    dictationCompleted = legacyCount;
  }

  const safeTotal = totalSentences > 0 ? totalSentences : 0;

  const resolveStatus = (
    doneCount: number,
    allowLegacyRowCompleted: boolean,
    explicitFlagDone = false
  ): "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" => {
    if (explicitFlagDone) return "COMPLETED";
    if (safeTotal > 0) {
      if (doneCount >= safeTotal) return "COMPLETED";
      if (doneCount > 0) return "IN_PROGRESS";
      if (allowLegacyRowCompleted && progressRow.status === "COMPLETED") return "COMPLETED";
      return "NOT_STARTED";
    }
    if (allowLegacyRowCompleted && progressRow.status === "COMPLETED") return "COMPLETED";
    if (doneCount > 0) return "IN_PROGRESS";
    return "NOT_STARTED";
  };

  const dictationStatus = resolveStatus(
    dictationCompleted,
    hasExplicitDictationArr
      ? dictationCompleted > 0
      : hasExplicitDictationBool || !hasShadowingEvidence,
    hasExplicitDictationBool
  );
  const shadowingStatus = resolveStatus(
    shadowingCompleted,
    false,
    hasExplicitShadowingBool
  );

  return {
    dictationCompleted,
    shadowingCompleted,
    dictationStatus,
    shadowingStatus,
  };
}
