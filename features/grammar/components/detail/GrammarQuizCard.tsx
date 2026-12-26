"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Volume2,
  XCircle,
} from "lucide-react";
import { GrammarExercise } from "../../types/grammarTypes";
import { safeSpeakText, stopTTS } from "@/shared/utils/mobileAudio";
import { playSyntheticAudioFeedback } from "@/features/listening/utils/dictationEngine";

export interface GrammarQuizCardProps {
  exercise: GrammarExercise;
  exercises?: GrammarExercise[];
  currentIndex: number;
  totalCount: number;
  topicName: string;
  userAnswer?: string;
  answers?: Record<number, string>;
  onJumpTo?: (index: number) => void;
  onSelectOption: (exerciseId: number, option: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onSubmit: () => void;
  onRegenerate: () => void;
  loading: boolean;
  isLastQuestion: boolean;
  allAnswered: boolean;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Cơ bản",
  medium: "Trung bình",
  hard: "Vận dụng cao",
};

export function GrammarQuizCard({
  exercise,
  exercises,
  currentIndex,
  totalCount,
  topicName,
  userAnswer,
  answers = {},
  onJumpTo,
  onSelectOption,
  onNext,
  onPrev,
  onSubmit,
  onRegenerate,
  loading,
  isLastQuestion,
  allAnswered,
}: GrammarQuizCardProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    return () => {
      stopTTS();
    };
  }, [exercise.sentence]);

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      stopTTS();
      setIsPlayingAudio(false);
      return;
    }
    const cleanText = exercise.sentence.replace(/_{2,}/g, " blank ");
    setIsPlayingAudio(true);
    safeSpeakText(cleanText, {
      rate: 0.92,
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const handleOptionClick = (opt: string) => {
    if (userAnswer) return;
    const isCorrectOpt = opt === exercise.correctAnswer;
    try {
      playSyntheticAudioFeedback(isCorrectOpt ? "correct" : "incorrect");
    } catch {
      // AudioContext optional in headless environments
    }
    onSelectOption(exercise.id, opt);
  };

  const answeredCount = exercises
    ? exercises.filter((ex) => Boolean(answers[ex.id])).length
    : Math.max(Object.keys(answers).length, userAnswer ? 1 : 0);
  const progressPercent = Math.round(((currentIndex + 1) / totalCount) * 100);
  const isCorrectSelected =
    Boolean(userAnswer) && userAnswer === exercise.correctAnswer;
  const difficultyLabel = exercise.difficulty
    ? DIFFICULTY_LABELS[exercise.difficulty.toLowerCase()] || exercise.difficulty
    : null;

  return (
    <div className="space-y-6">
      {/* Top Question Progress & 1..N Jump Dots */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
              Câu {currentIndex + 1}/{totalCount}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {topicName}
            </span>
            {difficultyLabel && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {difficultyLabel}
                </span>
              </>
            )}
          </div>

          <div
            role="group"
            aria-label="Chọn câu hỏi"
            className="flex items-center gap-1.5"
          >
            {Array.from({ length: totalCount }).map((_, idx) => {
              const isCurrent = idx === currentIndex;
              const targetEx = exercises?.[idx];
              const hasAnswer = targetEx
                ? Boolean(answers[targetEx.id])
                : Boolean(answers[idx + 1] ?? answers[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onJumpTo?.(idx)}
                  disabled={!onJumpTo}
                  aria-label={`Đi tới câu ${idx + 1}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`w-8 h-8 sm:w-7 sm:h-7 rounded-full text-xs font-bold tabular-nums border transition-colors ${
                    isCurrent
                      ? "bg-brand border-brand text-white"
                      : hasAnswer
                      ? "bg-emerald-50/85 dark:bg-emerald-950/45 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                      : "bg-surface border-theme text-sub hover:border-brand/50"
                  } ${onJumpTo ? "cursor-pointer" : ""}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-1 w-full bg-surface-hover rounded-full overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Prompt */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-base sm:text-lg font-bold text-main leading-relaxed">
          {exercise.sentence}
        </p>
        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={isPlayingAudio ? "Dừng đọc câu" : "Nghe câu hỏi"}
          title="Nghe câu hỏi"
          className={`shrink-0 h-9 sm:h-8 px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
            isPlayingAudio
              ? "bg-brand border-brand text-white"
              : "bg-canvas-subtle border-theme text-sub hover:border-brand/40"
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isPlayingAudio ? "Dừng" : "Nghe"}
          </span>
        </button>
      </div>

      {/* Answer Options — Legible Tinted Borders */}
      <div className="grid grid-cols-1 gap-2.5">
        {exercise.options.map((opt, idx) => {
          const letter = OPTION_LETTERS[idx] || String(idx + 1);
          const isSelected = userAnswer === opt;
          const isCorrectOption = opt === exercise.correctAnswer;

          let containerStyle =
            "bg-surface border border-theme hover:border-brand text-main cursor-pointer";
          let letterBadgeStyle =
            "bg-canvas-subtle text-main border border-theme";

          if (userAnswer) {
            if (isCorrectOption) {
              containerStyle =
                "bg-emerald-50/85 dark:bg-emerald-950/45 border-2 border-emerald-500 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 cursor-default";
              letterBadgeStyle =
                "bg-emerald-600 border-emerald-600 text-white";
            } else if (isSelected) {
              containerStyle =
                "bg-rose-50/85 dark:bg-rose-950/45 border-2 border-rose-500 dark:border-rose-400 text-rose-950 dark:text-rose-100 cursor-default";
              letterBadgeStyle = "bg-rose-600 border-rose-600 text-white";
            } else {
              containerStyle =
                "bg-canvas-subtle/60 border border-theme text-muted-theme cursor-default";
              letterBadgeStyle =
                "bg-surface-hover text-muted-theme border border-theme";
            }
          }

          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              disabled={Boolean(userAnswer)}
              onClick={() => handleOptionClick(opt)}
              className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 transition-colors ${containerStyle}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${letterBadgeStyle}`}
                >
                  {letter}
                </span>
                <span className="text-sm sm:text-[0.9375rem] font-semibold break-words">
                  {opt}
                </span>
              </div>

              {userAnswer && isCorrectOption && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
              )}
              {userAnswer && isSelected && !isCorrectOption && (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Inline Explanation after answering */}
      {userAnswer && (
        <div
          className={`border-l-2 pl-4 py-1 space-y-1.5 ${
            isCorrectSelected
              ? "border-emerald-500 dark:border-emerald-400"
              : "border-rose-500 dark:border-rose-400"
          }`}
        >
          <p
            className={`text-xs font-bold uppercase tracking-wider ${
              isCorrectSelected
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-rose-700 dark:text-rose-300"
            }`}
          >
            {isCorrectSelected
              ? "Chính xác"
              : `Đáp án đúng: ${exercise.correctAnswer}`}
          </p>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}

      {/* Navigation & Submit Footer */}
      <div className="pt-4 border-t border-theme flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            className="h-10 sm:h-9 px-4 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold text-main disabled:opacity-45 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={loading}
            title="Tạo bộ 5 câu mới"
            className="h-10 sm:h-9 px-3.5 rounded-full bg-surface border border-theme text-xs font-semibold text-sub hover:border-brand/40 hover:text-main inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đổi bộ đề</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          {!isLastQuestion && !allAnswered && (
            <button
              type="button"
              onClick={onNext}
              className="h-10 sm:h-9 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {(isLastQuestion || allAnswered) && (
            <>
              {!isLastQuestion && (
                <button
                  type="button"
                  onClick={onNext}
                  className="h-10 sm:h-9 px-4 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  Câu tiếp
                </button>
              )}
              <button
                type="button"
                onClick={onSubmit}
                disabled={!allAnswered || loading}
                className="h-10 sm:h-9 px-5 rounded-full bg-brand hover:bg-brand-hover disabled:bg-surface-hover disabled:text-muted-theme text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {allAnswered
                    ? "Nộp bài & chấm điểm"
                    : `Hoàn thành (${answeredCount}/${totalCount})`}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
