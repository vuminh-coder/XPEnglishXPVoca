import type { ClientVideoQuizData } from "@/features/listening/data/types";

export interface VideoQuizCheckResult {
  questionIndex: number;
  questionId: string;
  isCorrect: boolean;
  correctAnswer: number;
  explanation?: string;
  explanationEn?: string;
  explanationVi?: string;
}

/**
 * Calls server POST { action: "check" } to verify a single video quiz choice
 * and returns the revealed correct answer + explanation only after checking.
 */
export async function checkVideoQuizQuestion(params: {
  lessonId: string;
  questionIndex: number;
  selectedOption: number;
}): Promise<{ ok: true; result: VideoQuizCheckResult } | { ok: false; error: string }> {
  const { lessonId, questionIndex, selectedOption } = params;
  const res = await fetch(
    `/api/video-catalog/lessons/${encodeURIComponent(lessonId)}/quiz`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "check",
        questionIndex,
        selectedOption,
      }),
    }
  );

  const data = await res.json().catch(() => null);
  if (res.ok && data?.success && data?.result) {
    return { ok: true, result: data.result as VideoQuizCheckResult };
  }

  return {
    ok: false,
    error: data?.error || "Không thể kiểm tra đáp án.",
  };
}

/**
 * Merges a server-revealed question check verdict into client VideoQuizData state.
 */
export function applyQuizQuestionCheckResult(
  prev: ClientVideoQuizData | null,
  questionIndex: number,
  result: VideoQuizCheckResult
): ClientVideoQuizData | null {
  if (!prev) return prev;
  return {
    ...prev,
    questions: prev.questions.map((q, idx) =>
      idx === questionIndex
        ? {
            ...q,
            correctAnswer: result.correctAnswer,
            explanation: result.explanation ?? q.explanation,
            explanationEn: result.explanationEn ?? q.explanationEn,
            explanationVi: result.explanationVi ?? q.explanationVi,
          }
        : q
    ),
  };
}
