"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2, XCircle, X, RotateCcw, ArrowRight, Trophy } from "lucide-react";
import type { ListeningQuiz } from "../utils/listeningParser";

export interface AudioQuizCompleteResult {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  passed: boolean;
}

export interface AudioQuizPersistResponse {
  awardedXp?: number;
  quizCompleted?: boolean;
}

export interface AudioComprehensionQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId?: string;
  lessonTitle?: string;
  quizzes: ListeningQuiz[];
  initialQuizCompleted?: boolean;
  onQuizComplete?: (
    result: AudioQuizCompleteResult
  ) => Promise<AudioQuizPersistResponse | void> | AudioQuizPersistResponse | void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

function AudioComprehensionQuizDialogBody({
  onClose,
  lessonTitle,
  quizzes,
  initialQuizCompleted = false,
  onQuizComplete,
}: {
  onClose: () => void;
  lessonTitle?: string;
  quizzes: ListeningQuiz[];
  initialQuizCompleted?: boolean;
  onQuizComplete?: AudioComprehensionQuizModalProps["onQuizComplete"];
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [persistState, setPersistState] = useState<{
    saving: boolean;
    awardedXp: number | null;
    alreadyAwarded: boolean;
  }>({
    saving: false,
    awardedXp: null,
    alreadyAwarded: Boolean(initialQuizCompleted),
  });
  const submittedAttemptRef = React.useRef(false);

  const resetQuiz = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setShowSummary(false);
    submittedAttemptRef.current = false;
    setPersistState({
      saving: false,
      awardedXp: null,
      alreadyAwarded: Boolean(initialQuizCompleted),
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const safeIdx = Math.min(currentIdx, quizzes.length - 1);
  const currentQuiz = quizzes[safeIdx];
  const selectedOption = selectedAnswers[safeIdx];
  const hasAnswered = typeof selectedOption === "number";

  const correctCount = quizzes.reduce((acc, q, i) => {
    return acc + (selectedAnswers[i] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnswered) return;
    setSelectedAnswers((prev) => ({ ...prev, [safeIdx]: optionIdx }));
  };

  const scorePercent = Math.round((correctCount / quizzes.length) * 100);

  const handleNext = () => {
    if (safeIdx + 1 < quizzes.length) {
      setCurrentIdx(safeIdx + 1);
    } else {
      setShowSummary(true);
      if (onQuizComplete && !submittedAttemptRef.current) {
        submittedAttemptRef.current = true;
        const passed = scorePercent >= 60;
        setPersistState({
          saving: true,
          awardedXp: null,
          alreadyAwarded: Boolean(initialQuizCompleted),
        });
        Promise.resolve(
          onQuizComplete({
            correctCount,
            totalQuestions: quizzes.length,
            scorePercent,
            passed,
          })
        )
          .then((res) => {
            const xp = typeof res?.awardedXp === "number" ? res.awardedXp : 0;
            const completed = Boolean(res?.quizCompleted || initialQuizCompleted || passed);
            setPersistState({
              saving: false,
              awardedXp: xp,
              alreadyAwarded: Boolean(completed && xp === 0 && passed),
            });
          })
          .catch(() => {
            setPersistState({
              saving: false,
              awardedXp: null,
              alreadyAwarded: Boolean(initialQuizCompleted),
            });
          });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 10 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-lg rounded-2xl bg-surface border border-theme shadow-2xl overflow-hidden text-main"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-theme">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-violet-500/12 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Brain className="w-4.5 h-4.5 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="min-w-0">
            <h2 id="audio-quiz-modal-title" className="text-base font-extrabold text-main">
              Kiểm tra Đọc hiểu Bài nghe
            </h2>
            {lessonTitle && (
              <p className="text-xs font-medium text-sub truncate mt-0.5">{lessonTitle}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bài kiểm tra"
          className="p-1.5 rounded-xl text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4.5 h-4.5" />
        </button>
      </div>

      {!showSummary ? (
        <div className="p-6 space-y-5">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-sub tabular-nums">
              <span>
                Câu {safeIdx + 1}/{quizzes.length}
              </span>
              <span>
                Đã đúng {correctCount}/{Object.keys(selectedAnswers).length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface-hover overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-300"
                style={{ width: `${Math.round(((safeIdx + 1) / quizzes.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <p lang="en" className="text-base font-bold text-main leading-snug">
            {currentQuiz.question}
          </p>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuiz.options.map((option, optIdx) => {
              const isPicked = selectedOption === optIdx;
              const isCorrectOpt = currentQuiz.correctIndex === optIdx;

              let styleClass =
                "bg-surface-hover/50 border-theme hover:border-theme-strong hover:bg-surface-hover text-main";
              if (hasAnswered) {
                if (isCorrectOpt) {
                  styleClass =
                    "bg-emerald-500/12 border-emerald-500/45 text-emerald-700 dark:text-emerald-300 font-semibold";
                } else if (isPicked && !isCorrectOpt) {
                  styleClass =
                    "bg-rose-500/12 border-rose-500/45 text-rose-700 dark:text-rose-300 font-semibold";
                } else {
                  styleClass = "bg-surface/40 border-theme text-muted-theme opacity-70";
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${
                    hasAnswered ? "cursor-default" : "cursor-pointer active:scale-[0.99]"
                  } ${styleClass}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-surface border border-theme text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {OPTION_LETTERS[optIdx] || optIdx + 1}
                    </span>
                    <span lang="en" className="leading-relaxed break-words">
                      {option}
                    </span>
                  </div>
                  {hasAnswered && isCorrectOpt && (
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {hasAnswered && isPicked && !isCorrectOpt && (
                    <XCircle className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation after pick */}
          {hasAnswered && currentQuiz.explanation && (
            <div className="px-4 py-3 rounded-xl bg-brand-tint/60 border border-brand/20 text-xs sm:text-[0.8125rem] text-main leading-relaxed">
              <span className="font-bold text-brand-text mr-1.5">Giải thích:</span>
              <span lang="en">{currentQuiz.explanation}</span>
            </div>
          )}

          {/* Footer: Rule #18 Single Primary CTA */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-sub hover:text-main text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Đóng
            </button>

            {hasAnswered && (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-brand text-[var(--color-primary-contrast)] font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity cursor-pointer active:scale-95"
              >
                <span>{safeIdx + 1 < quizzes.length ? "Câu tiếp theo" : "Xem kết quả"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-6 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
            <Trophy className="w-7 h-7 text-amber-600 dark:text-amber-400" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-main">
              Đúng {correctCount}/{quizzes.length} câu ({scorePercent}%)
            </h3>
            <p className="text-xs sm:text-sm text-sub font-medium">
              {scorePercent === 100
                ? "Xuất sắc! Bạn đã nắm trọn ý chính và chi tiết của bài nghe."
                : scorePercent >= 60
                  ? "Làm tốt lắm! Bạn có thể làm lại để rèn phản xạ nghe chi tiết hơn."
                  : "Hãy nghe lại đoạn hội thoại một lần nữa rồi thử lại nhé."}
            </p>
          </div>

          {persistState.saving && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-hover border border-theme text-xs font-semibold text-sub">
              <span>Đang lưu kết quả Quiz...</span>
            </div>
          )}

          {!persistState.saving &&
            scorePercent >= 60 &&
            persistState.awardedXp !== null &&
            persistState.awardedXp > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <span>+{persistState.awardedXp} XP • Đã lưu vào hồ sơ</span>
              </div>
            )}

          {!persistState.saving &&
            scorePercent >= 60 &&
            persistState.alreadyAwarded &&
            (persistState.awardedXp === null || persistState.awardedXp === 0) && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-hover border border-theme text-sub text-xs font-semibold">
                <span>Đã ghi nhận Quiz (+20 XP trước đó)</span>
              </div>
            )}

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetQuiz}
              className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại Quiz</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-brand text-[var(--color-primary-contrast)] font-bold text-xs sm:text-sm shadow-sm hover:opacity-95 transition-opacity cursor-pointer active:scale-95"
            >
              Hoàn tất
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Interactive comprehension quiz modal unlocked from Audio/Dictation/Shadowing completion.
 * Uses semantic Emerald/Rose option states, inline explanations, and Rule #18 single primary CTA.
 */
export const AudioComprehensionQuizModal: React.FC<AudioComprehensionQuizModalProps> = ({
  isOpen,
  onClose,
  lessonId,
  lessonTitle,
  quizzes,
  initialQuizCompleted = false,
  onQuizComplete,
}) => {
  return (
    <AnimatePresence>
      {isOpen && Array.isArray(quizzes) && quizzes.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="audio-quiz-modal-title"
          onClick={onClose}
        >
          <AudioComprehensionQuizDialogBody
            key={`${lessonId || lessonTitle || "quiz"}-${quizzes.length}`}
            onClose={onClose}
            lessonTitle={lessonTitle}
            quizzes={quizzes}
            initialQuizCompleted={initialQuizCompleted}
            onQuizComplete={onQuizComplete}
          />
        </div>
      )}
    </AnimatePresence>
  );
};
