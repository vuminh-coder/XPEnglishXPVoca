"use client";

import React from "react";
import { CheckCircle2, X, Timer, Star } from "lucide-react";
import { PracticeWord, QuizOption } from "../types";

interface PracticeQuizArenaProps {
  currentWord: PracticeWord;
  quizOptions: QuizOption[];
  qSelectedOpt: string | null;
  qIsAnswered: boolean;
  questionTimeLeft?: number;
  isCurrentBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onPlayAudio?: (word: string) => void;
  onSelectOption: (opt: QuizOption) => void;
}

export function PracticeQuizArena({
  quizOptions,
  qSelectedOpt,
  qIsAnswered,
  questionTimeLeft,
  isCurrentBookmarked = false,
  onToggleBookmark,
  onSelectOption,
}: PracticeQuizArenaProps) {
  const hasTimer = typeof questionTimeLeft === "number";
  const isUrgent = hasTimer && !qIsAnswered && (questionTimeLeft as number) <= 5;

  return (
    <div className="flex-1 flex flex-col justify-center min-h-0 select-none py-1 gap-2 sm:gap-2.5">
      {/* Subtle Top Meta Row: Unboxed Countdown Timer & Bookmark Toggle */}
      {(hasTimer || onToggleBookmark) && (
        <div className="flex items-center justify-between gap-2 px-0.5 min-h-[1.625rem]">
          {hasTimer && !qIsAnswered ? (
            <div
              role="timer"
              aria-label={`Thời gian còn lại: ${questionTimeLeft} giây`}
              className={`inline-flex items-center gap-1.5 text-xs font-display tabular-nums transition-colors ${
                isUrgent
                  ? "font-extrabold text-rose-600 dark:text-rose-400"
                  : "font-bold text-slate-500 dark:text-slate-400"
              }`}
            >
              <Timer className="w-3.5 h-3.5 stroke-[2.3]" aria-hidden="true" />
              <span>{questionTimeLeft}s</span>
            </div>
          ) : (
            <div />
          )}

          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              title={isCurrentBookmarked ? "Đã lưu vào sổ tay" : "Lưu vào sổ tay"}
              aria-label="Lưu vào sổ tay"
              className={`h-8 px-3 rounded-full border flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isCurrentBookmarked
                  ? "text-amber-600 dark:text-amber-400 bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700"
                  : "bg-surface-input border-theme text-sub hover:text-amber-500 hover:bg-surface hover:border-theme-strong"
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 stroke-[2.2] ${
                  isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                }`}
              />
              <span>{isCurrentBookmarked ? "Đã lưu" : "Lưu từ"}</span>
            </button>
          )}
        </div>
      )}

      {/* 4 Quiz Option Cards (Flat 2D Apple-style cards with crisp 1px hairline border — zero 3D bottom ledge or shadow) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
        {quizOptions.map((opt, idx) => {
          const isSelected = qSelectedOpt === opt.id;
          const letter = String.fromCharCode(65 + idx);

          let btnStyle =
            "border border-theme bg-surface-input text-main hover:border-theme-strong hover:bg-surface active:scale-[0.985]";

          let letterStyle =
            "text-sub group-hover:text-main font-extrabold";

          if (isSelected && !qIsAnswered) {
            btnStyle =
              "border border-brand ring-1 ring-[var(--color-primary-ring)] bg-brand-tint text-brand-text active:scale-[0.985]";
            letterStyle = "text-brand-text font-black";
          }

          if (qIsAnswered) {
            if (opt.isCorrect) {
              btnStyle =
                "border border-emerald-500 dark:border-emerald-500/80 bg-emerald-50/85 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-200";
              letterStyle = "text-emerald-600 dark:text-emerald-400 font-black";
            } else if (isSelected && !opt.isCorrect) {
              btnStyle =
                "border border-rose-500 dark:border-rose-500/80 bg-rose-50/85 dark:bg-rose-950/45 text-rose-800 dark:text-rose-200";
              letterStyle = "text-rose-600 dark:text-rose-400 font-black";
            } else {
              btnStyle =
                "border border-theme bg-canvas-subtle/50 text-muted-theme opacity-50 cursor-default";
              letterStyle = "text-muted-theme font-medium";
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={qIsAnswered}
              onClick={() => onSelectOption(opt)}
              className={`group w-full min-h-[3.25rem] sm:min-h-[3.5rem] px-4 sm:px-5 py-2.5 sm:py-3 rounded-[20px] text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${btnStyle}`}
            >
              <div className="flex items-baseline gap-3 min-w-0 flex-1">
                {/* Letter indicator: A. B. C. D. */}
                <span
                  className={`text-[0.9375rem] sm:text-base font-sans shrink-0 transition-colors ${letterStyle}`}
                >
                  {letter}.
                </span>

                {/* Option Text */}
                <span className="text-sm sm:text-base font-bold leading-snug line-clamp-2 break-words flex-1">
                  {opt.text}
                </span>
              </div>

              {/* Status Icons */}
              {qIsAnswered && opt.isCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[2.5]" />
              )}
              {qIsAnswered && isSelected && !opt.isCorrect && (
                <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 stroke-[2.5]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
