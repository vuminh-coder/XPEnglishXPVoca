"use client";

import React, { type CSSProperties } from "react";
import { Search, Star } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import { EDITORIAL_GRID_5_CLASS } from "@/features/listening/components/EditorialMediaCatalog";

const STATUS_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "learning", label: "Đang học" },
  { id: "done", label: "Đã xong" },
  { id: "favorite", label: "Yêu thích", isFav: true },
] as const;

const CATEGORY_LABELS = [
  "Tất cả",
  "Giao tiếp",
  "TED Talks",
  "Kinh doanh",
  "Phim ảnh",
  "Tin tức",
  "IELTS / TOEIC",
  "Tổng hợp",
] as const;

export function MyVideoCardShimmer({
  delayMs = 0,
  className = "",
}: {
  delayMs?: number;
  className?: string;
}) {
  const rowStyle = {
    "--d": `${delayMs}ms`,
  } as CSSProperties;

  return (
    <div
      data-testid="myvideo-card-skeleton"
      style={rowStyle}
      className={`skeleton-row flex flex-col min-w-0 select-none ${className}`}
    >
      <ShimmerBox className="aspect-[16/10] w-full rounded-xl shrink-0" />
      <div className="pt-2.5 space-y-1 w-full min-w-0">
        <div className="flex items-center h-4">
          <ShimmerBox className="h-3 w-28 rounded-full" />
        </div>
        <div className="relative text-xs sm:text-[0.84375rem] leading-snug min-h-[2.75em]">
          <span className="invisible block" aria-hidden="true">
            {"\u00A0"}
            <br />
            {"\u00A0"}
          </span>
          <div className="absolute inset-0 flex flex-col justify-around py-0.5">
            <ShimmerBox className="h-3.5 w-full rounded-md" />
            <ShimmerBox className="h-3.5 w-4/5 rounded-md opacity-75" />
          </div>
        </div>
      </div>
      <div className="pt-1 flex items-center justify-between gap-2">
        <ShimmerText className="h-3 w-24 rounded" />
        <div className="flex items-center gap-1 shrink-0">
          <ShimmerCircle className="w-8 h-8 sm:w-7 sm:h-7" />
          <ShimmerCircle className="w-8 h-8 sm:w-7 sm:h-7" />
        </div>
      </div>
    </div>
  );
}

/**
 * Framed bottom 5-column video library grid skeleton for `/myvideo`.
 * Keeps section title `"Thư viện bài học"`, status underline tabs, search box outline,
 * and category filter pills visible immediately while shimmering ONLY the video tiles.
 */
export function MyVideoLibrarySkeleton({
  count = 5,
  from = 2,
  cardsOnly = false,
}: {
  count?: number;
  from?: number;
  cardsOnly?: boolean;
}) {
  const tiles = (
    <div
      role="status"
      aria-busy="true"
      className={EDITORIAL_GRID_5_CLASS}
    >
      <span className="sr-only">Đang tải danh sách video thư viện</span>
      {Array.from({ length: count }, (_, idx) => (
        <MyVideoCardShimmer
          key={idx}
          delayMs={Math.min(from + idx, 12) * 60}
        />
      ))}
    </div>
  );

  if (cardsOnly) {
    return tiles;
  }

  return (
    <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-display shrink-0">
              Thư viện bài học
            </h2>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {STATUS_TABS.map((tab, idx) => (
                <span
                  key={tab.id}
                  className={`min-h-[2.5rem] sm:min-h-0 px-2.5 py-2 text-xs sm:text-[0.8125rem] whitespace-nowrap flex items-center gap-1 border-b-2 -mb-px ${
                    idx === 0
                      ? "border-brand text-brand-text font-bold"
                      : "border-transparent text-sub font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  {"isFav" in tab && tab.isFav && (
                    <Star className="w-3 h-3 text-muted-theme" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-72 shrink-0 pb-2 lg:pb-1">
            <div
              aria-busy="true"
              className="w-full h-10 pl-9.5 pr-4 rounded-full bg-surface-input border border-theme relative flex items-center"
            >
              <Search
                className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none"
                aria-hidden="true"
              />
              <ShimmerBox className="h-3.5 w-36 rounded" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_LABELS.map((label, idx) => (
            <span
              key={label}
              className={`min-h-[2.25rem] sm:min-h-0 px-3 py-1.5 rounded-full text-xs whitespace-nowrap inline-flex items-center ${
                idx === 0 ? "font-bold text-brand-text bg-brand-tint" : "font-medium text-sub"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {tiles}
    </div>
  );
}
