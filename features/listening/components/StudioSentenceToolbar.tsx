"use client";

import React from "react";
import { BookmarkPlus, Flag, Combine, Eye, EyeOff } from "lucide-react";

export interface StudioSentenceToolbarProps {
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onReport: () => void;
  fontSizeLevel: number;
  onAdjustFontSize: (delta: number) => void;
  autoNextSentence: boolean;
  onToggleAutoNext: (enabled: boolean) => void;
  hideTranslation: boolean;
  onToggleHideTranslation: (hidden: boolean) => void;
  showTranslationToggle?: boolean;
  canMergeNext?: boolean;
  isMergedWithNext?: boolean;
  onToggleMergeNext?: () => void;
  className?: string;
}

/**
 * StudioSentenceToolbar: Shared utility toolbar for current sentence actions
 * across Dictation and Shadowing studios. Provides bookmarker, error reporting,
 * font scaling, automatic sentence progression, translation toggle,
 * and optional multi-sentence merging.
 */
export const StudioSentenceToolbar: React.FC<StudioSentenceToolbarProps> = React.memo(
  function StudioSentenceToolbar({
    isBookmarked,
    onToggleBookmark,
    onReport,
    fontSizeLevel,
    onAdjustFontSize,
    autoNextSentence,
    onToggleAutoNext,
    hideTranslation,
    onToggleHideTranslation,
    showTranslationToggle = true,
    canMergeNext = false,
    isMergedWithNext = false,
    onToggleMergeNext,
    className = "",
  }) {
    return (
      <div
        className={`w-full pt-1 pb-2 border-b border-theme flex flex-wrap items-center justify-between gap-2 text-xs font-medium select-none ${className}`}
      >
        {/* Left Action Group: Bookmark, Report, Optional Merge (Flat Dashboard Toolbar Grammar) */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
          {/* Bookmark */}
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1.5 min-h-[2.75rem] sm:min-h-0 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none active:scale-95 ${
              isBookmarked
                ? "text-amber-text bg-amber-tint border border-amber-accent/30"
                : "text-sub hover:text-main hover:bg-surface-hover"
            }`}
            title={
              isBookmarked
                ? "Đã lưu câu này vào sổ tay (Nhấp để hủy)"
                : "Lưu câu này vào sổ tay luyện tập"
            }
          >
            <BookmarkPlus
              className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`}
            />
            <span>Lưu câu</span>
          </button>

          {/* Report */}
          <button
            type="button"
            onClick={onReport}
            className="inline-flex items-center gap-1.5 min-h-[2.75rem] sm:min-h-0 px-2.5 py-1.5 rounded-xl text-xs font-bold text-sub hover:text-crimson-text hover:bg-crimson-tint transition-colors cursor-pointer select-none active:scale-95"
            title="Báo cáo lỗi câu này"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Báo cáo</span>
          </button>

          {/* Optional: Merge with Next (for long sentence/conversational shadowing) */}
          {canMergeNext && onToggleMergeNext && (
            <button
              type="button"
              onClick={onToggleMergeNext}
              className={`inline-flex items-center gap-1.5 min-h-[2.75rem] sm:min-h-0 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none active:scale-95 ${
                isMergedWithNext
                  ? "text-brand-text bg-brand-tint border border-brand-subtle"
                  : "text-sub hover:text-main hover:bg-surface-hover"
              }`}
              title={
                isMergedWithNext
                  ? "Đang ghép 2 câu liên tiếp (Nhấn để tách lại câu đơn)"
                  : "Ghép câu kế tiếp để luyện đoạn hội thoại dài tự nhiên"
              }
            >
              <Combine className="w-3.5 h-3.5" />
              <span>
                {isMergedWithNext ? "Tách câu đơn" : "Ghép câu kế tiếp • +1"}
              </span>
            </button>
          )}
        </div>

        {/* Right Settings Group: Unboxed Font Size, Auto-Next, Hide Translation */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          {/* Font Scaling: -A / +A */}
          <div className="flex items-center gap-0.5 pr-2 border-r border-theme">
            <button
              type="button"
              onClick={() => onAdjustFontSize(-1)}
              disabled={fontSizeLevel <= 0}
              className="min-h-[2.75rem] min-w-[2.75rem] sm:min-h-[2rem] sm:min-w-[2rem] px-2 py-1 text-xs font-bold text-sub hover:text-brand-text hover:bg-surface-hover disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              title="Giảm cỡ chữ"
              aria-label="Giảm cỡ chữ"
            >
              -A
            </button>
            <button
              type="button"
              onClick={() => onAdjustFontSize(1)}
              disabled={fontSizeLevel >= 3}
              className="min-h-[2.75rem] min-w-[2.75rem] sm:min-h-[2rem] sm:min-w-[2rem] px-2 py-1 text-xs font-bold text-sub hover:text-brand-text hover:bg-surface-hover disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              title="Tăng cỡ chữ"
              aria-label="Tăng cỡ chữ"
            >
              +A
            </button>
          </div>

          {/* Auto Next Switch (Brand Toggle) */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-main">
            <input
              type="checkbox"
              role="switch"
              aria-checked={autoNextSentence}
              checked={autoNextSentence}
              onChange={(e) => onToggleAutoNext(e.target.checked)}
              className="sr-only peer"
            />
            <div
              className={`w-8 h-4 rounded-full transition-colors relative peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-primary-ring)] peer-focus-visible:ring-offset-1 ${
                autoNextSentence
                  ? "bg-brand"
                  : "bg-surface-hover border border-theme"
              }`}
            >
              <div
                className={`w-3 h-3 rounded-full transition-transform absolute top-0.5 left-0.5 bg-surface shadow-2xs ${
                  autoNextSentence ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </div>
            <span>Tự động tiếp</span>
          </label>

          {/* Hide/Show Translation Switch */}
          {showTranslationToggle && (
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-main">
              <input
                type="checkbox"
                role="switch"
                aria-checked={hideTranslation}
                checked={hideTranslation}
                onChange={(e) => onToggleHideTranslation(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className={`w-8 h-4 rounded-full transition-colors relative peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-primary-ring)] peer-focus-visible:ring-offset-1 ${
                  hideTranslation
                    ? "bg-brand"
                    : "bg-surface-hover border border-theme"
                }`}
              >
                <div
                  className={`w-3 h-3 rounded-full transition-transform absolute top-0.5 left-0.5 bg-surface shadow-2xs ${
                    hideTranslation ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </div>
              <span className="flex items-center gap-1">
                {hideTranslation ? (
                  <EyeOff className="w-3.5 h-3.5 text-muted-theme" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-sub" />
                )}
                <span>Ẩn dịch</span>
              </span>
            </label>
          )}
        </div>
      </div>
    );
  }
);
