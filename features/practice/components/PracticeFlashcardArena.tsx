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
    <div className="flex-1 flex flex-col justify-center min-h-0 select-none py-0.5 sm:py-1.5 w-full max-w-2xl mx-auto">
      {/* HERO 3D FLIPPABLE FLASHCARD (Instant zero-latency typography-first card) */}
      <div
        onClick={onFlipCard}
        className="w-full flex items-center justify-center min-h-0 [perspective:1200px] cursor-pointer group"
      >
        <div
          className={`w-full h-[16.5rem] sm:h-[18rem] lg:h-[19rem] rounded-2xl sm:rounded-3xl border transition-all duration-500 [transform-style:preserve-3d] relative shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.3)] ${
            fIsFlipped
              ? "[transform:rotateY(180deg)] bg-surface border-brand/50"
              : "bg-surface border-theme hover:border-brand/50"
          }`}
        >
          {/* FRONT SIDE (Metadata Ribbon + Focused Word & IPA) */}
          <div className="absolute inset-0 w-full h-full p-4 sm:p-6 md:p-7 flex flex-col justify-between [backface-visibility:hidden] rounded-2xl sm:rounded-3xl">
            {/* Top Ribbon */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {currentWord.level && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-tint text-brand-text font-sans font-extrabold text-xs sm:text-[0.8125rem] shrink-0">
                    {currentWord.level}
                  </span>
                )}
                {currentWord.topic && (
                  <span className="text-xs sm:text-sm font-semibold text-sub truncate">
                    {currentWord.topic}
                  </span>
                )}
                {currentWord.type && (
                  <span className="text-xs sm:text-sm font-semibold text-muted-theme shrink-0">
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
                  className="w-9 h-9 rounded-full flex items-center justify-center text-muted-theme hover:text-brand-text hover:bg-brand-tint transition-all cursor-pointer"
                >
                  <Volume2 className="w-[1.125rem] h-[1.125rem] stroke-[2.2]" />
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
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-muted-theme/50 hover:text-amber-500 hover:bg-surface-hover"
                    }`}
                  >
                    <Star
                      className={`w-[1.125rem] h-[1.125rem] stroke-[2.2] ${
                        isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Word & IPA Centerpiece */}
            <div className="my-auto flex flex-col items-center text-center gap-1.5 sm:gap-2 px-2 min-w-0">
              <h2 className="text-3xl min-[375px]:text-4xl sm:text-[2.75rem] lg:text-[3.125rem] font-extrabold font-sans text-main tracking-tight leading-[1.1] break-words max-w-full">
                {currentWord.word}
              </h2>

              {currentWord.ipa && (
                <p className="text-sm sm:text-base lg:text-lg font-sans font-semibold text-sub">
                  {currentWord.ipa}
                </p>
              )}
            </div>

            {/* Subtle bottom hint */}
            <div className="flex items-center justify-center text-xs sm:text-sm font-semibold text-muted-theme">
              <span>Chạm thẻ để lật</span>
            </div>
          </div>

          {/* BACK SIDE (Meaning + Word Reminder + Context Example) */}
          <div className="absolute inset-0 w-full h-full p-4 sm:p-6 md:p-7 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] bg-surface rounded-2xl sm:rounded-3xl overflow-y-auto">
            {/* Top Ribbon on Back */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <span className="text-xs sm:text-sm font-semibold text-muted-theme">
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
                  aria-label="Nghe lại phát âm"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-muted-theme hover:text-brand-text hover:bg-brand-tint transition-all cursor-pointer"
                >
                  <Volume2 className="w-[1.125rem] h-[1.125rem] stroke-[2.2]" />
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
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-muted-theme/50 hover:text-amber-500 hover:bg-surface-hover"
                    }`}
                  >
                    <Star
                      className={`w-[1.125rem] h-[1.125rem] stroke-[2.2] ${
                        isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Meaning & Example Body */}
            <div className="my-auto flex flex-col items-center justify-center gap-2 sm:gap-3 py-1 text-center w-full min-w-0">
              <div className="space-y-0.5 sm:space-y-1 max-w-full">
                <h3 className="text-2xl min-[375px]:text-3xl sm:text-[2.125rem] lg:text-[2.375rem] font-extrabold font-sans text-brand-text leading-tight tracking-tight break-words max-w-full">
                  {currentWord.meaning}
                </h3>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm lg:text-base font-semibold text-sub font-sans">
                  <span>{currentWord.word}</span>
                  {currentWord.ipa && (
                    <>
                      <span>•</span>
                      <span>{currentWord.ipa}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Context example pod */}
              {currentWord.example && (
                <div className="w-full max-w-lg p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-surface-input border border-theme/50 text-left flex items-start gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayAudio(currentWord.example);
                    }}
                    className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center shrink-0 mt-0.5 hover:bg-brand hover:text-[var(--color-primary-contrast)] transition-colors cursor-pointer"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm lg:text-[0.9375rem] font-semibold text-main leading-snug">
                      &ldquo;{currentWord.example}&rdquo;
                    </p>
                    {currentWord.exampleVi && (
                      <p className="text-[0.75rem] sm:text-[0.8125rem] lg:text-sm text-sub mt-0.5 leading-snug">
                        {currentWord.exampleVi}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Subtle bottom hint on Desktop/Tablet */}
            <div className="hidden sm:flex items-center justify-center text-xs sm:text-sm font-semibold text-muted-theme shrink-0">
              <span>Chạm thẻ để lật lại</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle shortcut caption beneath card (primary CTA anchored in full-width bottom bar) */}
      <p className="hidden sm:block text-center text-xs sm:text-[0.8125rem] font-medium text-muted-theme pt-2.5">
        {fIsFlipped
          ? "Chọn mức độ ghi nhớ bên dưới hoặc nhấn phím 1–3"
          : "Chạm thẻ hoặc nhấn Space để lật xem nghĩa"}
      </p>
    </div>
  );
}
