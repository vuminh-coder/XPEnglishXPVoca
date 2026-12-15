"use client";

import React from "react";
import { Lightbulb, Timer, Star } from "lucide-react";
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
            className="text-xs font-bold text-sub uppercase tracking-wider select-none cursor-pointer"
          >
            Nhập từ tiếng Anh
          </label>

          {hasTimer && !wIsAnswered && (
            <div
              role="timer"
              aria-label={`Thời gian còn lại: ${questionTimeLeft} giây`}
              className={`inline-flex items-center gap-1 text-[0.6875rem] font-display tabular-nums transition-colors ${
                isUrgent
                  ? "font-extrabold text-crimson-text"
                  : "font-bold text-sub"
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
              className="min-h-[2.75rem] lg:min-h-0 px-2 lg:px-0 text-xs font-semibold text-sub hover:text-amber-text flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-accent" />
              <span>{wShowHint ? "Ẩn gợi ý" : "Xem gợi ý ký tự"}</span>
            </button>
          )}

          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              title={isCurrentBookmarked ? "Đã lưu vào sổ tay" : "Lưu vào sổ tay"}
              aria-label="Lưu vào sổ tay"
              className={`min-h-[2.75rem] lg:min-h-[1.75rem] px-2.5 lg:px-2 rounded-lg flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                isCurrentBookmarked
                  ? "bg-amber-tint text-amber-text"
                  : "text-muted-theme hover:text-amber-accent hover:bg-surface-hover"
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 stroke-[2.2] ${
                  isCurrentBookmarked ? "fill-amber-accent stroke-amber-accent" : ""
                }`}
              />
              <span className="hidden sm:inline">{isCurrentBookmarked ? "Đã lưu" : "Lưu từ"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Boxed Input Container (AGENTS.md Rule 15 - complete box border, flat without shadow) */}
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
        className={`w-full px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl border-2 text-xl sm:text-2xl font-mono font-bold tracking-wider outline-none transition-colors placeholder:text-muted-theme/50 placeholder:font-sans placeholder:font-medium placeholder:text-sm sm:placeholder:text-base ${
          wIsAnswered
            ? wIsCorrect
              ? "border-emerald-accent bg-emerald-tint text-emerald-text"
              : "border-crimson-accent bg-crimson-tint text-crimson-text"
            : "border-theme-strong bg-surface-input text-main focus:border-brand focus:ring-4 focus:ring-[var(--color-primary-ring)]"
        }`}
      />

      {/* Character Mask Hint (when toggled on) */}
      {wShowHint && !wIsAnswered && (
        <div className="flex items-center gap-2 px-1 text-xs sm:text-sm font-mono text-sub flex-wrap">
          <span className="font-bold text-amber-text text-base tracking-widest">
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
