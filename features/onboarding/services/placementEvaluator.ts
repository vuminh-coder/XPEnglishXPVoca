import {
  LEVEL_METADATA,
  PUBLIC_PLACEMENT_QUESTIONS,
  PlacementLevelCode,
  QuestionDifficulty,
} from "../data/placementQuestions";

interface AnswerKeyEntry {
  correct: number;
  explanationVn: string;
}

const PLACEMENT_ANSWER_KEY: Record<number, AnswerKeyEntry> = {
  1: {
    correct: 1,
    explanationVn: "Chủ ngữ số ít 'She' ở thì hiện tại đơn dùng động từ thêm '-es' → 'goes'.",
  },
  2: {
    correct: 0,
    explanationVn: "'already' đứng giữa 'have/has' và V3 trong câu khẳng định thì hiện tại hoàn thành.",
  },
  3: {
    correct: 1,
    explanationVn: "Chủ ngữ số ít 'The book' đi với mệnh đề quá khứ 'when I came in' → dùng 'was'.",
  },
  4: {
    correct: 2,
    explanationVn: "Câu điều kiện loại 2 luôn ưu tiên dùng 'were' cho mọi ngôi (If I were you...).",
  },
  5: {
    correct: 0,
    explanationVn: "Sau 'suggest that + S', thức giả định dùng động từ nguyên mẫu không 'to' → 'study'.",
  },
  6: {
    correct: 2,
    explanationVn: "Hành động xảy ra trước một mốc quá khứ ('By the time we arrived') dùng quá khứ hoàn thành ('had left').",
  },
  7: {
    correct: 1,
    explanationVn: "Cấu trúc so sánh kép 'The + so sánh hơn..., the + so sánh hơn...' → 'the better'.",
  },
  8: {
    correct: 1,
    explanationVn: "Sau chỗ trống là cụm danh từ 'the heavy rain' nên dùng giới từ 'Despite' (Although đi với mệnh đề).",
  },
  9: {
    correct: 1,
    explanationVn: "Cấu trúc 'insist on + V-ing' (khăng khăng làm gì) → 'completing'.",
  },
  10: {
    correct: 1,
    explanationVn: "Đảo ngữ điều kiện loại 3 'Had + S + V3' đi với mệnh đề chính 'S + would have + V3' → 'would have acted'.",
  },
};

export interface PlacementQuestionBreakdown {
  id: number;
  text: string;
  topic: string;
  difficulty: QuestionDifficulty;
  options: readonly [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanationVn: string;
}

export interface PlacementEvaluationResult {
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  levelCode: PlacementLevelCode;
  cefrRange: string;
  labelVn: string;
  summaryVn: string;
  recommendedStartPath: string;
  recommendedStartLabel: string;
  rawXpEarned: number;
  breakdown: PlacementQuestionBreakdown[];
}

export function normalizePlacementLevel(rawLevel: unknown): PlacementLevelCode {
  const s = String(rawLevel || "").toLowerCase();
  if (s.includes("adv") || s.includes("c1") || s.includes("c2")) return "Advanced";
  if (s.includes("beg") || s.includes("a1") || s.includes("a2")) return "Beginner";
  return "Intermediate";
}

export function buildEvaluationFromSelectedLevel(
  levelInput: unknown
): PlacementEvaluationResult {
  const levelCode = normalizePlacementLevel(levelInput);
  const meta = LEVEL_METADATA[levelCode];
  return {
    score: 0,
    maxScore: 20,
    correctCount: 0,
    totalQuestions: PUBLIC_PLACEMENT_QUESTIONS.length,
    percentage: 0,
    levelCode: meta.levelCode,
    cefrRange: meta.cefrRange,
    labelVn: meta.labelVn,
    summaryVn: meta.summaryVn,
    recommendedStartPath: meta.recommendedStartPath,
    recommendedStartLabel: meta.recommendedStartLabel,
    rawXpEarned: 0,
    breakdown: [],
  };
}

/**
 * Authoritative server-side scorer for the 10-question placement test.
 * Never trusts client-computed scores or client-supplied XP values.
 */
export function evaluatePlacementSubmission(
  rawAnswers: Record<string | number, unknown> | null | undefined
): PlacementEvaluationResult {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;

  const breakdown: PlacementQuestionBreakdown[] = PUBLIC_PLACEMENT_QUESTIONS.map((q) => {
    const weight = q.difficulty === "easy" ? 1 : q.difficulty === "medium" ? 2 : 3;
    maxScore += weight;

    const key = PLACEMENT_ANSWER_KEY[q.id];
    const rawChoice = rawAnswers?.[q.id] ?? rawAnswers?.[String(q.id)];
    const parsedChoice =
      typeof rawChoice === "number" && Number.isInteger(rawChoice) && rawChoice >= 0 && rawChoice < 4
        ? rawChoice
        : null;

    const isCorrect = parsedChoice !== null && parsedChoice === key.correct;
    if (isCorrect) {
      score += weight;
      correctCount += 1;
    }

    return {
      id: q.id,
      text: q.text,
      topic: q.topic,
      difficulty: q.difficulty,
      options: q.options,
      selectedIndex: parsedChoice,
      correctIndex: key.correct,
      isCorrect,
      explanationVn: key.explanationVn,
    };
  });

  const levelCode: PlacementLevelCode =
    score >= 16 ? "Advanced" : score >= 8 ? "Intermediate" : "Beginner";
  const meta = LEVEL_METADATA[levelCode];
  const percentage = Math.round((correctCount / PUBLIC_PLACEMENT_QUESTIONS.length) * 100);
  const rawXpEarned = Math.min(100, Math.max(30, score * 5 + 30));

  return {
    score,
    maxScore,
    correctCount,
    totalQuestions: PUBLIC_PLACEMENT_QUESTIONS.length,
    percentage,
    levelCode: meta.levelCode,
    cefrRange: meta.cefrRange,
    labelVn: meta.labelVn,
    summaryVn: meta.summaryVn,
    recommendedStartPath: meta.recommendedStartPath,
    recommendedStartLabel: meta.recommendedStartLabel,
    rawXpEarned,
    breakdown,
  };
}
