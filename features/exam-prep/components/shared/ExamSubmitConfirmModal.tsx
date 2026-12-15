import React, { useRef } from "react";
import { Layers } from "lucide-react";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

export interface ExamSubmitConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuit: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  answeredCount: number;
  totalCount: number;
  flaggedCount: number;
}

export function ExamSubmitConfirmModal({
  isOpen,
  onClose,
  onQuit,
  onSubmit,
  isSubmitting = false,
  answeredCount,
  totalCount,
  flaggedCount,
}: ExamSubmitConfirmModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  useDialogA11y({ isOpen, onClose, containerRef, initialFocusRef: cancelBtnRef });

  if (!isOpen) return null;

  const unansweredCount = Math.max(0, totalCount - answeredCount);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-submit-confirm-title"
        tabIndex={-1}
        className="w-full max-w-md p-5 sm:p-6 rounded-2xl bg-surface border border-theme shadow-2xl space-y-4 outline-none"
      >
        <div className="flex items-center gap-2.5 border-b border-theme pb-3">
          <div className="w-8 h-8 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" strokeWidth={2} />
          </div>
          <h3 id="exam-submit-confirm-title" className="text-sm sm:text-base font-bold font-display text-main">
            Xác Nhận Nộp Bài Thi
          </h3>
        </div>

        <p className="text-xs sm:text-[0.8125rem] text-sub leading-relaxed font-sans">
          Vui lòng kiểm tra tiến trình hoàn thành bài làm trước khi hệ thống tính điểm chính thức:
        </p>

        {/* Statistics Summary Chips */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 text-center">
            <span className="text-[0.625rem] font-bold text-emerald-600 dark:text-emerald-400 block uppercase font-sans tracking-wider">
              Đã Làm
            </span>
            <span className="text-sm sm:text-base font-black text-emerald-700 dark:text-emerald-300 font-mono">
              {answeredCount}/{totalCount}
            </span>
          </div>

          <div
            className={`p-3 rounded-xl border text-center ${
              unansweredCount > 0
                ? "bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900/40 text-amber-700 dark:text-amber-300"
                : "bg-canvas-subtle border-theme text-muted-theme"
            }`}
          >
            <span className="text-[0.625rem] font-bold block uppercase font-sans tracking-wider">
              Chưa Làm
            </span>
            <span className="text-sm sm:text-base font-black font-mono">
              {unansweredCount}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-brand-tint border border-brand-subtle text-center">
            <span className="text-[0.625rem] font-bold text-brand-text block uppercase font-sans tracking-wider">
              Gắn Cờ
            </span>
            <span className="text-sm sm:text-base font-black text-brand-text font-mono">
              {flaggedCount}
            </span>
          </div>
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-end gap-2 border-t border-theme">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-surface-hover text-main text-xs font-semibold hover:bg-canvas-subtle border border-theme cursor-pointer transition-colors font-sans disabled:opacity-50"
          >
            Làm tiếp
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onQuit}
            className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-[#e11d48] dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer transition-colors font-sans disabled:opacity-50"
          >
            Thoát bài thi
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSubmit}
            className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-semibold cursor-pointer font-display transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? "Đang nộp bài..." : "Xác nhận nộp bài"}
          </button>
        </div>
      </div>
    </div>
  );
}
