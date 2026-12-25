"use client";

import React from "react";
import { Volume2, Star } from "lucide-react";
import { PracticeWord, FlashcardRating } from "../types";
import { formatPartOfSpeechVi } from "../utils/cleanText";

interface PracticeFlashcardArenaProps {
  currentWord: PracticeWord;
  fIsFlipped: boolean;
  questionTimeLeft?: number;
  isCurrentBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onPlayAudio: (word: string) => void;
  onFlipCard: () => void;
  onRateFlashcard?: (rating: FlashcardRating) => void;
  onSkip?: () => void;
}

export function PracticeFlashcardArena({
  currentWord,
  fIsFlipped,
  isCurrentBookmarked = false,
  onToggleBookmark,
  onPlayAudio,
  onFlipCard,
}: PracticeFlashcardArenaProps) {
  // Keyboard hotkeys (Space, 1-2-3, B) and bottom rating/flip actions live in usePracticeKeyboard & PracticeBottomBar.

  return (
    <div className="flex-1 flex flex-col justify-center min-h-0 select-none py-1 sm:py-2 w-full max-w-xl mx-auto">
      {/* HERO 3D FLIPPABLE FLASHCARD */}
      <div
        onClick={onFlipCard}
        className="w-full flex items-center justify-center min-h-0 [perspective:1000px] cursor-pointer group"
      >
        <div
          className={`w-full h-[18.125rem] sm:h-[19.375rem] rounded-3xl border transition-all duration-500 [transform-style:preserve-3d] relative shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.3)] ${
            fIsFlipped
              ? "[transform:rotateY(180deg)] bg-surface border-brand/50"
              : "bg-surface border-theme hover:border-brand/50"
          }`}
        >
          {/* FRONT SIDE (Word + IPA + Audio + Metadata) */}
          <div className="absolute inset-0 w-full h-full p-5 sm:p-7 flex flex-col justify-between [backface-visibility:hidden] rounded-3xl">
            {/* Top Ribbon */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {currentWord.level && (
                  <span className="font-mono font-bold text-xs text-brand-text shrink-0">
                    {currentWord.level}
                  </span>
                )}
                {currentWord.topic && (
                  <span className="text-xs font-semibold text-sub truncate">
                    {currentWord.topic}
                  </span>
                )}
                {currentWord.type && (
                  <span className="text-xs font-semibold text-sub">
                    • {formatPartOfSpeechVi(currentWord.type)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayAudio(currentWord.word);
                  }}
                  title="Phát âm từ vựng (Phím A)"
                  aria-label="Phát âm từ vựng"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-muted-theme hover:text-brand-text hover:bg-brand-tint transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 stroke-[2.2]" />
                </button>

                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark();
                    }}
                    title={isCurrentBookmarked ? "Đã lưu vào sổ tay" : "Lưu vào sổ tay (Phím B)"}
                    aria-label="Lưu vào sổ tay"
                    className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-muted-theme/50 hover:text-amber-500 hover:bg-surface-hover"
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 stroke-[2.2] ${
                        isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Word Centerpiece */}
            <div className="flex flex-col items-center justify-center space-y-2 py-1 text-center w-full min-w-0">
              <h2 className="text-3xl min-[375px]:text-4xl sm:text-5xl font-black font-display text-main tracking-tight break-words max-w-full">
                {currentWord.word}
              </h2>

              {currentWord.ipa && (
                <p className="text-sm sm:text-base font-mono font-bold text-sub">
                  {currentWord.ipa}
                </p>
              )}
            </div>

            {/* Subtle bottom hint */}
            <div className="flex items-center justify-center text-xs sm:text-[0.6875rem] font-semibold text-muted-theme">
              <span>Chạm thẻ để lật</span>
            </div>
          </div>

          {/* BACK SIDE (Meaning + Context Example) */}
          <div className="absolute inset-0 w-full h-full p-5 sm:p-7 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] bg-surface rounded-3xl overflow-y-auto">
            {/* Top Ribbon on Back */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-theme">
                Giải nghĩa tiếng Việt
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayAudio(currentWord.word);
                  }}
                  title="Nghe lại phát âm (Phím A)"
                  aria-label="Phát âm từ vựng"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-muted-theme hover:text-brand-text hover:bg-brand-tint transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 stroke-[2.2]" />
                </button>

                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark();
                    }}
                    title={isCurrentBookmarked ? "Đã lưu vào sổ tay" : "Lưu vào sổ tay (Phím B)"}
                    aria-label="Lưu vào sổ tay"
                    className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-muted-theme/50 hover:text-amber-500 hover:bg-surface-hover"
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 stroke-[2.2] ${
                        isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Meaning & Word Reminder Centerpiece */}
            <div className="flex flex-col items-center justify-center space-y-1.5 py-1 text-center w-full min-w-0">
              <h3 className="text-2xl min-[375px]:text-3xl sm:text-4xl font-black font-display text-brand-text leading-snug tracking-tight break-words max-w-full">
                {currentWord.meaning}
              </h3>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-bold text-sub font-mono">
                <span>{currentWord.word}</span>
                {currentWord.ipa && (
                  <>
                    <span>•</span>
                    <span>{currentWord.ipa}</span>
                  </>
                )}
              </div>

              {/* Context example if present */}
              {currentWord.example && (
                <div className="w-full max-w-md mt-2 p-2.5 sm:p-3 rounded-2xl bg-canvas-subtle border border-theme text-left flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayAudio(currentWord.example);
                    }}
                    className="w-9 h-9 sm:w-6 sm:h-6 rounded-md bg-brand-tint text-brand-text flex items-center justify-center shrink-0 mt-0.5 hover:bg-brand hover:text-white transition-colors cursor-pointer"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-main leading-snug">
                      "{currentWord.example}"
                    </p>
                    {currentWord.exampleVi && (
                      <p className="text-[0.6875rem] sm:text-xs text-sub mt-0.5 leading-snug">
                        {currentWord.exampleVi}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom spacer to maintain symmetric vertical centering */}
            <div className="h-4" />
          </div>
        </div>
      </div>

      {/* Subtle shortcut caption beneath card (primary CTA anchored in full-width bottom bar) */}
      <p className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 pt-3">
        {fIsFlipped
          ? "Chọn mức độ ghi nhớ bên dưới hoặc nhấn phím 1–3"
          : "Chạm thẻ hoặc nhấn Space để lật xem nghĩa"}
      </p>
    </div>
  );
}
