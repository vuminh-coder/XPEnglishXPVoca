// @vitest-environment jsdom
import "@testing-library/jest-dom";
import React from "react";
import fs from "fs";
import path from "path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const mockRouterPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/study/exam-prep",
  useSearchParams: () => new URLSearchParams(""),
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
  stopTTS: vi.fn(),
}));

vi.mock("@/shared/utils/mobileAudio", () => ({
  unlockMobileAudio: vi.fn(),
  safeSpeakText: vi.fn(),
  stopTTS: vi.fn(),
}));

import { MOCK_EXAM_PAPERS } from "@/features/exam-prep/data/exam-papers";
import { calculateExamResult } from "@/features/exam-prep/utils/examScoringEngine";
import { mergeDbQuestionsWithMock } from "@/features/exam-prep/utils/examQuestionMerger";
import { buildCuratedFallbackExamQuestions } from "@/features/exam-prep/utils/aiFallbackExamBuilder";
import { ListeningWorkspace } from "@/features/exam-prep/components/ListeningWorkspace";
import { ReadingWorkspace } from "@/features/exam-prep/components/ReadingWorkspace";
import { SpeakingStudioWorkspace } from "@/features/exam-prep/components/SpeakingStudioWorkspace";
import { WritingStudioWorkspace } from "@/features/exam-prep/components/WritingStudioWorkspace";
import { ExamPaperCard } from "@/features/exam-prep/components/hub/ExamPaperCard";
import { ExamLiveWorkspaceView } from "@/features/exam-prep/components/ExamLiveWorkspaceView";
import { ExamResultView } from "@/features/exam-prep/components/ExamResultView";
import { ResultMicroHeroBar } from "@/features/exam-prep/components/result/ResultMicroHeroBar";
import { ResultScoreOverviewTab } from "@/features/exam-prep/components/result/ResultScoreOverviewTab";
import { ResultQuestionReviewTab } from "@/features/exam-prep/components/result/ResultQuestionReviewTab";
import { ResultAiDiagnosticTab } from "@/features/exam-prep/components/result/ResultAiDiagnosticTab";

describe("Exam Prep Remediation Suite (UI Style, Simulation Fidelity, Scoring & Bank Integrity)", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("1. Credits Speaking & Writing completion regardless of dummy MCQ correctAnswer (B/C/D vs A)", () => {
    const tsw2 = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_sw_2026_02");
    expect(tsw2).toBeDefined();

    // Every task answered with "A" (as SpeakingStudioWorkspace & WritingStudioWorkspace report)
    const answers: Record<string, "A"> = {};
    tsw2!.questions.forEach((q) => {
      answers[q.id] = "A";
    });

    const summary = calculateExamResult(tsw2!, answers, 600);
    expect(summary.correctCount).toBe(tsw2!.questions.length);
    expect(summary.incorrectCount).toBe(0);
    expect(summary.accuracyPercent).toBe(100);
  });

  it("2. Renders IELTS Listening Part 1 & Part 2 cleanly as MCQ without TOEIC Photo/3-button layout", () => {
    const ieltsPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "ielts_academic_4k_01")!;
    const ieltsPart1Q = ieltsPaper.questions.find(
      (q) => q.section === "LISTENING" && q.partNumber === 1,
    )!;
    const ieltsPart2Q = ieltsPaper.questions.find(
      (q) => q.section === "LISTENING" && q.partNumber === 2,
    )!;

    render(
      <ListeningWorkspace
        examType="IELTS"
        question={ieltsPart1Q}
        currentQuestionIndex={0}
        totalQuestions={40}
        onSelectAnswer={vi.fn()}
      />,
    );

    expect(screen.queryByText(/Part 1 • Photo/i)).not.toBeInTheDocument();
    expect(screen.getByText(ieltsPart1Q.questionText)).toBeInTheDocument();
    expect(screen.getByText(ieltsPart1Q.options[0].text)).toBeInTheDocument();

    cleanup();

    render(
      <ListeningWorkspace
        examType="IELTS"
        question={ieltsPart2Q}
        currentQuestionIndex={10}
        totalQuestions={40}
        onSelectAnswer={vi.fn()}
      />,
    );

    expect(screen.queryByText(/3 phương án A \/ B \/ C/i)).not.toBeInTheDocument();
    expect(screen.getByText(ieltsPart2Q.questionText)).toBeInTheDocument();
  });

  it("3. Locks audio speed & transcript by default in Exam mode and unlocks in Practice mode", () => {
    const toeicPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_lr_2026_02")!;
    const p3Q = toeicPaper.questions.find((q) => q.section === "LISTENING" && q.partNumber === 3)!;

    render(
      <ListeningWorkspace
        examType="TOEIC"
        question={p3Q}
        currentQuestionIndex={40}
        totalQuestions={200}
        onSelectAnswer={vi.fn()}
      />,
    );

    const lockedTranscriptBtn = screen.getByRole("button", { name: /Thoại \(Khóa\)/i });
    expect(lockedTranscriptBtn).toBeDisabled();
    expect(screen.getByRole("button", { name: "0.8x" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1.25x" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Tự luyện/i }));

    const unlockedTranscriptBtn = screen.getByRole("button", { name: /Lời thoại/i });
    expect(unlockedTranscriptBtn).toBeEnabled();
    expect(screen.getByRole("button", { name: "1.25x" })).toBeEnabled();

    fireEvent.click(unlockedTranscriptBtn);
    expect(screen.getByText(/Lời Thoại Audio/i)).toBeInTheDocument();

    // Switching back to Thi chuẩn immediately hides the transcript again
    fireEvent.click(screen.getByRole("button", { name: /Thi chuẩn/i }));
    expect(screen.queryByText(/Lời Thoại Audio/i)).not.toBeInTheDocument();
  });

  it("4. Removes hardcoded Climate Change passage fallback on Part 5 Reading questions", () => {
    const toeicPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_lr_2026_01")!;
    const part5Q = toeicPaper.questions.find((q) => q.section === "READING" && q.partNumber === 5)!;

    render(
      <ReadingWorkspace
        question={{ ...part5Q, passageText: undefined }}
        currentQuestionIndex={100}
        totalQuestions={200}
        onSelectAnswer={vi.fn()}
      />,
    );

    expect(screen.queryByText(/Climate change and global warming/i)).not.toBeInTheDocument();
    expect(screen.getByText(part5Q.questionText)).toBeInTheDocument();
  });

  it("5. Displays IELTS badge, dynamic prep countdown tip, and IELTS Writing minWordCount cleanly", () => {
    const ieltsPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "ielts_academic_4k_01")!;
    const speakingQ = ieltsPaper.questions.find(
      (q) => q.section === "SPEAKING" && q.partNumber === 9,
    )!;
    const writingTask1Q = ieltsPaper.questions.find(
      (q) => q.section === "WRITING" && q.partNumber === 11,
    )!;

    render(
      <SpeakingStudioWorkspace
        examType="IELTS"
        question={{ ...speakingQ, preparationTimeSeconds: 60 }}
        currentQuestionIndex={81}
        totalQuestions={85}
        onSelectAnswer={vi.fn()}
      />,
    );
    expect(screen.getByText("Chuẩn IELTS")).toBeInTheDocument();
    expect(screen.getByText(/Chiến thuật 60s:/i)).toBeInTheDocument();

    cleanup();

    render(
      <WritingStudioWorkspace
        examType="IELTS"
        question={{ ...writingTask1Q, partNumber: 1, minWordCount: undefined }}
        currentQuestionIndex={83}
        totalQuestions={85}
        onSelectAnswer={vi.fn()}
      />,
    );
    expect(screen.getByText(/\/ 150 từ/i)).toBeInTheDocument();
    const img = screen.getByRole("img");
    expect(img.getAttribute("src")).toMatch(/^\/images\/exams\/charts\/.*\.svg$/);
  });

  it("6. Preserves mock passages, S/W prompts, and clean Part 2 options during DB merge", () => {
    const paper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_lr_2026_02")!;
    const sparseDbRows = paper.questions.map((q) => ({
      id: q.id,
      partNumber: q.partNumber,
      partTitle: q.partTitle,
      section: q.section,
      questionText: q.questionText,
      options: [],
      correctAnswer: q.correctAnswer,
      explanation: "",
    }));

    const merged = mergeDbQuestionsWithMock(sparseDbRows, paper);
    const p3 = merged.find((q) => q.partNumber === 3)!;
    const p2 = merged.find((q) => q.partNumber === 2)!;

    expect(p3.passageText).toBeTruthy();
    expect(p2.options).toHaveLength(3);
  });

  it("7. Generates distinct non-duplicated fallback questions for IELTS and TOEIC", () => {
    const ielts = buildCuratedFallbackExamQuestions("IELTS", "Environment", 15);
    const toeic = buildCuratedFallbackExamQuestions("TOEIC", "Business", 20);

    expect(ielts.questions).toHaveLength(15);
    expect(new Set(ielts.questions.map((q) => q.questionText)).size).toBe(15);
    expect(toeic.questions).toHaveLength(20);
    expect(new Set(toeic.questions.map((q) => q.questionText)).size).toBe(20);
    expect(new Set(toeic.questions.map((q) => q.correctAnswer)).size).toBeGreaterThan(1);
  });

  it("9. Navigates to dedicated /study/exam-prep/[id] and /study/exam-prep/[id]/result routes cleanly", async () => {
    mockRouterPush.mockClear();
    const miniPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_mini_speed_01")!;

    // 1. Clicking an exam card pushes to /study/exam-prep/<id>
    render(
      <ExamPaperCard
        exam={miniPaper}
        onStartExam={(exam) => mockRouterPush(`/study/exam-prep/${encodeURIComponent(exam.id)}`)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`Vào thi ${miniPaper.title}`, "i") }));
    expect(mockRouterPush).toHaveBeenCalledWith(`/study/exam-prep/${miniPaper.id}`);

    cleanup();
    mockRouterPush.mockClear();

    // 2. Submitting exam inside ExamLiveWorkspaceView routes to separate /study/exam-prep/<id>/result grading page
    render(<ExamLiveWorkspaceView examId={miniPaper.id} initialPaper={miniPaper} />);
    const submitBtn = screen.getByTestId("workspace-submit-btn");
    fireEvent.click(submitBtn);
    const confirmBtn = await screen.findByRole("button", { name: /Xác nhận nộp bài/i });
    fireEvent.click(confirmBtn);

    await vi.waitFor(() => {
      expect(mockRouterPush).toHaveBeenCalledWith(`/study/exam-prep/${miniPaper.id}/result`);
    });

    cleanup();
    mockRouterPush.mockClear();

    // 3. Dedicated ExamResultView navigates to /study/exam-prep/<id> on Retake and /study/exam-prep on Back
    render(<ExamResultView examIdParam={miniPaper.id} />);
    const retakeBtn = await screen.findByRole("button", { name: /Thi Lại Bài Này/i });
    fireEvent.click(retakeBtn);
    expect(mockRouterPush).toHaveBeenCalledWith(`/study/exam-prep/${miniPaper.id}`);

    fireEvent.click(screen.getByRole("button", { name: /Quay Lại Danh Sách Đề/i }));
    expect(mockRouterPush).toHaveBeenCalledWith("/study/exam-prep");
  });

  it("8. Audits all 39 exam papers for Part 2 purity, Academic Task 1 SVGs, and complete Writing specs", () => {
    expect(MOCK_EXAM_PAPERS).toHaveLength(39);

    for (const paper of MOCK_EXAM_PAPERS) {
      for (const q of paper.questions) {
        const hasNa = q.options.some((o) => /not applicable in part 2/i.test(o.text || ""));
        expect(hasNa).toBe(false);

        if (paper.type.includes("IELTS") && q.section === "WRITING") {
          expect(q.minWordCount).toBeGreaterThanOrEqual(150);
          expect((q.sampleEssay || "").length).toBeGreaterThan(150);

          if (/chart|graph|diagram/i.test(q.writingPrompt || q.questionText)) {
            expect(q.imageUrl).toMatch(/^\/images\/exams\/charts\/.*\.svg$/);
            const assetPath = path.join(process.cwd(), "public", q.imageUrl!);
            expect(fs.existsSync(assetPath)).toBe(true);
          }
        }

        if (q.section === "WRITING") {
          expect(q.minWordCount).toBeGreaterThan(0);
          expect((q.sampleEssay || "").trim().length).toBeGreaterThan(0);
        }

        if (
          (q.section === "SPEAKING" || q.section === "WRITING") &&
          /picture|photograph/i.test(q.speakingPrompt || q.writingPrompt || q.questionText)
        ) {
          expect(q.imageUrl).toBeTruthy();
        }
      }
    }
  });

  it("10. Enforces heading hierarchy, >=11px functional text, and accessible contrast across exam result views", () => {
    const miniPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_mini_speed_01")!;
    const answers: Record<string, "A" | "B" | "C" | "D"> = {};
    miniPaper.questions.forEach((q, idx) => {
      answers[q.id] = idx % 2 === 0 ? q.correctAnswer : "D";
    });
    const examResult = calculateExamResult(miniPaper, answers, 420);

    const assertValidHeadingOrder = (root: HTMLElement) => {
      const levels = Array.from(root.querySelectorAll("h1, h2, h3, h4, h5, h6")).map((el) =>
        Number(el.tagName.slice(1)),
      );
      expect(levels[0]).toBe(1);
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
      }
    };

    const assertNoAiSlopOrRawEmojis = (root: HTMLElement) => {
      expect(root.innerHTML).not.toMatch(/text-\[0\.(5|53125|5625|625|65625)rem\]/);
      expect(root.innerHTML).not.toContain("--gradient-hero");
      expect(root.innerHTML).not.toContain("radarMultiColorGrad");
      expect(root.innerHTML).not.toContain("polygonStrokeGrad");
      expect(root.innerHTML).not.toContain("blur-3xl");
      expect(root.innerHTML).not.toContain("animate-pulse");
      expect(root.innerHTML).not.toContain("text-[#e11d48]");
      expect(root.innerHTML).not.toContain("text-emerald-600");
      expect(root.innerHTML).not.toContain("text-slate-400");
      expect(root.innerHTML).not.toMatch(/(?:^|[\s"'])text-amber-300/);
      expect(root.textContent || "").not.toMatch(/[⭐⚡⚠️💡✗✓✨]/);
    };

    // Tab 1: Overview
    const overviewRender = render(
      <div>
        <ResultMicroHeroBar examTitle={miniPaper.title} onReturnToHub={vi.fn()} />
        <ResultScoreOverviewTab
          examResult={examResult}
          formatTime={(s) => `${s}s`}
          onNavigateToReview={vi.fn()}
        />
      </div>,
    );
    assertValidHeadingOrder(overviewRender.container);
    assertNoAiSlopOrRawEmojis(overviewRender.container);
    const accuracyLabel = screen.getByText("Độ chuẩn");
    expect(accuracyLabel.className).toContain("text-[0.6875rem]");

    cleanup();

    // Tab 2: Question Review
    const reviewRender = render(
      <div>
        <ResultMicroHeroBar examTitle={miniPaper.title} onReturnToHub={vi.fn()} />
        <ResultQuestionReviewTab
          examResult={examResult}
          selectedReviewQIndex={0}
          setSelectedReviewQIndex={vi.fn()}
          reviewFilter="ALL"
          setReviewFilter={vi.fn()}
          reviewPartFilter="ALL"
          setReviewPartFilter={vi.fn()}
          showReviewTranscript={false}
          setShowReviewTranscript={vi.fn()}
          playingAudioId={null}
          onPlayReviewAudio={vi.fn()}
          onCopyTranscript={vi.fn()}
          copiedTranscript={false}
          aiExplainMap={{}}
          onRequestAiExplanation={vi.fn()}
        />
      </div>,
    );
    assertValidHeadingOrder(reviewRender.container);
    assertNoAiSlopOrRawEmojis(reviewRender.container);

    cleanup();

    // Tab 3: AI Diagnostic
    const diagnosticRender = render(
      <div>
        <ResultMicroHeroBar examTitle={miniPaper.title} onReturnToHub={vi.fn()} />
        <ResultAiDiagnosticTab
          examResult={examResult}
          overallAiAdvice={null}
          onGetOverallAiAdvice={vi.fn()}
          onNavigateToReview={vi.fn()}
          onNavigateToReviewPart={vi.fn()}
        />
      </div>,
    );
    assertValidHeadingOrder(diagnosticRender.container);
    assertNoAiSlopOrRawEmojis(diagnosticRender.container);
  });
});
