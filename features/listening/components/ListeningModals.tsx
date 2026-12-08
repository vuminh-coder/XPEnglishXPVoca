"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Flag } from "lucide-react";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";
import { StudioWordDictionarySection } from "./StudioWordDictionarySection";

// ==========================================
// 1. UNBOXED WORD DICTIONARY POPOVER (Compat Wrapper)
// ==========================================

export interface DeepDictionaryModalProps {
  selectedWord: DeepWordDefinition | null;
  onClose: () => void;
  onSpeak: (word: string) => void;
  isLoading?: boolean;
}

export const DeepDictionaryModal: React.FC<DeepDictionaryModalProps> = ({
  selectedWord,
  onClose,
  onSpeak,
  isLoading = false,
}) => {
  return (
    <AnimatePresence>
      {selectedWord && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="fixed bottom-[72px] sm:bottom-6 right-4 sm:right-6 z-50 w-[86vw] max-w-[18.75rem] sm:w-[24.375rem] sm:max-w-[24.375rem] px-4 py-3.5 rounded-2xl bg-surface/95 backdrop-blur-md border border-theme shadow-lg font-sans max-h-[55vh] sm:max-h-[75vh] overflow-y-auto"
        >
          <StudioWordDictionarySection
            selectedWord={selectedWord}
            isLoading={isLoading}
            onClose={onClose}
            onSpeak={onSpeak}
            className="!pt-0 !mt-0 !border-t-0"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ==========================================
// 2. SHARED SENTENCE REPORT MODAL
// ==========================================

export interface SentenceReportModalProps {
  isOpen: boolean;
  sentenceIndex: number;
  reportReason?: string;
  onReasonChange?: (val: string) => void;
  reportDescription?: string;
  onDescriptionChange?: (val: string) => void;
  onSubmit: (e: React.FormEvent, reason?: string, description?: string) => void | Promise<void>;
  onClose: () => void;
  isSubmitting?: boolean;
}

export const SentenceReportModal: React.FC<SentenceReportModalProps> = ({
  isOpen,
  sentenceIndex,
  reportReason: controlledReason,
  onReasonChange,
  reportDescription: controlledDescription,
  onDescriptionChange,
  onSubmit,
  onClose,
  isSubmitting = false,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useDialogA11y({ isOpen, onClose, containerRef: modalRef });

  const [internalReason, setInternalReason] = useState<string>("spelling");
  const [internalDescription, setInternalDescription] = useState<string>("");

  const reason = controlledReason ?? internalReason;
  const description = controlledDescription ?? internalDescription;

  const handleReasonUpdate = (val: string) => {
    if (onReasonChange) {
      onReasonChange(val);
    } else {
      setInternalReason(val);
    }
  };

  const handleDescriptionUpdate = (val: string) => {
    if (onDescriptionChange) {
      onDescriptionChange(val);
    } else {
      setInternalDescription(val);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e, reason, description);
    if (!onDescriptionChange) {
      setInternalDescription("");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sentence-report-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="w-full max-w-md p-5 rounded-2xl bg-surface border border-theme shadow-lg space-y-4 font-sans outline-none"
          >
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2 text-main font-bold text-sm sm:text-base font-display">
                <Flag className="w-4 h-4 text-crimson-accent" />
                <span id="sentence-report-modal-title">
                  Báo Cáo Lỗi Câu #{sentenceIndex + 1}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                title="Đóng"
                className="p-1.5 rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label
                  htmlFor="sentence-report-reason"
                  className="block font-bold text-main mb-1.5"
                >
                  1. Vấn đề bạn gặp phải:
                </label>
                <select
                  id="sentence-report-reason"
                  value={reason}
                  onChange={(e) => handleReasonUpdate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-surface-input border border-theme text-main font-medium outline-none focus:border-brand focus:bg-surface"
                >
                  <option value="spelling">Lỗi chính tả / dấu câu trong text</option>
                  <option value="audio">Lỗi phát âm / audio không khớp</option>
                  <option value="translation">Bản dịch tiếng Việt chưa chuẩn</option>
                  <option value="other">Vấn đề khác</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="sentence-report-description"
                  className="block font-bold text-main mb-1.5"
                >
                  2. Mô tả chi tiết (Tùy chọn):
                </label>
                <textarea
                  id="sentence-report-description"
                  rows={3}
                  value={description}
                  onChange={(e) => handleDescriptionUpdate(e.target.value)}
                  placeholder="Mô tả cụ thể lỗi bạn thấy để ban biên tập sửa nhanh hơn..."
                  className="w-full p-3 rounded-xl bg-surface-input border border-theme text-main font-medium outline-none focus:border-brand focus:bg-surface placeholder:text-muted-theme"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-surface-hover hover:bg-surface border border-theme text-main font-semibold transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-crimson-accent hover:bg-[var(--color-danger-hover)] disabled:opacity-60 disabled:cursor-not-allowed text-[var(--text-inverse)] font-bold transition-colors active:scale-95 cursor-pointer"
                >
                  {isSubmitting ? "Đang gửi..." : "Gửi Báo Cáo"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
