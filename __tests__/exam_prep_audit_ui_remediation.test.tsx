// @vitest-environment jsdom
import React from "react";
import fs from "fs";
import path from "path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill,
    unoptimized,
    ...rest
  }: {
    src: string;
    alt: string;
    fill?: boolean;
    unoptimized?: boolean;
    [key: string]: unknown;
  }) => {
    void fill;
    void unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />;
  },
}));

vi.mock("@/shared/utils/mobileAudio", () => ({
  safeSpeakText: vi.fn(),
  stopTTS: vi.fn(),
  unlockMobileAudio: vi.fn(),
}));

import {
  calculateExamResult,
  computeExamRewards,
} from "@/features/exam-prep/utils/examScoringEngine";
import { SpeakingStudioWorkspace } from "@/features/exam-prep/components/SpeakingStudioWorkspace";
import { WritingStudioWorkspace } from "@/features/exam-prep/components/WritingStudioWorkspace";
import { ReadingWorkspace } from "@/features/exam-prep/components/ReadingWorkspace";
import { ExamSubmitConfirmModal } from "@/features/exam-prep/components/shared/ExamSubmitConfirmModal";
import { ExamMobileAnswerDrawer } from "@/features/exam-prep/components/workspace/ExamAnswerSheet";
import { ResultAiDiagnosticTab } from "@/features/exam-prep/components/result/ResultAiDiagnosticTab";
import { useExamCatalogStore } from "@/stores/examCatalogStore";
import { useUserStore } from "@/stores/userStore";
import type { ExamPaper, ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";

function makeSpeakingQuestion(id = "sp_q1"): ExamQuestion {
  return {
    id,
    partNumber: 1,
    partTitle: "Part 1 Speaking",
    section: "SPEAKING",
    questionText: "Read the announcement aloud.",
    speakingPrompt: "Introduce your favorite city and explain why people visit it.",
    preparationTimeSeconds: 45,
    speakingTimeSeconds: 45,
    options: [
      { key: "A", text: "Done" },
      { key: "B", text: "N/A" },
      { key: "C", text: "N/A" },
      { key: "D", text: "N/A" },
    ],
    correctAnswer: "A",
    explanation: "Speak smoothly with clear pronunciation.",
  };
}

function makeWritingQuestion(id = "wr_q1", questionText = "Write an opinion essay."): ExamQuestion {
  return {
    id,
    partNumber: 7,
    partTitle: "Task 2: Essay",
    section: "WRITING",
    questionText,
    writingPrompt: questionText,
    minWordCount: 50,
    options: [
      { key: "A", text: "Done" },
      { key: "B", text: "N/A" },
      { key: "C", text: "N/A" },
      { key: "D", text: "N/A" },
    ],
    correctAnswer: "A",
    explanation: "Address every part of the prompt.",
  };
}

describe("Exam Prep Audit UI & Logic Remediation (EX-04..EX-08)", () => {
  const originalFetch = globalThis.fetch;

  const createMemoryStorage = (): Storage => {
    const store = new Map<string, string>();
    return {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    const localMem = createMemoryStorage();
    const sessionMem = createMemoryStorage();
    Object.defineProperty(window, "localStorage", { configurable: true, writable: true, value: localMem });
    Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: localMem });
    Object.defineProperty(window, "sessionStorage", { configurable: true, writable: true, value: sessionMem });
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, writable: true, value: sessionMem });
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
  });

  it("scales IELTS Speaking/Writing proportionally instead of awarding instant 8.5 for 1/3 tasks, and aligns computeExamRewards", () => {
    expect(computeExamRewards(0, false)).toEqual({ xp: 0, coins: 0 });
    expect(computeExamRewards(100, true)).toEqual({ xp: 60, coins: 20 });
    expect(computeExamRewards(100, false)).toEqual({ xp: 120, coins: 35 });

    const threeTaskSpeaking: ExamPaper = {
      id: "ielts_speaking_unit_test",
      title: "IELTS Speaking Unit Test",
      categoryBadge: "IELTS",
      type: "IELTS_SPEAKING",
      description: "Test",
      timeLimitMinutes: 15,
      totalQuestions: 3,
      maxScore: 9.0,
      level: "Intermediate",
      tags: ["IELTS"],
      supportedSkills: ["SPEAKING"],
      questions: [
        makeSpeakingQuestion("s1"),
        makeSpeakingQuestion("s2"),
        makeSpeakingQuestion("s3"),
      ],
    };

    const oneOfThree = calculateExamResult(threeTaskSpeaking, { s1: "A" }, 120);
    expect(oneOfThree.scaledScore).toBeLessThan(7.0);
    expect(oneOfThree.scaledScore).toBe(5.5);

    const threeOfThree = calculateExamResult(
      threeTaskSpeaking,
      { s1: "A", s2: "A", s3: "A" },
      180
    );
    expect(threeOfThree.scaledScore).toBe(8.0);
  });

  it("SpeakingStudioWorkspace does not prematurely mark A on start, blocks empty submission, and scores fallback speech input", () => {
    const onSelectAnswer = vi.fn();
    render(
      <SpeakingStudioWorkspace
        question={makeSpeakingQuestion("sp_live_1")}
        currentQuestionIndex={0}
        totalQuestions={2}
        onSelectAnswer={onSelectAnswer}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Bắt Đầu Thu Âm/i }));
    expect(onSelectAnswer).not.toHaveBeenCalledWith("A");

    // Empty transcript cannot fake a completed Band 8.0 report
    fireEvent.click(screen.getByRole("button", { name: /Nộp Bài Nói/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/tối thiểu 5 từ/i);
    expect(onSelectAnswer).toHaveBeenLastCalledWith(undefined);
    expect(screen.queryByText(/Đánh Giá Sơ Bộ Lời Nói/i)).not.toBeInTheDocument();

    // Provide spoken transcript via fallback textarea
    const input = screen.getByLabelText(/Lời thoại nhận diện/i);
    fireEvent.change(input, {
      target: {
        value: "I strongly enjoy visiting Hanoi because of its rich culinary culture and peaceful lakes.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: /Nộp Bài Nói/i }));

    expect(onSelectAnswer).toHaveBeenLastCalledWith("A");
    expect(screen.getByText(/Đánh Giá Sơ Bộ Lời Nói/i)).toBeInTheDocument();
  });

  it("WritingStudioWorkspace sends examType prop, clears answer when wiped below 5 words, and resets state on question change", async () => {
    const onSelectAnswer = vi.fn();
    globalThis.fetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          evaluation: {
            overallBand: 7.5,
            wordCount: 14,
            criteria: {
              taskAchievement: 7.5,
              coherenceCohesion: 7.5,
              lexicalResource: 7.5,
              grammaticalAccuracy: 7.5,
            },
            feedbackText: "Well structured paragraph.",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    const q1 = makeWritingQuestion("wr_q1", "Describe urban public transit.");
    const q2 = makeWritingQuestion("wr_q2", "Discuss remote engineering teams.");

    const { rerender } = render(
      <WritingStudioWorkspace
        question={q1}
        examType="IELTS"
        currentQuestionIndex={0}
        totalQuestions={2}
        onSelectAnswer={onSelectAnswer}
      />
    );

    const textarea = screen.getByLabelText(/Bài viết \(IELTS\)/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, {
      target: { value: "Public transit reduces urban traffic congestion and emissions effectively." },
    });
    expect(onSelectAnswer).toHaveBeenLastCalledWith("A");

    // Wiping text below 5 words clears the marked answer
    fireEvent.change(textarea, { target: { value: "hi" } });
    expect(onSelectAnswer).toHaveBeenLastCalledWith(undefined);

    // Restore valid essay and click AI grade
    const validEssay =
      "Modern cities must invest heavily in reliable electric rail lines for daily commuters.";
    fireEvent.change(textarea, { target: { value: validEssay } });
    fireEvent.click(screen.getByRole("button", { name: /Chấm Điểm Bằng Gemini AI/i }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    });
    const fetchInit = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(fetchInit.body))).toEqual(
      expect.objectContaining({ examType: "IELTS", userEssay: validEssay })
    );

    // Switching question.id resets essayText cleanly
    rerender(
      <WritingStudioWorkspace
        question={q2}
        examType="IELTS"
        currentQuestionIndex={1}
        totalQuestions={2}
        onSelectAnswer={onSelectAnswer}
      />
    );
    expect((screen.getByLabelText(/Bài viết \(IELTS\)/i) as HTMLTextAreaElement).value).toBe("");
  });

  it("ReadingWorkspace omits fake tabs on single-document passages and switches tabs on multi-document passages", () => {
    const baseQuestion: ExamQuestion = {
      id: "rd_single",
      partNumber: 7,
      partTitle: "Part 7: Reading Comprehension",
      section: "READING",
      passageText: "Single passage discussing solar panels without secondary emails.",
      questionText: "What is the main topic?",
      options: [
        { key: "A", text: "Solar panels" },
        { key: "B", text: "Railways" },
        { key: "C", text: "Cooking" },
        { key: "D", text: "Finance" },
      ],
      correctAnswer: "A",
      explanation: "Mentioned in paragraph 1.",
    };

    const onSelectAnswer = vi.fn();
    const { rerender } = render(
      <ReadingWorkspace
        question={baseQuestion}
        currentQuestionIndex={0}
        totalQuestions={2}
        onSelectAnswer={onSelectAnswer}
      />
    );

    expect(screen.queryAllByRole("tab")).toHaveLength(0);

    const multiDocQuestion: ExamQuestion = {
      ...baseQuestion,
      id: "rd_multi",
      passageText:
        "Email 1: Please review the quarterly budget draft.\n\nDocument 2: Revised Invoice #408 total is $1,250.",
    };

    rerender(
      <ReadingWorkspace
        question={multiDocQuestion}
        currentQuestionIndex={1}
        totalQuestions={2}
        onSelectAnswer={onSelectAnswer}
      />
    );

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(2);
    expect(screen.getByText(/quarterly budget draft/i)).toBeInTheDocument();

    fireEvent.click(tabs[1]);
    expect(screen.getByText(/Invoice #408/i)).toBeInTheDocument();
  });

  it("wires useDialogA11y Escape dismissal on ExamSubmitConfirmModal and ExamMobileAnswerDrawer", () => {
    const onCloseModal = vi.fn();
    render(
      <ExamSubmitConfirmModal
        isOpen={true}
        onClose={onCloseModal}
        onQuit={vi.fn()}
        onSubmit={vi.fn()}
        answeredCount={3}
        totalCount={10}
        flaggedCount={1}
      />
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCloseModal).toHaveBeenCalledTimes(1);

    cleanup();
    const onCloseDrawer = vi.fn();
    render(
      <ExamMobileAnswerDrawer
        isOpen={true}
        onClose={onCloseDrawer}
        questions={[makeSpeakingQuestion("q_draw_1")]}
        currentQuestionIndex={0}
        onSelectQuestion={vi.fn()}
        userAnswers={{}}
        flaggedQuestions={{}}
      />
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCloseDrawer).toHaveBeenCalledTimes(1);
  });

  it("ResultAiDiagnosticTab points SRS flashcards link to /review instead of /study/practice", () => {
    const samplePaper: ExamPaper = {
      id: "toeic_mini_diag",
      title: "Mini Test",
      categoryBadge: "TOEIC",
      type: "TOEIC_MINI",
      description: "Test",
      timeLimitMinutes: 10,
      totalQuestions: 1,
      maxScore: 990,
      level: "Intermediate",
      tags: ["TOEIC"],
      supportedSkills: ["READING"],
      questions: [
        {
          id: "q_diag_1",
          partNumber: 5,
          partTitle: "Part 5",
          section: "READING",
          questionText: "Sample",
          options: [
            { key: "A", text: "One" },
            { key: "B", text: "Two" },
            { key: "C", text: "Three" },
            { key: "D", text: "Four" },
          ],
          correctAnswer: "A",
          explanation: "One",
        },
      ],
    };
    const summary = calculateExamResult(samplePaper, { q_diag_1: "A" }, 60);

    render(
      <ResultAiDiagnosticTab
        examResult={summary}
        overallAiAdvice={null}
        onGetOverallAiAdvice={vi.fn()}
        onNavigateToReview={vi.fn()}
        onNavigateToReviewPart={vi.fn()}
      />
    );

    const flashcardLink = screen.getByRole("link", { name: /Ôn Flashcard SRS/i });
    expect(flashcardLink).toHaveAttribute("href", "/review");
  });

  it("clears selectedExam on quitExamToHub, isolates examCatalogStore + sessionStorage on logout, and verifies dead files removed", async () => {
    const samplePaper: ExamPaper = {
      id: "toeic_store_isolation",
      title: "Isolation Paper",
      categoryBadge: "TOEIC",
      type: "TOEIC_MINI",
      description: "Test",
      timeLimitMinutes: 10,
      totalQuestions: 1,
      maxScore: 990,
      level: "Intermediate",
      tags: ["TOEIC"],
      supportedSkills: ["READING"],
      questions: [],
    };
    const store = useExamCatalogStore.getState();
    store.startExam(samplePaper);
    expect(useExamCatalogStore.getState().selectedExam?.id).toBe("toeic_store_isolation");

    store.quitExamToHub();
    expect(useExamCatalogStore.getState().selectedExam).toBeNull();
    expect(useExamCatalogStore.getState().activeMode).toBe("HUB");

    store.setLastSubmittedResult(
      {
        examId: "toeic_store_isolation",
        examTitle: "Isolation Paper",
        examType: "TOEIC_MINI",
        totalQuestions: 1,
        answeredCount: 1,
        correctCount: 1,
        incorrectCount: 0,
        skippedCount: 0,
        scaledScore: 990,
        maxScore: 990,
        timeSpentSeconds: 60,
        avgTimePerQuestion: 60,
        accuracyPercent: 100,
        partAnalysis: [],
        questionResults: [],
        strengths: [],
        weaknesses: [],
        recommendations: [],
        xpAwarded: 120,
        coinsAwarded: 40,
      },
      samplePaper,
      "user_A"
    );
    window.sessionStorage.setItem("xp_latest_exam_result", JSON.stringify({ examId: "toeic_store_isolation" }));
    window.sessionStorage.setItem("xp_latest_exam_result_user_A", JSON.stringify({ examId: "toeic_store_isolation" }));

    globalThis.fetch = vi.fn(async () => new Response("{}", { status: 200 })) as typeof fetch;
    useUserStore.setState({
      user: {
        id: "user_A",
        username: "user_a",
        email: "user_a@example.com",
        fullName: "User A",
        totalXp: 100,
        level: 2,
        title: "Learner",
        coins: 50,
        currentStreak: 1,
        longestStreak: 3,
        avatarEmoji: "🦊",
        bio: "",
        wordsLearned: 10,
        wordsToReview: 2,
        minutesStudied: 20,
      },
    });

    await useUserStore.getState().logout();

    await waitFor(() => {
      expect(useExamCatalogStore.getState().lastSubmittedResult).toBeNull();
      expect(useExamCatalogStore.getState().lastSubmittedUserId).toBeNull();
      expect(window.sessionStorage.getItem("xp_latest_exam_result")).toBeNull();
      expect(window.sessionStorage.getItem("xp_latest_exam_result_user_A")).toBeNull();
    });

    const deletedPaths = [
      "features/exam-prep/components/shared/ExamCategoryBadge.tsx",
      "features/exam-prep/components/shared/ExamStarRating.tsx",
      "features/exam-prep/components/SkillTransitionBridge.tsx",
      "features/exam-prep/utils/examGrader.ts",
    ];
    for (const relPath of deletedPaths) {
      expect(fs.existsSync(path.join(process.cwd(), relPath))).toBe(false);
    }
  });
});
