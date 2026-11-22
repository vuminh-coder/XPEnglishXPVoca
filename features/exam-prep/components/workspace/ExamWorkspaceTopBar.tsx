import React from "react";
import { ChevronLeft, PanelRightClose, PanelRightOpen, Clock } from "lucide-react";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";

export interface ExamWorkspaceTopBarProps {
  selectedExam: ExamPaper;
  secondsRemaining: number;
  formatTime: (sec: number) => string;
  showAnswerSheet: boolean;
  setShowAnswerSheet: React.Dispatch<React.SetStateAction<boolean>>;
  onRequestSubmitConfirm: () => void;
}

export function ExamWorkspaceTopBar({
  selectedExam,
  secondsRemaining,
  formatTime,
  showAnswerSheet,
  setShowAnswerSheet,
  onRequestSubmitConfirm,
}: ExamWorkspaceTopBarProps) {
  const isUrgent = secondsRemaining <= 300;

  return (
    <header className="w-full h-[52px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 select-none shrink-0 sticky top-0 z-30">
      {/* Left: Back Action + Exam Category Tag + Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onRequestSubmitConfirm}
          className="px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70 shrink-0 cursor-pointer flex items-center gap-1 transition-colors active:scale-95 font-sans"
          title="Thoát khỏi bài thi và quay lại danh sách đề"
          aria-label="Thoát bài thi"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          <span className="hidden sm:inline">Thoát bài thi</span>
        </button>

        <span className="hidden sm:inline-block h-4 w-px bg-slate-200 dark:bg-slate-800 shrink-0" aria-hidden="true" />

        <div className="min-w-0 flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400 border border-blue-200/70 dark:border-blue-800/40 shrink-0 font-mono tracking-wide">
            {selectedExam.categoryBadge || "EXAM"}
          </span>
          <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate max-w-[140px] xs:max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-lg">
            {selectedExam.title}
          </h2>
        </div>
      </div>

      {/* Right: Sheet Toggle + Focus Countdown Timer + Fallback Submit (only mobile or when dock hidden) */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setShowAnswerSheet((prev) => !prev)}
          className={`hidden lg:flex px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer items-center gap-1.5 font-sans ${
            showAnswerSheet
              ? "text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800"
              : "bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-sky-400 border border-blue-200/70 dark:border-blue-800/50"
          }`}
          title={showAnswerSheet ? "Thu gọn Phiếu trả lời" : "Mở lại Phiếu trả lời"}
        >
          {showAnswerSheet ? (
            <PanelRightClose className="w-3.5 h-3.5" strokeWidth={2} />
          ) : (
            <PanelRightOpen className="w-3.5 h-3.5" strokeWidth={2} />
          )}
          <span>{showAnswerSheet ? "Ẩn phiếu" : "Mở phiếu"}</span>
        </button>

        {/* Tabular Countdown Timer (Cherry Rose ONLY when <= 5 mins per Rule 20) */}
        <div
          className={`px-2.5 sm:px-3 py-1 rounded-xl text-xs sm:text-sm font-bold font-mono tabular-nums flex items-center gap-1.5 ${
            isUrgent
              ? "bg-rose-50 dark:bg-rose-950/60 text-[#e11d48] dark:text-rose-400 border border-rose-200 dark:border-rose-800 animate-pulse"
              : "text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700"
          }`}
        >
          <Clock
            className={`w-3.5 sm:w-4 h-3.5 sm:h-4 stroke-[2] ${
              isUrgent ? "text-[#e11d48] dark:text-rose-400" : "text-[#0059bb] dark:text-sky-400"
            }`}
          />
          <span>{formatTime(secondsRemaining)}</span>
        </div>

        {/* Mobile Submit Action (Desktop holds single primary Nộp bài CTA directly beneath Đánh dấu câu & Câu tiếp) */}
        <button
          type="button"
          onClick={onRequestSubmitConfirm}
          className="flex lg:hidden px-3.5 sm:px-4 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-semibold transition-all cursor-pointer font-display active:scale-95 items-center gap-1"
        >
          <span>Nộp bài</span>
        </button>
      </div>
    </header>
  );
}

