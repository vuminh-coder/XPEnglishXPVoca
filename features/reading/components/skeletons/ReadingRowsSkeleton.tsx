"use client";

import React, { type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  READING_CATEGORY_META,
  READING_CATEGORY_ORDER,
  type ReadingCategorySlug,
} from "../../data/readingCatalogTaxonomy";

export function ReadingCardShimmer({
  className = "",
  delayMs = 0,
}: {
  className?: string;
  delayMs?: number;
}) {
  const rowStyle = {
    "--d": `${delayMs}ms`,
  } as CSSProperties;

  return (
    <div
      data-testid="reading-card-skeleton"
      style={rowStyle}
      className={`skeleton-row flex flex-col select-none ${className}`}
    >
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl shrink-0" />

      <div className="pt-2.5 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center h-4">
            <ShimmerBox className="h-3 w-28 rounded-full" />
          </div>
          <div className="relative text-[0.84375rem] sm:text-sm leading-snug min-h-[2.75em]">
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

        <div className="flex items-center h-4">
          <ShimmerBox className="h-3 w-24 rounded-full opacity-70" />
        </div>
      </div>
    </div>
  );
}

export function ReadingSectionCardsSkeleton({
  rows = 5,
  from = 0,
}: {
  rows?: number;
  from?: number;
}) {
  const count = Math.min(Math.max(rows, 1), 5);
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5"
    >
      <span className="sr-only">Đang tải danh sách bài đọc</span>
      {Array.from({ length: count }, (_, idx) => (
        <ReadingCardShimmer
          key={idx}
          delayMs={Math.min(from + idx, 12) * 60}
          className={idx > 0 ? "hidden sm:flex" : ""}
        />
      ))}
    </div>
  );
}

export function ReadingCategorySectionSkeleton({
  slug,
  rows = 5,
  from = 0,
}: {
  slug: ReadingCategorySlug;
  rows?: number;
  from?: number;
}) {
  const meta = READING_CATEGORY_META[slug];
  const badgeClass =
    meta.badgeVariant === "blue"
      ? "bg-brand-tint text-brand-text border-brand-subtle"
      : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60";

  return (
    <section className="space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${badgeClass}`}
          >
            {meta.badge}
          </span>
          <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
            {meta.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span aria-busy="true" className="mr-1 inline-flex">
            <ShimmerBox className="h-3.5 w-8 rounded" />
          </span>
          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </span>
          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
            <ChevronRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </span>
        </div>
      </div>

      <ReadingSectionCardsSkeleton rows={rows} from={from} />
    </section>
  );
}

/**
 * Framed shelf skeleton for `/study/reading`: keeps `A1 - A2` / `B1 - C2` section badges,
 * titles, and bordered carousel navigation arrows mounted immediately while shimmering inner 16:10 tiles
 * with staggered top-down delays.
 */
export function ReadingRowsSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-7">
      {READING_CATEGORY_ORDER.map((slug, idx) => (
        <ReadingCategorySectionSkeleton
          key={slug}
          slug={slug}
          rows={5}
          from={idx * 5}
        />
      ))}
    </div>
  );
}
