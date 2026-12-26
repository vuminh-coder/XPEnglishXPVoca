import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Star,
  X,
} from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";
import { UserExamAnswers } from "@/features/exam-prep/utils/examScoringEngine";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

export interface ExamAnswerSheetProps {
  questions: ExamQuestion[];
  currentQuestionIndex: number;
  onSelectQuestion: (index: number) => void;
  userAnswers: UserExamAnswers;
  flaggedQuestions: Record<string, boolean>;
}

export function ExamDesktopAnswerSheet({
  questions,
  currentQuestionIndex,
  onSelectQuestion,
  userAnswers,
  flaggedQuestions,
}: ExamAnswerSheetProps) {
  const answeredCount = Object.keys(userAnswers).length;
  const unansweredCount = Math.max(0, questions.length - answeredCount);
  const flaggedCount = Object.values(flaggedQuestions).filter(Boolean).length;

  return (
    <aside
      data-testid="exam-answer-sheet-dock"
      className="hidden lg:flex lg:flex-col w-[20rem] xl:w-[21.75rem] shrink-0 lg:border-l border-theme bg-surface h-full min-h-0 overflow-hidden select-none"
    >
      {/* Top Header Aligned 1:1 With Left TopBar (52px) */}
      <div className="flex items-center justify-between gap-2 px-4 h-[3.25rem] border-b border-theme shrink-0">
        <div className="h-full flex items-center gap-1.5 text-xs font-bold border-b-2 -mb-px border-brand text-brand-text">
          <FileText className="w-3.5 h-3.5" />
          <span>Phiếu Trả Lời ({answeredCount}/{questions.length})</span>
        </div>

        <div className="flex items-center gap-2 text-[0.6875rem] font-medium text-muted-theme tabular-nums shrink-0">
          {flaggedCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
              {flaggedCount}
            </span>
          ) : (
            <span>Còn {unansweredCount}</span>
          )}
        </div>
      </div>

      {/* Compact Scrollable Question Chips Grid (Matches /study/reading/[id] style) */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <div className="grid grid-cols-6 gap-1">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentQuestionIndex;
            const userChoice = userAnswers[q.id];
            const isAnswered = !!userChoice;
            const isFlagged = !!flaggedQuestions[q.id];

            let chipClass =
              "text-sub hover:bg-surface-hover";

            if (isFlagged) {
              chipClass =
                "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 ring-1 ring-amber-300/80 dark:ring-amber-700/60";
            } else if (isCurrent) {
              chipClass =
                "bg-brand-tint text-brand-text ring-1 ring-[var(--color-primary-ring)]";
            } else if (isAnswered) {
              chipClass =
                "bg-surface-hover text-brand-text";
            }

            if (isFlagged && isCurrent) {
              chipClass += " ring-2 ring-amber-500 dark:ring-amber-400";
            }

            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Câu ${idx + 1}${userChoice ? ` đáp án ${userChoice}` : ""}`}
                onClick={() => onSelectQuestion(idx)}
                className={`h-8 rounded-full text-xs font-bold font-sans transition-colors cursor-pointer flex items-center justify-center gap-0.5 relative tabular-nums ${chipClass}`}
              >
                <span>{idx + 1}</span>
                {isAnswered && (
                  <span className="text-[0.625rem] font-extrabold opacity-80">
                    {userChoice}
                  </span>
                )}
                {!isAnswered && isFlagged && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 absolute top-1 right-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export interface ExamMobileAnswerDrawerProps extends ExamAnswerSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExamMobileAnswerDrawer({
  isOpen,
  onClose,
  questions,
  currentQuestionIndex,
  onSelectQuestion,
  userAnswers,
  flaggedQuestions,
}: ExamMobileAnswerDrawerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useDialogA11y({ isOpen, onClose, containerRef, initialFocusRef: closeButtonRef });

  const answeredCount = Object.keys(userAnswers).length;
  const unansweredCount = Math.max(0, questions.length - answeredCount);
  const flaggedCount = Object.values(flaggedQuestions).filter(Boolean).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exam-mobile-sheet-title"
            tabIndex={-1}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="w-full max-w-lg max-h-[82vh] overflow-y-auto bg-surface rounded-t-2xl sm:rounded-2xl border border-theme shadow-2xl p-4 sm:p-5 space-y-3.5 outline-none"
          >
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-brand-text shrink-0" />
                <h3 id="exam-mobile-sheet-title" className="text-xs font-bold text-main font-sans truncate">
                  Phiếu Trả Lời ({answeredCount}/{questions.length})
                </h3>
              </div>
              <div className="flex items-center gap-2.5 text-[0.6875rem] font-medium text-sub tabular-nums shrink-0">
                <span>Đã làm {answeredCount}</span>
                <span>Còn {unansweredCount}</span>
                {flaggedCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                    {flaggedCount}
                  </span>
                )}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng phiếu trả lời"
                  className="p-1.5 rounded-full text-sub hover:text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Compact Answer Chips Grid matching Desktop Dock */}
            <div className="max-h-[54vh] overflow-y-auto py-1">
              <div className="grid grid-cols-6 gap-1.5">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIndex;
                  const userChoice = userAnswers[q.id];
                  const isAnswered = !!userChoice;
                  const isFlagged = !!flaggedQuestions[q.id];

                  let chipClass =
                    "text-sub hover:bg-surface-hover";

                  if (isFlagged) {
                    chipClass =
                      "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 ring-1 ring-amber-300/80 dark:ring-amber-700/60";
                  } else if (isCurrent) {
                    chipClass =
                      "bg-brand-tint text-brand-text ring-1 ring-[var(--color-primary-ring)]";
                  } else if (isAnswered) {
                    chipClass =
                      "bg-surface-hover text-brand-text";
                  }

                  if (isFlagged && isCurrent) {
                    chipClass += " ring-2 ring-amber-500 dark:ring-amber-400";
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        onSelectQuestion(idx);
                        onClose();
                      }}
                      className={`h-9 rounded-full text-xs font-bold font-sans transition-colors cursor-pointer flex items-center justify-center gap-0.5 tabular-nums ${chipClass}`}
                    >
                      <span>{idx + 1}</span>
                      {isAnswered && (
                        <span className="text-[0.625rem] font-extrabold opacity-80">
                          {userChoice}
                        </span>
                      )}
                      {!isAnswered && isFlagged && (
                        <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
