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
      className="fixed inset-0 z-50 bg-[var(--bg-modal-overlay)] backdrop-blur-md flex items-center justify-center p-4"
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
          <div className="p-3 rounded-xl bg-emerald-tint border border-emerald-accent/35 text-center">
            <span className="text-[0.625rem] font-bold text-emerald-text block uppercase font-sans tracking-wider">
              Đã Làm
            </span>
            <span className="text-sm sm:text-base font-black text-emerald-text font-mono">
              {answeredCount}/{totalCount}
            </span>
          </div>

          <div
            className={`p-3 rounded-xl border text-center ${
              unansweredCount > 0
                ? "bg-amber-tint border-amber-accent/40 text-amber-text"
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
            className="min-h-[2.75rem] sm:min-h-0 px-3.5 py-2 rounded-xl bg-surface-hover text-main text-xs font-semibold hover:bg-canvas-subtle border border-theme cursor-pointer transition-colors font-sans disabled:opacity-50"
          >
            Làm tiếp
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onQuit}
            className="min-h-[2.75rem] sm:min-h-0 px-3.5 py-2 rounded-xl bg-crimson-tint text-crimson-text border border-crimson-accent/40 text-xs font-semibold hover:opacity-90 cursor-pointer transition-opacity font-sans disabled:opacity-50"
          >
            Thoát bài thi
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSubmit}
            className="min-h-[2.75rem] sm:min-h-0 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer font-display transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? "Đang nộp bài..." : "Xác nhận nộp bài"}
          </button>
        </div>
      </div>
    </div>
  );
}
