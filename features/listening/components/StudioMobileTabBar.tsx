"use client";

import React from "react";
import { Headphones, Mic, ListOrdered } from "lucide-react";

export interface StudioMobileTabBarProps {
  branch: "dictation" | "shadowing";
  activeTab: "practice" | "transcript";
  onTabChange: (tab: "practice" | "transcript") => void;
  currentSentenceIndex?: number;
  totalSentencesCount?: number;
  className?: string;
}

/**
 * StudioMobileTabBar: Shared mobile/tablet (<lg) switcher tab between
 * single-sentence practice (Dictation or Shadowing) and the full transcript list.
 * Styled to match Dashboard underline tabs.
 */
export const StudioMobileTabBar: React.FC<StudioMobileTabBarProps> = React.memo(
  function StudioMobileTabBar({
    branch,
    activeTab,
    onTabChange,
    className = "",
  }) {
    const isDictation = branch === "dictation";

    return (
      <div
        role="tablist"
        aria-label="Chuyển đổi khu vực luyện tập và phụ đề"
        className={`flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 select-none sticky top-0 z-20 backdrop-blur-md ${className}`}
      >
        {/* TAB 1: PRACTICE */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "practice"}
          onClick={() => onTabChange("practice")}
          className={`flex-1 py-2.5 px-1 text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer select-none transition-colors border-b-2 -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
            activeTab === "practice"
              ? "border-brand text-brand-text font-extrabold"
              : "border-transparent text-sub hover:text-main font-semibold"
          }`}
        >
          {isDictation ? (
            <Headphones className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Mic className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="truncate font-sans">
            {isDictation ? "Luyện nghe" : "Luyện nói"}
          </span>
        </button>

        {/* TAB 2: TRANSCRIPT */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "transcript"}
          onClick={() => onTabChange("transcript")}
          className={`flex-1 py-2.5 px-1 text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer select-none transition-colors border-b-2 -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
            activeTab === "transcript"
              ? "border-brand text-brand-text font-extrabold"
              : "border-transparent text-sub hover:text-main font-semibold"
          }`}
        >
          <ListOrdered className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate font-sans">Danh sách phụ đề</span>
        </button>
      </div>
    );
  }
);
