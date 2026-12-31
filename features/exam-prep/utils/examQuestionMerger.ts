import { ExamPaper, ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";

function normalizeSingleQuestion(
  q: Partial<ExamQuestion> & { id: string },
  fallbackIndex: number,
): ExamQuestion {
  return {
    id: q.id,
    partNumber: q.partNumber ?? 1,
    partTitle: q.partTitle || `Part ${q.partNumber ?? 1}`,
    section: q.section || "READING",
    audioUrl: q.audioUrl,
    passageText: q.passageText,
    imageUrl: q.imageUrl,
    questionText: q.questionText || `Question ${fallbackIndex + 1}`,
    options: Array.isArray(q.options) ? q.options : [],
    correctAnswer: q.correctAnswer || "A",
    explanation: q.explanation || "",
    speakingPrompt: q.speakingPrompt,
    preparationTimeSeconds: q.preparationTimeSeconds,
    speakingTimeSeconds: q.speakingTimeSeconds,
    sampleAudioUrl: q.sampleAudioUrl,
    writingPrompt: q.writingPrompt,
    minWordCount: q.minWordCount,
    sampleEssay: q.sampleEssay,
  };
}

/**
 * Merges DB-projected exam questions with the verified static exam paper definition
 * so rich passage text, images, and Speaking/Writing studio metadata are preserved even
 * when PostgreSQL rows lack nullable metadata columns.
 */
export function mergeDbQuestionsWithMock(
  dbQuestions: Array<Partial<ExamQuestion> & { id: string }>,
  matchingMock?: ExamPaper | null,
): ExamQuestion[] {
  if (!matchingMock || !Array.isArray(matchingMock.questions) || matchingMock.questions.length === 0) {
    return dbQuestions.map((q, idx) => normalizeSingleQuestion(q, idx));
  }

  if (dbQuestions.length === 0) {
    return matchingMock.questions;
  }

  const mockById = new Map(matchingMock.questions.map((mq) => [mq.id, mq]));

  return dbQuestions.map((dbQ, idx) => {
    const mockQ = mockById.get(dbQ.id) ?? matchingMock.questions[idx];
    if (!mockQ) {
      return normalizeSingleQuestion(dbQ, idx);
    }

    const dbOptions = Array.isArray(dbQ.options) && dbQ.options.length > 0 ? dbQ.options : undefined;
    return {
      ...mockQ,
      ...dbQ,
      id: mockQ.id || dbQ.id,
      partNumber: mockQ.partNumber || dbQ.partNumber || 1,
      partTitle: mockQ.partTitle || dbQ.partTitle || "Part 1",
      section: mockQ.section || dbQ.section || "READING",
      audioUrl: mockQ.audioUrl || dbQ.audioUrl,
      imageUrl: mockQ.imageUrl || dbQ.imageUrl,
      passageText: mockQ.passageText || dbQ.passageText,
      questionText: mockQ.questionText || dbQ.questionText || `Question ${idx + 1}`,
      options: mockQ.options && mockQ.options.length > 0 ? mockQ.options : dbOptions || [],
      correctAnswer: mockQ.correctAnswer || dbQ.correctAnswer || "A",
      explanation: mockQ.explanation || dbQ.explanation || "",
      speakingPrompt: mockQ.speakingPrompt ?? dbQ.speakingPrompt,
      preparationTimeSeconds: mockQ.preparationTimeSeconds ?? dbQ.preparationTimeSeconds,
      speakingTimeSeconds: mockQ.speakingTimeSeconds ?? dbQ.speakingTimeSeconds,
      sampleAudioUrl: mockQ.sampleAudioUrl ?? dbQ.sampleAudioUrl,
      writingPrompt: mockQ.writingPrompt ?? dbQ.writingPrompt,
      minWordCount: mockQ.minWordCount ?? dbQ.minWordCount,
      sampleEssay: mockQ.sampleEssay ?? dbQ.sampleEssay,
    };
  });
}
