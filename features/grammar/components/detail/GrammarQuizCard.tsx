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
            <span className="text-xs font-bold text-main tabular-nums">
              Câu {currentIndex + 1}/{totalCount}
            </span>
            <span aria-hidden="true" className="text-theme-strong">
              ·
            </span>
            <span className="text-xs text-sub">
              {topicName}
            </span>
            {difficultyLabel && (
              <>
                <span aria-hidden="true" className="text-theme-strong">
                  ·
                </span>
                <span className="text-xs font-semibold text-sub">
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
                  className={`min-w-[2.75rem] min-h-[2.75rem] lg:min-w-[1.75rem] lg:min-h-[1.75rem] lg:w-7 lg:h-7 rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                    isCurrent
                      ? "bg-brand border-brand text-[var(--color-primary-contrast)]"
                      : hasAnswer
                      ? "bg-emerald-tint border-emerald-accent/50 text-emerald-text"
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
          className={`shrink-0 min-h-[2.75rem] min-w-[2.75rem] lg:min-w-0 lg:min-h-[2rem] px-3 lg:px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
            isPlayingAudio
              ? "bg-brand border-brand text-[var(--color-primary-contrast)]"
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
                "bg-emerald-tint border-2 border-emerald-accent text-emerald-text cursor-default";
              letterBadgeStyle =
                "bg-emerald-accent border-emerald-accent text-[var(--color-primary-contrast)]";
            } else if (isSelected) {
              containerStyle =
                "bg-crimson-tint border-2 border-crimson-accent text-crimson-text cursor-default";
              letterBadgeStyle = "bg-crimson-accent border-crimson-accent text-[var(--color-primary-contrast)]";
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
                  className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${letterBadgeStyle}`}
                >
                  {letter}
                </span>
                <span className="text-sm sm:text-[0.9375rem] font-semibold break-words">
                  {opt}
                </span>
              </div>

              {userAnswer && isCorrectOption && (
                <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" />
              )}
              {userAnswer && isSelected && !isCorrectOption && (
                <XCircle className="w-4 h-4 text-crimson-text shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Inline Explanation after answering (Screen reader live announcement) */}
      {userAnswer && (
        <div
          role="status"
          aria-live="polite"
          className={`border-l-2 pl-4 py-1 space-y-1.5 ${
            isCorrectSelected
              ? "border-emerald-accent"
              : "border-crimson-accent"
          }`}
        >
          <p
            className={`text-xs font-bold uppercase tracking-wider ${
              isCorrectSelected
                ? "text-emerald-text"
                : "text-crimson-text"
            }`}
          >
            {isCorrectSelected
              ? "Chính xác"
              : `Đáp án đúng: ${exercise.correctAnswer}`}
          </p>
          <p className="text-xs sm:text-sm text-main leading-relaxed">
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
            className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 rounded-lg bg-canvas-subtle border border-theme text-xs sm:text-sm font-semibold text-main disabled:opacity-45 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={loading}
            title="Tạo bộ 5 câu mới"
            className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 rounded-lg bg-surface border border-theme text-xs font-semibold text-sub hover:border-brand/40 hover:text-main inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
              className="min-h-[2.75rem] lg:min-h-[2.25rem] px-4 rounded-lg bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
                  className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 rounded-lg bg-canvas-subtle border border-theme text-xs sm:text-sm font-semibold text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  Câu tiếp
                </button>
              )}
              <button
                type="button"
                onClick={onSubmit}
                disabled={!allAnswered || loading}
                className="min-h-[2.75rem] lg:min-h-[2.25rem] px-4 rounded-lg bg-brand hover:bg-brand-hover disabled:bg-surface-hover disabled:text-muted-theme text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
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
