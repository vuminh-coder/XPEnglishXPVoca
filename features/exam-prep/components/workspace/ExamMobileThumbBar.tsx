import React from "react";
import { ChevronLeft, ChevronRight, Star, Layers } from "lucide-react";

export interface ExamMobileThumbBarProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  isFlagged: boolean;
  onToggleFlag: () => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  onOpenSheet: () => void;
  onRequestSubmit: () => void;
  answeredCount: number;
}

export function ExamMobileThumbBar({
  currentQuestionIndex,
  totalQuestions,
  isFlagged,
  onToggleFlag,
  onPrevQuestion,
  onNextQuestion,
  onOpenSheet,
  onRequestSubmit,
  answeredCount,
}: ExamMobileThumbBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-2.5 px-3.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-navbar/95 backdrop-blur-md border-t border-theme flex items-center justify-between gap-2">
      {/* Left: Nút Trước */}
      <button
        type="button"
        disabled={currentQuestionIndex === 0}
        onClick={onPrevQuestion}
        className="px-3.5 py-2 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer transition-colors active:scale-95 shrink-0 min-h-[2.75rem]"
      >
        <ChevronLeft className="w-4 h-4" /> <span>Trước</span>
      </button>

      {/* Center: Cụm Ghim & Phiếu Trả Lời */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onToggleFlag}
          className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center gap-1 cursor-pointer border transition-colors active:scale-95 min-h-[2.75rem] ${
            isFlagged
              ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
              : "bg-surface-input text-sub border-theme"
          }`}
          aria-label="Đánh dấu câu hỏi"
        >
          <Star className={`w-3.5 h-3.5 ${isFlagged ? "fill-amber-400 text-amber-500" : ""}`} />
        </button>

        <button
          type="button"
          onClick={onOpenSheet}
          className="py-2 px-3.5 rounded-full bg-brand-tint border border-brand-subtle text-brand-text text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 min-h-[2.75rem] tabular-nums"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>
            Phiếu {answeredCount}/{totalQuestions}
          </span>
        </button>
      </div>

      {/* Right: Single Primary Action */}
      {currentQuestionIndex < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={onNextQuestion}
          className="px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 font-sans shrink-0 min-h-[2.75rem]"
        >
          <span>Tiếp</span> <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRequestSubmit}
          className="px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 font-sans shrink-0 min-h-[2.75rem]"
        >
          <span>Nộp bài</span>
        </button>
      )}
    </div>
  );
}
