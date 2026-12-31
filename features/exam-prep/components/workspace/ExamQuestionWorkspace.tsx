import React from "react";
import { ChevronLeft, ChevronRight, Star, Check } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";
import { ListeningWorkspace } from "../ListeningWorkspace";
import { ReadingWorkspace } from "../ReadingWorkspace";
import { SpeakingStudioWorkspace } from "../SpeakingStudioWorkspace";
import { WritingStudioWorkspace } from "../WritingStudioWorkspace";

export interface ExamQuestionWorkspaceProps {
  examType?: "IELTS" | "TOEIC";
  question: ExamQuestion;
  currentQuestionIndex: number;
  totalQuestions: number;
  answeredCount: number;
  userChoice?: string;
  onSelectAnswer: (choice: any) => void;
  isFlagged: boolean;
  onToggleFlag: () => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  onRequestSubmit: () => void;
}

export function ExamQuestionWorkspace({
  examType = "TOEIC",
  question,
  currentQuestionIndex,
  totalQuestions,
  answeredCount,
  userChoice,
  onSelectAnswer,
  isFlagged,
  onToggleFlag,
  onPrevQuestion,
  onNextQuestion,
  onRequestSubmit,
}: ExamQuestionWorkspaceProps) {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      <div className="space-y-4">
        {/* 1. LISTENING WORKSPACE */}
        {question.section === "LISTENING" && (
          <ListeningWorkspace
            examType={examType}
            question={question}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            userChoice={userChoice as any}
            onSelectAnswer={onSelectAnswer}
          />
        )}

        {/* 2. READING WORKSPACE (ALWAYS-VISIBLE SIDE-BY-SIDE PASSAGE) */}
        {question.section === "READING" && (
          <ReadingWorkspace
            question={question}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            userChoice={userChoice as any}
            onSelectAnswer={onSelectAnswer}
          />
        )}

        {/* 3. SPEAKING AI STUDIO WORKSPACE */}
        {question.section === "SPEAKING" && (
          <SpeakingStudioWorkspace
            examType={examType}
            question={question}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            onSelectAnswer={onSelectAnswer}
          />
        )}

        {/* 4. WRITING AI STUDIO WORKSPACE */}
        {question.section === "WRITING" && (
          <WritingStudioWorkspace
            question={question}
            examType={examType}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            onSelectAnswer={onSelectAnswer}
          />
        )}

        {/* Desktop-Only Unboxed Action Strip + Submit CTA Directly Beneath Flag & Next */}
        <div className="hidden lg:flex pt-4 mt-1 border-t border-theme items-start justify-between gap-4">
          <button
            type="button"
            disabled={currentQuestionIndex === 0}
            onClick={onPrevQuestion}
            className="px-4 py-2 rounded-full text-sub hover:text-main hover:bg-surface-input text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-1.5 transition-colors font-sans"
          >
            <ChevronLeft className="w-4 h-4" /> Câu trước
          </button>

          <div className="flex flex-col items-stretch gap-2.5">
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onToggleFlag}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border font-sans ${
                  isFlagged
                    ? "bg-amber-tint text-amber-text border-amber-accent/40"
                    : "bg-surface-input text-sub border-theme hover:bg-surface hover:text-main"
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isFlagged ? "fill-[var(--color-warning)] text-amber-text" : ""}`} />
                <span>{isFlagged ? "Đã đánh dấu" : "Đánh dấu câu"}</span>
              </button>

              <button
                type="button"
                disabled={currentQuestionIndex === totalQuestions - 1}
                onClick={onNextQuestion}
                className="px-4 py-2 rounded-full text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-1.5 font-sans transition-colors bg-surface-input text-brand-text border border-brand-subtle hover:bg-brand-tint"
              >
                Câu tiếp <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onRequestSubmit}
              data-testid="workspace-submit-btn"
              className="w-full h-9.5 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all tabular-nums font-sans"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Nộp bài ({answeredCount}/{totalQuestions})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
