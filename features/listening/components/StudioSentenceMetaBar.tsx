"use client";

import React from "react";

export interface StudioSentenceMetaBarProps {
  currentSentenceIndex: number;
  totalSentencesCount: number;
  wordCount: number;
  scoreText?: string | null;
  scoreValue?: number | null;
  repeatKey?: "Ctrl" | "Space" | string;
  recordKey?: string;
  recordLabel?: string;
  showNextHint?: boolean;
  className?: string;
  rightExtra?: React.ReactNode;
}

/**
 * StudioSentenceMetaBar: Shared sentence status meta bar across Dictation and Shadowing.
 * Displays sentence progress counter, word count, optional accuracy score,
 * and keyboard shortcuts for rapid desktop learning.
 */
export const StudioSentenceMetaBar: React.FC<StudioSentenceMetaBarProps> = React.memo(
  function StudioSentenceMetaBar({
    currentSentenceIndex,
    totalSentencesCount,
    wordCount,
    scoreText,
    scoreValue,
    repeatKey = "Ctrl",
    recordKey,
    recordLabel = "thu/dừng",
    showNextHint = true,
    className = "",
    rightExtra,
  }) {
    return (
      <div
        className={`flex items-center justify-between gap-2 flex-wrap text-xs font-medium text-sub select-none ${className}`}
      >
        {/* Left: Unboxed Sentence Counter, Word Count & Accuracy Score */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-sans font-bold text-brand-text tabular-nums">
            Câu {currentSentenceIndex + 1}/{totalSentencesCount}
          </span>
          <span className="text-muted-theme">·</span>
          <span className="text-main font-semibold font-sans tabular-nums">
            {wordCount} từ vựng
          </span>

          {typeof scoreValue === "number" ? (
            <>
              <span className="text-muted-theme/50">·</span>
              {scoreValue >= 80 ? (
                <span className="font-sans font-bold tabular-nums text-emerald-text">
                  ✓ {scoreValue}/100
                </span>
              ) : (
                <span className="font-sans font-semibold tabular-nums text-sub">
                  {scoreValue}/100
                </span>
              )}
            </>
          ) : (
            scoreText && (
              <>
                <span className="text-muted-theme/50">·</span>
                {scoreText.startsWith("Đã đạt") ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-sans bg-emerald-tint text-emerald-text border border-emerald-accent/30">
                    <span>{scoreText}</span>
                  </span>
                ) : scoreText.startsWith("Chưa đạt") ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-sans bg-crimson-tint text-crimson-text border border-crimson-accent/30">
                    <span>{scoreText}</span>
                  </span>
                ) : (
                  <span className="text-main font-bold font-sans">
                    {scoreText}
                  </span>
                )}
              </>
            )
          )}
        </div>

        {/* Right: Clean Inline Keyboard Shortcut Hints & Extra Actions */}
        <div className="flex items-center gap-2.5 text-xs font-sans">
          {recordKey && (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 text-sub">
                <kbd className="font-sans font-bold text-main">
                  {recordKey}
                </kbd>
                <span>{recordLabel}</span>
              </span>
              {(showNextHint || repeatKey) && (
                <span className="hidden sm:inline text-muted-theme/50">·</span>
              )}
            </>
          )}

          {showNextHint && (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 text-sub">
                <kbd className="font-sans font-bold text-main">
                  Enter
                </kbd>
                <span>câu tiếp</span>
              </span>
              {repeatKey && (
                <span className="hidden sm:inline text-muted-theme/50">·</span>
              )}
            </>
          )}

          {repeatKey && (
            <span className="hidden sm:inline-flex items-center gap-1 text-sub">
              <kbd className="font-sans font-bold text-main">
                {repeatKey}
              </kbd>
              <span>{repeatKey === "Space" ? "phát/dừng" : "nghe lại"}</span>
            </span>
          )}

          {rightExtra}
        </div>
      </div>
    );
  }
);
