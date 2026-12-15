"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, AlertCircle, RotateCcw, Square, Timer } from "lucide-react";
import { PracticeWord } from "../types";

interface PracticeSpeakingArenaProps {
  currentWord: PracticeWord;
  isListening: boolean;
  transcript: string;
  accuracy: number;
  isCorrect: boolean;
  isAnswered: boolean;
  speechError: string | null;
  questionTimeLeft?: number;
  isCurrentBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onPlayAudio?: (word: string) => void;
  onStartSpeaking: () => void;
  onStopSpeaking?: () => void;
}

export function PracticeSpeakingArena({
  isListening,
  transcript,
  accuracy,
  isCorrect,
  isAnswered,
  speechError,
  questionTimeLeft,
  onStartSpeaking,
  onStopSpeaking,
}: PracticeSpeakingArenaProps) {
  const reduceMotion = useReducedMotion();

  const isPassed = isAnswered && isCorrect;
  const isFailed = isAnswered && !isCorrect;
  const hasTimer = typeof questionTimeLeft === "number";
  const isUrgent = hasTimer && !isAnswered && (questionTimeLeft as number) <= 5;

  const micLabel = isListening ? "Đang nghe" : isFailed ? "Thử lại" : isPassed ? "Hoàn thành" : "Nói ngay";

  const instruction = isListening
    ? "Hãy phát âm to và rõ ràng..."
    : isPassed
    ? "Kết quả nhận diện giọng nói:"
    : isFailed
    ? transcript
      ? "Hệ thống nghe thấy:"
      : "Chưa nghe thấy giọng nói của bạn."
    : "Nhấn nút Mic hoặc phím Space để bắt đầu nói";

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-2 sm:gap-3 min-h-0 select-none py-1 text-center">
      {/* Status row: countdown + stop action while recording - auto-hidden once answered */}
      {!isAnswered && (hasTimer || (isListening && onStopSpeaking)) && (
        <div className="flex items-center justify-center gap-2 min-h-[2.125rem] flex-wrap">
          {hasTimer && (
            <div
              role="timer"
              aria-label={`Thời gian còn lại: ${questionTimeLeft} giây`}
              className={`flex items-center gap-1.5 text-xs sm:text-sm font-display tabular-nums transition-colors ${
                isUrgent
                  ? "font-extrabold text-crimson-text"
                  : "font-bold text-sub"
              }`}
            >
              <Timer className="w-3.5 h-3.5 stroke-[2.3]" aria-hidden="true" />
              <span>{questionTimeLeft}s</span>
              {isListening && (
                <span className="text-[0.6875rem] font-bold text-muted-theme">· tạm dừng</span>
              )}
            </div>
          )}

          {/* Secondary action while recording (kept out of the primary button to avoid Space/click races) */}
          {isListening && onStopSpeaking && (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="min-h-[2.75rem] lg:min-h-[2rem] px-3 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-main hover:bg-surface-hover cursor-pointer active:scale-95 transition-all"
            >
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>Dừng ghi âm</span>
            </button>
          )}
        </div>
      )}

      {/* Microphone stage: fixed box so the pulse rings never overlap neighbouring elements */}
      <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 shrink-0">
        {isListening && !reduceMotion && (
          <>
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-brand/20"
              initial={{ scale: 0.65, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute inset-2 sm:inset-3 rounded-full bg-brand/15"
              initial={{ scale: 0.7, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
            />
          </>
        )}

        <button
          type="button"
          onClick={onStartSpeaking}
          disabled={isListening || isPassed}
          className={`relative z-10 w-20 h-20 sm:w-22 sm:h-22 rounded-full flex flex-col items-center justify-center gap-0.5 sm:gap-1 transition-all active:scale-95 disabled:cursor-default ${
            isListening
              ? "bg-[var(--color-primary-lip)] text-[var(--color-primary-contrast)] ring-4 ring-[var(--color-primary-ring)]"
              : isPassed
              ? "bg-emerald-accent text-[var(--color-primary-contrast)] ring-4 ring-[var(--color-success)]/30"
              : "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] shadow-md cursor-pointer"
          }`}
          title={isListening ? "Đang lắng nghe bạn..." : isFailed ? "Nhấn để nói lại" : "Nhấn để phát âm"}
          aria-label={micLabel}
        >
          {isFailed ? (
            <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4]" aria-hidden="true" />
          ) : (
            <Mic className="w-7 h-7 sm:w-8 sm:h-8" aria-hidden="true" />
          )}
          <span className="text-[0.6875rem] sm:text-xs font-black uppercase tracking-wider font-display">{micLabel}</span>
        </button>
      </div>

      {/* Transcript & feedback: unboxed helper caption before speaking; structured result card only when transcript/error/fail exists */}
      {transcript || isFailed || speechError ? (
        <div
          role="status"
          aria-live="polite"
          className="w-full max-w-md px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-surface border border-theme space-y-1 shadow-2xs"
        >
          <p className="text-xs sm:text-sm font-bold text-sub">{instruction}</p>

          {transcript ? (
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-extrabold font-display text-main">
                &ldquo;{transcript}&rdquo;
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs font-bold text-sub">Độ giống:</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-display tabular-nums font-black ${
                    accuracy >= 80
                      ? "bg-emerald-tint text-emerald-text"
                      : accuracy >= 50
                      ? "bg-amber-tint text-amber-text"
                      : "bg-crimson-tint text-crimson-text"
                  }`}
                >
                  {accuracy}%
                </span>
              </div>
            </div>
          ) : (
            isFailed && (
              <p className="text-xs font-semibold text-sub">
                Chưa thu được âm thanh. Nhấn nút Mic để thử lại.
              </p>
            )
          )}

          {speechError && (
            <div
              role="alert"
              className="p-1.5 rounded-xl bg-crimson-tint border border-crimson-accent/40 text-crimson-text text-xs flex items-center justify-center gap-1.5 font-medium"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{speechError}</span>
            </div>
          )}
        </div>
      ) : (
        <div role="status" aria-live="polite" className="text-center space-y-0.5 px-2">
          <p className="text-xs sm:text-sm font-semibold text-sub">
            {instruction}
          </p>
          {!isListening && (
            <p className="text-xs text-muted-theme">
              Hệ thống nhận diện giọng nói và chấm điểm so khớp với từ mục tiêu
            </p>
          )}
        </div>
      )}
    </div>
  );
}
