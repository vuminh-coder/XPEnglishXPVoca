import { MOCK_EXAM_PAPERS, ExamPaper } from "@/features/exam-prep/data/exam-papers";
import { useExamCatalogStore } from "@/stores/examCatalogStore";

const AI_EXAM_STORAGE_PREFIX = "xp_ai_exam_paper_";

export function persistAiExamPaper(paper: ExamPaper): void {
  if (typeof window === "undefined" || typeof window.sessionStorage?.setItem !== "function") return;
  try {
    window.sessionStorage.setItem(`${AI_EXAM_STORAGE_PREFIX}${paper.id}`, JSON.stringify(paper));
  } catch {
    // Safe fallback if storage quota is constrained
  }
}

export function readStoredAiExamPaper(examId: string): ExamPaper | null {
  if (
    typeof window === "undefined" ||
    typeof window.sessionStorage?.getItem !== "function" ||
    !examId
  ) {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(`${AI_EXAM_STORAGE_PREFIX}${examId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.id === examId && Array.isArray(parsed.questions)) {
      return parsed as ExamPaper;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

/**
 * Synchronously resolves an ExamPaper from Zustand detail cache, static MOCK_EXAM_PAPERS
 * (matching exact ID or 1-based legacy numeric index), or sessionStorage AI snapshot.
 */
export function resolveExamPaperSynchronously(rawIdParam: string): ExamPaper | null {
  const normalized = (rawIdParam || "").trim();
  if (!normalized) return null;

  const storeState = useExamCatalogStore.getState();
  if (storeState.selectedExam?.id === normalized && storeState.selectedExam.questions?.length > 0) {
    return storeState.selectedExam;
  }

  const cached = storeState.examDetailCache[normalized]?.data;
  if (cached && Array.isArray(cached.questions) && cached.questions.length > 0) {
    return cached;
  }

  if (storeState.lastSubmittedPaper?.id === normalized && storeState.lastSubmittedPaper.questions?.length > 0) {
    return storeState.lastSubmittedPaper;
  }

  const exactMock = MOCK_EXAM_PAPERS.find((p) => p.id === normalized);
  if (exactMock) return exactMock;

  const numericIdx = Number.parseInt(normalized, 10);
  if (!Number.isNaN(numericIdx) && String(numericIdx) === normalized && numericIdx >= 1 && numericIdx <= MOCK_EXAM_PAPERS.length) {
    return MOCK_EXAM_PAPERS[numericIdx - 1];
  }

  return readStoredAiExamPaper(normalized);
}
