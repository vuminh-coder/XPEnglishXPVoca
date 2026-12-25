"use client";

import React from "react";
import { Lightbulb, Timer, Star, X } from "lucide-react";
import { PracticeWord } from "../types";

interface PracticeWritingArenaProps {
  currentWord: PracticeWord;
  writingInputRef: React.RefObject<HTMLInputElement | null>;
  wInput: string;
  setWInput: (val: string) => void;
  wIsAnswered: boolean;
  wIsCorrect: boolean;
  wShowHint: boolean;
  setWShowHint: (val: boolean) => void;
  questionTimeLeft?: number;
  isCurrentBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onCheckWriting: () => void;
}

export function PracticeWritingArena({
  currentWord,
  writingInputRef,
  wInput,
  setWInput,
  wIsAnswered,
  wIsCorrect,
  wShowHint,
  setWShowHint,
  questionTimeLeft,
  isCurrentBookmarked = false,
  onToggleBookmark,
  onCheckWriting,
}: PracticeWritingArenaProps) {
  const hasTimer = typeof questionTimeLeft === "number";
  const isUrgent = hasTimer && !wIsAnswered && (questionTimeLeft as number) <= 5;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !wIsAnswered && wInput.trim()) {
      e.preventDefault();
      onCheckWriting();
    }
  };

  // Word-boundary aware character mask (preserves spaces so multi-word phrases are clear)
  const hintMaskChars = currentWord.word
    .slice(1)
    .split("")
    .map((ch) => (ch === " " ? "   " : ch === "-" ? "-" : "-"))
    .join(" ");

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col justify-center min-h-0 select-none py-1 space-y-2.5">
      {/* Header Row: External Label (Rule 6), Timer, Hint Toggle & Bookmark */}
      <div className="flex items-center justify-between gap-2 flex-wrap px-0.5">
        <div className="flex items-center gap-2">
          <label
            htmlFor="writing-vocab-input"
            className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider select-none cursor-pointer"
          >
            Nhập từ tiếng Anh
          </label>

          {hasTimer && !wIsAnswered && (
            <div
              role="timer"
              aria-label={`Thời gian còn lại: ${questionTimeLeft} giây`}
              className={`inline-flex items-center gap-1 text-[0.6875rem] font-display tabular-nums transition-colors ${
                isUrgent
                  ? "font-extrabold text-rose-600 dark:text-rose-400"
                  : "font-bold text-slate-500 dark:text-slate-400"
              }`}
            >
              <Timer className="w-3 h-3 stroke-[2.3]" aria-hidden="true" />
              <span>{questionTimeLeft}s</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!wIsAnswered && (
            <button
              type="button"
              onClick={() => setWShowHint(!wShowHint)}
              className="h-8 px-3 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-xs font-semibold text-sub hover:text-main flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>{wShowHint ? "Ẩn gợi ý" : "Xem gợi ý ký tự"}</span>
            </button>
          )}

          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              title={isCurrentBookmarked ? "Đã lưu vào sổ tay" : "Lưu vào sổ tay"}
              aria-label="Lưu vào sổ tay"
              className={`h-8 px-3 rounded-full border flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isCurrentBookmarked
                  ? "bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400"
                  : "bg-surface-input border-theme hover:bg-surface hover:border-theme-strong text-sub hover:text-amber-500"
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 stroke-[2.2] ${
                  isCurrentBookmarked ? "fill-amber-400 stroke-amber-500" : ""
                }`}
              />
              <span className="hidden sm:inline">{isCurrentBookmarked ? "Đã lưu" : "Lưu từ"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Messenger-Pill Input Container (Rule 15 complete box border, pill silhouette matching Audio Studio) */}
      <div className="relative flex items-center">
        <input
          id="writing-vocab-input"
          ref={writingInputRef}
          type="text"
          value={wInput}
          onChange={(e) => setWInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={wIsAnswered}
          placeholder="VD: hello..."
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`w-full h-12 sm:h-14 pl-5 sm:pl-6 ${
            wInput && !wIsAnswered ? "pr-12" : "pr-5 sm:pr-6"
          } rounded-full border-2 text-lg sm:text-xl font-mono font-bold tracking-wider outline-none transition-colors placeholder:text-muted-theme/55 placeholder:font-sans placeholder:font-medium placeholder:text-sm sm:placeholder:text-base ${
            wIsAnswered
              ? wIsCorrect
                ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                : "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
              : "border-theme bg-surface-input text-main focus:bg-surface focus:border-brand focus:ring-4 focus:ring-[var(--color-primary-ring)]"
          }`}
        />
        {wInput && !wIsAnswered && (
          <button
            type="button"
            onClick={() => {
              setWInput("");
              writingInputRef.current?.focus();
            }}
            aria-label="Xóa chữ đã nhập"
            title="Xóa chữ"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Character Mask Hint (when toggled on) */}
      {wShowHint && !wIsAnswered && (
        <div className="flex items-center gap-2 px-1 text-xs sm:text-sm font-mono text-sub flex-wrap">
          <span className="font-bold text-amber-600 dark:text-amber-400 text-base tracking-widest">
            {currentWord.word[0]}
          </span>
          <span className="tracking-widest text-muted-theme font-bold whitespace-pre">
            {hintMaskChars}
          </span>
          <span className="text-xs text-muted-theme font-sans">
            ({currentWord.word.replace(/\s+/g, "").length} chữ cái)
          </span>
        </div>
      )}
    </div>
  );
}
