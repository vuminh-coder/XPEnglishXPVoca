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
    ? "bg-transparent border-t border-theme"
    : isCorrect
    ? "bg-emerald-tint border-t border-emerald-accent/35"
    : "bg-crimson-tint border-t border-crimson-accent/35";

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
                  className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-muted-theme hover:text-main cursor-pointer active:scale-95 transition-all shrink-0"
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
                className="flex-1 sm:max-w-xs min-h-[2.75rem] h-11 px-6 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all ml-auto"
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
                className="min-h-[2.75rem] h-auto sm:h-11 px-2 sm:px-3 py-1.5 rounded-xl border border-crimson-accent/40 hover:border-crimson-accent bg-crimson-tint hover:bg-crimson-tint/80 text-crimson-text font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
                title="Cần ôn lại (Phím 1)"
              >
                <span className="text-[0.6875rem] sm:text-sm font-black font-display leading-tight">1. Cần ôn lại</span>
              </button>

              <button
                type="button"
                onClick={() => onRateFlashcard?.("good")}
                className="min-h-[2.75rem] h-auto sm:h-11 px-2 sm:px-3 py-1.5 rounded-xl border border-brand-subtle hover:border-brand bg-brand-tint hover:bg-brand/15 text-brand-text font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
                title="Đã nhớ (Phím 2)"
              >
                <span className="text-[0.6875rem] sm:text-sm font-black font-display leading-tight">2. Đã nhớ</span>
              </button>

              <button
                type="button"
                onClick={() => onRateFlashcard?.("easy")}
                className="min-h-[2.75rem] h-auto sm:h-11 px-2 sm:px-3 py-1.5 rounded-xl border border-emerald-accent/40 hover:border-emerald-accent bg-emerald-tint hover:bg-emerald-tint/80 text-emerald-text font-bold flex items-center justify-center text-center transition-all cursor-pointer active:scale-[0.98]"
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
                className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-muted-theme hover:text-main cursor-pointer active:scale-95 transition-all shrink-0"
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
              className={`flex-1 sm:max-w-xs min-h-[2.75rem] h-11 px-6 rounded-xl text-xs sm:text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 transition-all ml-auto ${
                canSubmit
                  ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] cursor-pointer active:scale-[0.98]"
                  : "bg-surface-hover border border-theme text-muted-theme cursor-not-allowed"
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
            {/* UPWARD EXPANDED CONTEXT EXAMPLE DRAWER (Transform/opacity only — zero height layout thrashing) */}
            <AnimatePresence>
              {isExampleExpanded && (example || exampleVi) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                >
                  <div
                    className={`p-2.5 sm:p-3 rounded-xl border flex items-start justify-between gap-2.5 shadow-2xs ${
                      isCorrect
                        ? "bg-surface/95 border-emerald-accent/40 text-emerald-text"
                        : "bg-surface/95 border-crimson-accent/40 text-crimson-text"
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
                        className={`min-w-[2.75rem] min-h-[2.75rem] lg:min-w-0 lg:min-h-0 lg:p-1.5 flex items-center justify-center rounded-lg border transition-all cursor-pointer active:scale-90 shrink-0 ${
                          isCorrect
                            ? "bg-surface border-emerald-accent/40 text-emerald-text hover:bg-surface-hover"
                            : "bg-surface border-crimson-accent/40 text-crimson-text hover:bg-surface-hover"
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

            {/* MAIN ACTION BAR ROW (Screen reader live announcement) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1"
              >
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full flex items-center justify-center text-[var(--color-primary-contrast)] shadow-sm ${
                    isCorrect
                      ? "bg-emerald-accent"
                      : "bg-crimson-accent"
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
                          ? "text-emerald-text"
                          : "text-crimson-text"
                      }`}
                    >
                      {isCorrect ? "Chính xác!" : "Đáp án đúng:"}
                    </span>
                    {isCorrect && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-tint border border-amber-accent/40 text-amber-text text-[0.6875rem] sm:text-xs font-black font-display shadow-2xs">
                        +{earnedXp ?? (subMode === "writing" || subMode === "speaking" ? 15 : 10)} XP
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs sm:text-sm font-semibold truncate leading-tight pt-0.5 ${
                      isCorrect
                        ? "text-emerald-text"
                        : "text-crimson-text"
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
                    className={`min-w-[2.75rem] min-h-[2.75rem] p-2 flex items-center justify-center transition-transform cursor-pointer hover:scale-110 active:scale-95 shrink-0 ${
                      isCorrect
                        ? "text-emerald-text hover:opacity-85"
                        : "text-crimson-text hover:opacity-85"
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
                    className={`flex items-center gap-1.5 min-h-[2.75rem] lg:min-h-[2.25rem] px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0 ${
                      isExampleExpanded
                        ? isCorrect
                          ? "bg-emerald-accent text-[var(--color-primary-contrast)]"
                          : "bg-crimson-accent text-[var(--color-primary-contrast)]"
                        : isCorrect
                        ? "text-emerald-text hover:bg-emerald-tint/80"
                        : "text-crimson-text hover:bg-crimson-tint/80"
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
                  className={`flex-1 sm:flex-none min-h-[2.75rem] h-11 min-w-[7.5rem] sm:min-w-[8.75rem] px-5 sm:px-7 rounded-xl text-xs sm:text-sm font-black font-display uppercase tracking-wider text-[var(--color-primary-contrast)] flex items-center justify-center cursor-pointer active:scale-[0.98] transition-all ${
                    isCorrect
                      ? "bg-emerald-accent hover:opacity-90"
                      : "bg-crimson-accent hover:opacity-90"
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
