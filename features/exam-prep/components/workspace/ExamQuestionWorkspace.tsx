import React from "react";
import { ChevronLeft, ChevronRight, Star, Check } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";
import { ListeningWorkspace } from "../ListeningWorkspace";
import { ReadingWorkspace } from "../ReadingWorkspace";
import { SpeakingStudioWorkspace } from "../SpeakingStudioWorkspace";
import { WritingStudioWorkspace } from "../WritingStudioWorkspace";

export interface ExamQuestionWorkspaceProps {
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
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            onSelectAnswer={onSelectAnswer}
          />
        )}

        {/* Desktop-Only Unboxed Action Strip + Submit CTA Directly Beneath Flag & Next */}
        <div className="hidden lg:flex pt-4 mt-1 border-t border-slate-200/80 dark:border-slate-800 items-start justify-between gap-4">
          <button
            type="button"
            disabled={currentQuestionIndex === 0}
            onClick={onPrevQuestion}
            className="px-3.5 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-1.5 transition-colors font-sans"
          >
            <ChevronLeft className="w-4 h-4" /> Câu trước
          </button>

          <div className="flex flex-col items-stretch gap-2.5">
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onToggleFlag}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border font-sans ${
                  isFlagged
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isFlagged ? "fill-amber-400 text-amber-500" : ""}`} />
                <span>{isFlagged ? "Đã đánh dấu" : "Đánh dấu câu"}</span>
              </button>

              <button
                type="button"
                disabled={currentQuestionIndex === totalQuestions - 1}
                onClick={onNextQuestion}
                className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-1.5 font-display transition-colors bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-400 border border-[#0059bb]/35 hover:bg-blue-50/50 dark:hover:bg-blue-950/40"
              >
                Câu tiếp <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onRequestSubmit}
              data-testid="workspace-submit-btn"
              className="w-full h-9 px-4 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all tabular-nums font-display"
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
