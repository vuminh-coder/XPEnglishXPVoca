"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ThemeCardItemShimmer } from "@/features/vocabulary";
import { EDITORIAL_PAGE_SIZE } from "@/features/listening/components/EditorialMediaCatalog";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export const VOCAB_EDITORIAL_GRID_5 =
  "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-4 xl:gap-x-5 gap-y-5 sm:gap-y-6";

/**
 * Framed 5-column / horizontal-carousel `aspect-[16/10]` theme tile shimmer for `/vocabulary`.
 * Mirrors Listening-Speaking (`MediaSectionCardsSkeleton`) with top-down `--d` row stagger
 * and exact 0px card height parity at both 390px (1 carousel slide) and 1440px (5-col row).
 */
export function VocabularyThemeGridSkeleton({
  count = 8,
  from = 0,
  layout = "auto",
  label = "Đang tải danh sách chủ đề",
}: {
  count?: number;
  from?: number;
  layout?: "auto" | "carousel" | "grid";
  label?: string;
}) {
  const isCarouselShape =
    layout === "carousel" || (layout === "auto" && count > EDITORIAL_PAGE_SIZE);
  const visibleCount = isCarouselShape ? EDITORIAL_PAGE_SIZE : count;

  return (
    <div role="status" aria-busy="true" className="min-w-0">
      <span className="sr-only">{label}</span>
      <div
        className={
          isCarouselShape
            ? "flex items-start sm:items-stretch gap-4 sm:gap-5 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5 py-1 -my-1"
            : VOCAB_EDITORIAL_GRID_5
        }
      >
        {Array.from({ length: visibleCount }, (_, idx) => (
          <ThemeCardItemShimmer
            key={idx}
            delayMs={Math.min(from + idx, 12) * 60}
            className={
              isCarouselShape
                ? `w-full min-w-full shrink-0 sm:w-auto sm:min-w-0 sm:shrink ${
                    idx > 0 ? "hidden sm:block" : ""
                  }`
                : ""
            }
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Unboxed category section skeleton matching real category section header + carousel/grid height.
 */
export function VocabularyCategorySectionSkeleton({
  slug,
  title,
  cefrRange,
  themesCount,
  rows = 8,
  from = 0,
}: {
  slug: string;
  title: string;
  cefrRange: string;
  themesCount: number;
  rows?: number;
  from?: number;
}) {
  const usesCarousel = rows > EDITORIAL_PAGE_SIZE;

  return (
    <section
      data-vocab-category={slug}
      className="space-y-3.5 border-0 bg-transparent min-w-0"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-brand-tint text-brand-text text-[0.6875rem] font-extrabold shrink-0">
            {cefrRange}
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-main font-display tracking-tight leading-7 truncate">
            {title}
          </h2>
          <span className="text-xs font-medium text-sub tabular-nums shrink-0">
            ({themesCount} chủ đề)
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {themesCount > 8 && (
            <ShimmerBox className="h-7 w-20 rounded-full shrink-0 opacity-60" />
          )}
          {usesCarousel && (
            <div className="flex items-center gap-1.5 shrink-0 opacity-40" aria-hidden="true">
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                <ChevronRight className="w-4 h-4 stroke-[2.2]" />
              </span>
            </div>
          )}
        </div>
      </div>

      <VocabularyThemeGridSkeleton
        count={rows}
        from={from}
        layout={usesCarousel ? "carousel" : "grid"}
        label={`Đang tải mục ${title}`}
      />
    </section>
  );
}
