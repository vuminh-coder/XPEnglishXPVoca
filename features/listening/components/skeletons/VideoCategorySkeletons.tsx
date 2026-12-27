"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { getCuratedCategoriesForMode } from "@/features/listening/data/curatedVideoCatalog";
import { VideoCategoryIcon } from "../VideoCategoryIcon";
import { EDITORIAL_PAGE_SIZE } from "../EditorialMediaCatalog";
import {
  MediaCardSkeletonBase,
  MediaSectionCardsSkeleton,
} from "./MediaCardSkeletonBase";

/**
 * Pixel-exact Video card skeleton matching `VideoCardItem` (`EditorialMediaTile` + `footerActions`)
 * at both mobile (390px) and desktop (1440px) viewports, with staggered `.skeleton-row` entrance.
 */
export function VideoCategoryCardSkeleton({
  delayIndex = 0,
  className = "",
}: {
  delayIndex?: number;
  className?: string;
}) {
  return (
    <MediaCardSkeletonBase
      delayIndex={delayIndex}
      includeFooter={true}
      className={className}
    />
  );
}

/**
 * Renders staggered skeleton cards inside an already-unboxed category `<section>`
 * matching either Carousel (> 5 items) or 5-column Grid (<= 5 items) at 390px and 1440px.
 */
export function VideoCategorySectionSkeleton({
  rows,
  from = 0,
}: {
  rows: number;
  from?: number;
}) {
  return (
    <MediaSectionCardsSkeleton
      rows={rows}
      from={from}
      includeFooter={true}
      srLabel="Đang tải danh sách bài học video"
    />
  );
}

/**
 * Unboxed 5-section category skeleton for `loading.tsx` / Suspense boundary:
 * keeps all 5 category titles visible immediately in strict `orderIndex` order without outer borders.
 */
export function VideoCatalogSectionsSkeleton({
  practiceMode = "dictation",
}: {
  practiceMode?: "dictation" | "shadowing";
}) {
  const categories = getCuratedCategoriesForMode(practiceMode);
  return (
    <div className="space-y-9">
      {categories.map((cat, idx) => {
        const expectedRows = Math.min(Math.max(cat.lessonsCount || 4, 1), 15);
        const from = idx * 2;
        const usesCarousel = expectedRows > EDITORIAL_PAGE_SIZE;

        return (
          <section
            key={cat.slug}
            data-video-category={cat.slug}
            className="space-y-3.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
              <div className="flex items-center gap-2 min-w-0">
                <VideoCategoryIcon
                  slug={cat.slug}
                  className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0"
                />
                <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                  {cat.name}
                </h2>
                <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
              </div>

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

            <VideoCategorySectionSkeleton rows={expectedRows} from={from} />
          </section>
        );
      })}
    </div>
  );
}
