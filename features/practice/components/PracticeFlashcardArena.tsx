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
          className={`w-full h-[270px] sm:h-[310px] rounded-3xl border-2 border-b-[5px] transition-all duration-500 [transform-style:preserve-3d] relative shadow-[0_12px_32px_rgba(0,0,0,0.05)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.35)] ${
            fIsFlipped
              ? "[transform:rotateY(180deg)] bg-white dark:bg-slate-900 border-[#0059bb]/40 dark:border-blue-700/50"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400/60 dark:hover:border-blue-600/60"
          }`}
        >
          {/* FRONT SIDE (Word + IPA + Audio + Metadata) */}
          <div className="absolute inset-0 w-full h-full p-5 sm:p-7 flex flex-col justify-between [backface-visibility:hidden] rounded-3xl">
            {/* Top Ribbon */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {currentWord.level && (
                  <span className="font-mono font-bold text-xs text-[#0059bb] dark:text-sky-400 shrink-0">
                    {currentWord.level}
                  </span>
                )}
                {currentWord.topic && (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {currentWord.topic}
                  </span>
                )}
                {currentWord.type && (
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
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
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0059bb] hover:bg-blue-50 dark:hover:bg-slate-800 dark:hover:text-sky-300 transition-all cursor-pointer"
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
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-slate-300 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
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
            <div className="flex flex-col items-center justify-center space-y-2 py-1 text-center">
              <h2 className="text-4xl sm:text-5xl font-black font-display text-slate-900 dark:text-white tracking-tight">
                {currentWord.word}
              </h2>

              {currentWord.ipa && (
                <p className="text-sm sm:text-base font-mono font-bold text-slate-600 dark:text-slate-300">
                  {currentWord.ipa}
                </p>
              )}
            </div>

            {/* Subtle bottom hint */}
            <div className="flex items-center justify-center text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              <span>Chạm thẻ để lật</span>
            </div>
          </div>

          {/* BACK SIDE (Meaning + Context Example) */}
          <div className="absolute inset-0 w-full h-full p-5 sm:p-7 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white dark:bg-slate-900 rounded-3xl">
            {/* Top Ribbon on Back */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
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
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0059bb] hover:bg-blue-50 dark:hover:bg-slate-800 dark:hover:text-sky-300 transition-all cursor-pointer"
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
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isCurrentBookmarked
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs"
                        : "text-slate-300 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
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
            <div className="flex flex-col items-center justify-center space-y-1.5 py-1 text-center">
              <h3 className="text-3xl sm:text-4xl font-black font-display text-[#0059bb] dark:text-sky-300 leading-snug tracking-tight">
                {currentWord.meaning}
              </h3>

              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 font-mono">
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
                <div className="w-full max-w-md mt-2 p-2.5 sm:p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-left flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayAudio(currentWord.example);
                    }}
                    className="w-6 h-6 rounded-md bg-blue-50 text-[#0059bb] dark:bg-blue-950/80 dark:text-sky-300 flex items-center justify-center shrink-0 mt-0.5 hover:bg-[#0059bb] hover:text-white transition-colors cursor-pointer"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                      "{currentWord.example}"
                    </p>
                    {currentWord.exampleVi && (
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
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
