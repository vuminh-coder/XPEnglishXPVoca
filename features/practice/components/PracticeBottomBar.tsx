"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Volume2, BookOpen, RotateCw } from "lucide-react";
import { SubMode, FlashcardRating } from "../types";

interface PracticeBottomBarProps {
  canSubmit: boolean;
  isAnswered: boolean;
  isCorrect: boolean;
  correctAnswerText: string;
  targetWord?: string;
  example?: string;
  exampleVi?: string;
  subMode: SubMode;
  earnedXp?: number;
  fIsFlipped?: boolean;
  onFlipCard?: () => void;
  onRateFlashcard?: (rating: FlashcardRating) => void;
  onSubmit: () => void;
  onNext: () => void;
  onSkip?: () => void;
  onOpenDetails?: () => void;
  onPlayAudio?: () => void;
  onPlayExampleAudio?: () => void;
}

export function PracticeBottomBar({
  canSubmit,
  isAnswered,
  isCorrect,
  correctAnswerText,
  example,
  exampleVi,
  subMode,
  earnedXp,
  fIsFlipped = false,
  onFlipCard,
  onRateFlashcard,
  onSubmit,
  onNext,
  onSkip,
  onOpenDetails,
  onPlayAudio,
  onPlayExampleAudio,
}: PracticeBottomBarProps) {
  const [isExampleExpanded, setIsExampleExpanded] = useState(false);

  // Reset example expansion when answer status changes (new question)
  useEffect(() => {
    if (!isAnswered) {
      setIsExampleExpanded(false);
    }
  }, [isAnswered]);

  // Keyboard shortcuts are handled centrally by usePracticeKeyboard to prevent double firing

  const footerTone = !isAnswered
    ? "bg-transparent border-t border-slate-200/60 dark:border-slate-800/70"
    : isCorrect
    ? "bg-emerald-50/95 dark:bg-[#133818] border-t border-emerald-200/80 dark:border-[#1e5a27]"
    : "bg-rose-50/95 dark:bg-[#3d1417] border-t border-rose-200/80 dark:border-[#631e24]";

  const handleToggleExample = () => {
    if (example || exampleVi) {
      setIsExampleExpanded((prev) => !prev);
    } else if (onOpenDetails) {
      onOpenDetails();
    }
  };

  return (
    <div
      data-testid="practice-bottom-bar"
      className={`sticky bottom-0 z-20 w-full transition-colors shrink-0 ${footerTone}`}
    >
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-2.5 pb-2.5 sm:pt-3.5 sm:pb-3.5">
        {subMode === "flashcard" ? (
          !fIsFlipped ? (
            <div className="flex items-center justify-between gap-3 max-w-full">
              {onSkip ? (
                <button
                  type="button"
                  onClick={onSkip}
                  className="h-9 sm:h-9.5 px-3 text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-muted-theme hover:text-main cursor-pointer active:scale-95 transition-all shrink-0"
                  title="Bỏ qua từ này"
                >
                  <span>Bỏ qua</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={onFlipCard}
                className="flex-1 sm:max-w-xs h-10 sm:h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all ml-auto"
                title="Lật thẻ để xem giải nghĩa (Phím Space)"
              >
                <RotateCw className="w-4 h-4 stroke-[2.4]" />
                <span>Lật thẻ</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 max-w-xl mx-auto">
              <button
                type="button"
                onClick={() => onRateFlashcard?.("again")}
                className="min-h-[2.75rem] h-auto sm:h-11 px-2.5 sm:px-4 py-1.5 rounded-full border border-rose-200 hover:border-rose-300 bg-rose-50/90 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:hover:bg-rose-950/70 dark:text-rose-300 font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
                title="Cần ôn lại (Phím 1)"
              >
                <span className="text-[0.6875rem] sm:text-sm font-black font-display leading-tight">1. Cần ôn lại</span>
              </button>

              <button
                type="button"
                onClick={() => onRateFlashcard?.("good")}
                className="min-h-[2.75rem] h-auto sm:h-11 px-2.5 sm:px-4 py-1.5 rounded-full border border-brand-subtle hover:border-brand bg-brand-tint hover:bg-brand/15 text-brand-text font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
                title="Đã nhớ (Phím 2)"
              >
                <span className="text-[0.6875rem] sm:text-sm font-black font-display leading-tight">2. Đã nhớ</span>
              </button>

              <button
                type="button"
                onClick={() => onRateFlashcard?.("easy")}
                className="min-h-[2.75rem] h-auto sm:h-11 px-2.5 sm:px-4 py-1.5 rounded-full border border-emerald-200 hover:border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:hover:bg-emerald-950/70 dark:text-emerald-300 font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
                title="Thuộc lòng (Phím 3)"
              >
                <span className="text-[0.6875rem] sm:text-sm font-black font-display leading-tight">3. Thuộc lòng</span>
              </button>
            </div>
          )
        ) : !isAnswered ? (
          <div className="flex items-center justify-between gap-3 max-w-full">
            {onSkip ? (
              <button
                type="button"
                onClick={onSkip}
                className="h-9 sm:h-9.5 px-4 rounded-full text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-sub hover:text-main hover:bg-surface-hover cursor-pointer active:scale-95 transition-all shrink-0"
                title="Bỏ qua câu hỏi này"
              >
                <span>Bỏ qua</span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              className={`flex-1 sm:max-w-xs h-10 sm:h-11 px-6 rounded-full text-xs sm:text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 transition-all ml-auto ${
                canSubmit
                  ? "bg-brand hover:bg-brand-hover text-white cursor-pointer active:scale-[0.98]"
                  : "bg-surface-input border border-theme text-muted-theme cursor-not-allowed"
              }`}
            >
              <span>Kiểm tra</span>
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col gap-2"
          >
            {/* UPWARD EXPANDED CONTEXT EXAMPLE DRAWER */}
            <AnimatePresence>
              {isExampleExpanded && (example || exampleVi) && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: 6 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: 6 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="overflow-hidden"
                >
                  <div
                    className={`p-2.5 sm:p-3 rounded-xl border flex items-start justify-between gap-2.5 shadow-2xs ${
                      isCorrect
                        ? "bg-surface/90 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-100"
                        : "bg-surface/90 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-100"
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <BookOpen className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs sm:text-sm font-bold leading-snug">
                          &ldquo;{example || "She used the vocabulary in a real-world sentence."}&rdquo;
                        </p>
                        {exampleVi && (
                          <p className="text-[0.6875rem] sm:text-xs opacity-85 font-medium leading-snug">
                            {exampleVi}
                          </p>
                        )}
                      </div>
                    </div>

                    {onPlayExampleAudio && (
                      <button
                        type="button"
                        onClick={onPlayExampleAudio}
                        className={`w-8 h-8 rounded-full border inline-flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0 ${
                          isCorrect
                            ? "bg-surface border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 hover:bg-surface-hover"
                            : "bg-surface border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 hover:bg-surface-hover"
                        }`}
                        title="Nghe phát âm câu ví dụ"
                        aria-label="Nghe phát âm câu ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[2.2]" />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* MAIN ACTION BAR ROW */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full flex items-center justify-center text-white shadow-sm ${
                    isCorrect
                      ? "bg-[#00b533] dark:bg-[#22c55e]"
                      : "bg-[#ff4b4b] dark:bg-[#f43f5e]"
                  }`}
                >
                  {isCorrect ? (
                    <Check className="w-5.5 h-5.5 sm:w-6 sm:h-6 stroke-[3.6]" />
                  ) : (
                    <X className="w-5.5 h-5.5 sm:w-6 sm:h-6 stroke-[3.6]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 leading-tight">
                    <span
                      className={`text-base sm:text-lg font-black font-display ${
                        isCorrect
                          ? "text-[#15803d] dark:text-[#86efac]"
                          : "text-[#be123c] dark:text-[#fda4af]"
                      }`}
                    >
                      {isCorrect ? "Chính xác!" : "Đáp án đúng:"}
                    </span>
                    {isCorrect && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#fcd34d] text-[#78350f] text-[0.6875rem] sm:text-xs font-black font-display shadow-2xs">
                        +{earnedXp ?? (subMode === "writing" || subMode === "speaking" ? 15 : 10)} XP
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs sm:text-sm font-semibold truncate leading-tight pt-0.5 ${
                      isCorrect
                        ? "text-[#166534] dark:text-[#bbf7d0]"
                        : "text-[#be123c] dark:text-[#fecdd3]"
                    }`}
                  >
                    {correctAnswerText}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto shrink-0">
                {onPlayAudio && (
                  <button
                    type="button"
                    onClick={onPlayAudio}
                    className={`min-w-[2.5rem] min-h-[2.5rem] p-2 flex items-center justify-center transition-transform cursor-pointer hover:scale-110 active:scale-95 shrink-0 ${
                      isCorrect
                        ? "text-[#15803d] dark:text-[#86efac] hover:text-[#166534]"
                        : "text-[#be123c] dark:text-[#fda4af] hover:text-[#9f1239]"
                    }`}
                    title="Nghe lại phát âm"
                    aria-label="Nghe lại phát âm"
                  >
                    <Volume2 className="w-6 h-6 sm:w-6.5 sm:h-6.5 stroke-[2.3]" />
                  </button>
                )}

                {(example || onOpenDetails) && (
                  <button
                    type="button"
                    onClick={handleToggleExample}
                    className={`flex items-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0 ${
                      isExampleExpanded
                        ? isCorrect
                          ? "bg-[#15803d] text-white"
                          : "bg-[#be123c] text-white"
                        : isCorrect
                        ? "text-[#15803d] hover:bg-emerald-200/50 dark:text-[#86efac]"
                        : "text-[#be123c] hover:bg-rose-200/50 dark:text-[#fda4af]"
                    }`}
                    title={isExampleExpanded ? "Thu gọn ví dụ ngữ cảnh" : "Xem ví dụ ngữ cảnh thực tế"}
                  >
                    <BookOpen className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>{isExampleExpanded ? "Ẩn ví dụ" : "Xem ví dụ"}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onNext}
                  className={`flex-1 sm:flex-none h-10 sm:h-11 min-w-[7.5rem] sm:min-w-[8.75rem] px-5 sm:px-7 rounded-full text-xs sm:text-sm font-black font-display uppercase tracking-wider text-white flex items-center justify-center cursor-pointer active:scale-[0.98] transition-all ${
                    isCorrect
                      ? "bg-[#00b533] hover:bg-[#009e2c]"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  <span>TIẾP TỤC</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
