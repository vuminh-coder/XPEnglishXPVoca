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
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-2.5 px-3.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-[#fffefb]/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
      {/* Left: Nút Trước */}
      <button
        type="button"
        disabled={currentQuestionIndex === 0}
        onClick={onPrevQuestion}
        className="px-3 py-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer transition-colors active:scale-95 shrink-0 min-h-[44px]"
      >
        <ChevronLeft className="w-4 h-4" /> <span>Trước</span>
      </button>

      {/* Center: Cụm Ghim & Phiếu Trả Lời */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onToggleFlag}
          className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer border transition-colors active:scale-95 min-h-[44px] ${
            isFlagged
              ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800"
          }`}
          aria-label="Đánh dấu câu hỏi"
        >
          <Star className={`w-3.5 h-3.5 ${isFlagged ? "fill-amber-400 text-amber-500" : ""}`} />
        </button>

        <button
          type="button"
          onClick={onOpenSheet}
          className="py-2.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-800/50 text-[#0059bb] dark:text-sky-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 min-h-[44px] tabular-nums"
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
          className="px-4 py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 font-display shrink-0 min-h-[44px]"
        >
          <span>Tiếp</span> <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRequestSubmit}
          className="px-4 py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 font-display shrink-0 min-h-[44px]"
        >
          <span>Nộp bài</span>
        </button>
      )}
    </div>
  );
}
