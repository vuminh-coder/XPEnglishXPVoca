"use client";

import React from "react";
import type { TranscriptSentence } from "../utils/listeningParser";
import {
  extractDistinctDialogueSpeakers,
  normalizeDialogueSpeakerName,
} from "../utils/dialogueSpeakers";

export interface StudioSentenceMetaBarProps {
  currentSentenceIndex: number;
  totalSentencesCount: number;
  wordCount: number;
  speakerName?: string | null;
  transcript?: Array<Pick<TranscriptSentence, "speaker">> | null;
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
    speakerName,
    transcript,
    scoreText,
    scoreValue,
    repeatKey = "Ctrl",
    recordKey,
    recordLabel = "thu/dừng",
    showNextHint = true,
    className = "",
    rightExtra,
  }) {
    const dialogueSpeakers = React.useMemo(
      () => extractDistinctDialogueSpeakers(transcript),
      [transcript]
    );
    const activeSpeaker =
      dialogueSpeakers.length >= 2 ? normalizeDialogueSpeakerName(speakerName) : null;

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
          {activeSpeaker && (
            <>
              <span className="text-muted-theme">·</span>
              <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text font-bold font-sans">
                {activeSpeaker}
              </span>
            </>
          )}

          {typeof scoreValue === "number" ? (
            <>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              {scoreValue >= 80 ? (
                <span className="font-sans font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  ✓ {scoreValue}/100
                </span>
              ) : (
                <span className="font-sans font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  {scoreValue}/100
                </span>
              )}
            </>
          ) : (
            scoreText && (
              <>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                {scoreText.startsWith("Đã đạt") ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-sans bg-emerald-500/12 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                    <span>{scoreText}</span>
                  </span>
                ) : scoreText.startsWith("Chưa đạt") ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-sans bg-rose-500/12 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                    <span>{scoreText}</span>
                  </span>
                ) : (
                  <span className="text-slate-700 dark:text-slate-200 font-bold font-sans">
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
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <kbd className="font-sans font-bold text-slate-700 dark:text-slate-200">
                  {recordKey}
                </kbd>
                <span>{recordLabel}</span>
              </span>
              {(showNextHint || repeatKey) && (
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              )}
            </>
          )}

          {showNextHint && (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <kbd className="font-sans font-bold text-slate-700 dark:text-slate-200">
                  Enter
                </kbd>
                <span>câu tiếp</span>
              </span>
              {repeatKey && (
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
              )}
            </>
          )}

          {repeatKey && (
            <span className="hidden sm:inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <kbd className="font-sans font-bold text-slate-700 dark:text-slate-200">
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
