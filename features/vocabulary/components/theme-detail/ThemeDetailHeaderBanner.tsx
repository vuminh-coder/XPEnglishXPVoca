"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Layers, List, Zap, Sparkles, Link2, Puzzle } from "lucide-react";
import { getSemanticThemeIcon } from "../../utils/themeSemanticIcons";

export type VocabularyDetailViewMode = "flashcard" | "list" | "quiz" | "ai";

export interface ThemeDetailHeaderBannerProps {
  theme: {
    id: string;
    name: string;
    nameEn: string;
    description?: string;
  };
  totalVocabs: number;
  learnedCount: number;
  favoriteCount: number;
  progressPercent: number;
  viewMode?: VocabularyDetailViewMode;
  onSwitchViewMode?: (mode: VocabularyDetailViewMode) => void;
  rightSlot?: React.ReactNode;
}

const VIEW_MODES: Array<{
  id: VocabularyDetailViewMode;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}> = [
  {
    id: "flashcard",
    label: "Flashcard",
    renderIcon: (active) => (
      <Layers
        className={`w-3.5 h-3.5 ${
          active ? "text-brand-text" : "text-muted-theme"
        }`}
      />
    ),
  },
  {
    id: "list",
    label: "Danh sách",
    renderIcon: (active) => (
      <List
        className={`w-3.5 h-3.5 ${
          active ? "text-brand-text" : "text-muted-theme"
        }`}
      />
    ),
  },
  {
    id: "quiz",
    label: "Kiểm tra",
    renderIcon: (active) => (
      <Zap
        className={`w-3.5 h-3.5 ${
          active ? "text-brand-text" : "text-muted-theme"
        }`}
      />
    ),
  },
  {
    id: "ai",
    label: "AI Coach",
    renderIcon: (active) => (
      <Sparkles
        className={`w-3.5 h-3.5 ${
          active ? "text-brand-text" : "text-muted-theme"
        }`}
      />
    ),
  },
];

/**
 * Compact horizontal editorial header with inline mode tabs aligned beside the theme title.
 */
export function ThemeDetailHeaderBanner({
  theme,
  totalVocabs,
  learnedCount,
  favoriteCount,
  progressPercent,
  viewMode,
  onSwitchViewMode,
  rightSlot,
}: ThemeDetailHeaderBannerProps) {
  return (
    <header className="space-y-2 border-b border-theme">
      <div className="hidden lg:flex items-center justify-between gap-4">
        <Link
          href="/vocabulary"
          className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-sub hover:text-brand-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kho từ vựng</span>
        </Link>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-6">
        <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 lg:pb-3">
          <div
            data-testid="vocab-hero-icon"
            className="shrink-0 mt-0.5 flex items-center justify-center"
            aria-hidden="true"
          >
            {getSemanticThemeIcon(theme, "w-9 h-9")}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.75rem] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{totalVocabs} từ vựng</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-300">
                {learnedCount}/{totalVocabs} từ đã thuộc ({progressPercent}%)
              </span>
              {favoriteCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{favoriteCount} đã lưu</span>
                </>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-[1.625rem] font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-tight break-words">
              {theme.name}
            </h1>

            <p className="text-[0.8125rem] text-sub leading-snug line-clamp-2 lg:max-w-xl">
              {theme.nameEn}
              {theme.description ? ` — ${theme.description}` : ""}
            </p>
          </div>
        </div>

        {viewMode && onSwitchViewMode && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-2 lg:gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Chế độ học từ vựng"
              className="flex items-center justify-between sm:justify-start gap-0.5 sm:gap-1 min-w-0 -mb-px"
            >
              {VIEW_MODES.map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSwitchViewMode(tab.id)}
                    className={`relative px-2 sm:px-3 py-2.5 text-[0.8125rem] sm:text-[0.84375rem] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? "font-bold text-brand-text"
                        : "font-medium text-sub hover:text-main"
                    }`}
                  >
                    <span className="hidden sm:inline-flex shrink-0">
                      {tab.renderIcon(active)}
                    </span>
                    <span>{tab.label}</span>
                    {active && (
                      <motion.span
                        layoutId="vocabDetailViewModeTab"
                        transition={{ type: "spring", stiffness: 450, damping: 32, mass: 0.8 }}
                        className="absolute left-1.5 right-1.5 bottom-0 h-0.5 rounded-full bg-brand"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 pb-2 lg:pb-0 lg:-mb-px shrink-0">
              <span
                aria-hidden="true"
                className="hidden sm:inline-block h-3.5 w-px bg-theme shrink-0 mx-0.5 opacity-80"
              />
              <Link
                href={`/vocabulary?theme=${encodeURIComponent(theme.id)}&tab=word-link&from=hub`}
                className="h-7 sm:h-auto px-2.5 sm:px-2.5 sm:py-2.5 rounded-full sm:rounded-none bg-surface-input sm:bg-transparent border border-theme sm:border-0 text-xs sm:text-[0.84375rem] font-medium text-sub hover:text-brand-text inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Link2 className="w-3.5 h-3.5 text-muted-theme shrink-0" />
                <span>Nối từ</span>
              </Link>
              <Link
                href={`/vocabulary?theme=${encodeURIComponent(theme.id)}&tab=sentence&from=hub`}
                className="h-7 sm:h-auto px-2.5 sm:px-2.5 sm:py-2.5 rounded-full sm:rounded-none bg-surface-input sm:bg-transparent border border-theme sm:border-0 text-xs sm:text-[0.84375rem] font-medium text-sub hover:text-brand-text inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Puzzle className="w-3.5 h-3.5 text-muted-theme shrink-0" />
                <span>Ghép câu</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
