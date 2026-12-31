"use client";

import React from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export function ReviewSkeleton() {
  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-28 md:pb-12"
      aria-label="Đang tải giao diện ôn tập từ vựng..."
    >
      {/* ─── 0. UNIVERSAL APP TOP HEADER (VocabSuiteNavTabs + Review CTA) ─── */}
      <AppTopHeaderSkeleton
        tabWidths={["w-24", "w-24", "w-24", "w-24"]}
        hideOnSmallIndices={[2, 3]}
        rightDesktopCtaWidth="w-36"
        showGamificationStats={false}
      />

      {/* ─── MAIN CANVAS CONTAINER ─── */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-3 sm:py-4 space-y-4">
        {/* ─── 1. SLIM SUMMARY & STATUS ROW (~36px) ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
            <div className="flex items-center gap-2">
              <ShimmerText className="h-5 w-48 sm:w-64" />
              <ShimmerBox className="h-4 w-28 rounded-full hidden sm:inline-flex" />
            </div>
          </div>

          <div className="h-8 w-56 sm:w-72 rounded-xl bg-surface border-[1.5px] border-theme px-3 flex items-center justify-between gap-2.5 shadow-2xs">
            <ShimmerText className="h-3.5 w-16" />
            <ShimmerText className="h-3.5 w-8" />
            <ShimmerBox className="w-16 sm:w-20 h-2 rounded-full" />
          </div>
        </div>

        {/* ─── 2. MAIN BENTO GRID (CALENDAR 7/12 & PROFICIENCY 5/12) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {/* Left: Interactive Calendar (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-2xs space-y-3 h-full flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-theme">
                  <div className="flex items-center gap-3">
                    <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5">
                      <ShimmerText className="h-5 w-36 sm:w-44" />
                      <ShimmerText className="h-3 w-28 sm:w-36" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <ShimmerBox className="h-8 w-20 rounded-xl" />
                    <ShimmerBox className="h-8 w-16 rounded-xl" />
                  </div>
                </div>

                {/* Days of Week Header */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center shrink-0 pt-2 pb-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <ShimmerText key={d} className="h-3 w-6 mx-auto" />
                  ))}
                </div>

                {/* 35 Calendar Cells */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
                  {Array.from({ length: 35 }).map((_, idx) => (
                    <ShimmerBox key={idx} className="h-11 sm:h-12 rounded-xl" />
                  ))}
                </div>
              </div>

              {/* Calendar Legend (2x2 mobile -> single row desktop) */}
              <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2 pt-3 border-t border-theme">
                {[1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <ShimmerBox className="w-2.5 h-2.5 rounded-md shrink-0" />
                    <ShimmerText className="h-3 w-18" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Spaced Repetition Analytics (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-2xs h-full flex flex-col justify-between gap-2.5 sm:gap-3">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-theme">
                  <div className="flex items-center gap-2">
                    <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl shrink-0" />
                    <div className="space-y-1">
                      <ShimmerText className="h-3.5 w-32 sm:w-36" />
                      <ShimmerText className="h-2.5 w-24" />
                    </div>
                  </div>
                  <ShimmerText className="h-3.5 w-10" />
                </div>

                <div className="p-2 sm:p-2.5 rounded-xl bg-canvas-subtle border border-theme space-y-1.5">
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2].map((seg) => (
                      <div
                        key={seg}
                        className="p-1.5 sm:p-2 rounded-lg bg-surface border border-theme space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <ShimmerText className="h-2.5 w-14" />
                          <ShimmerText className="h-2.5 w-5" />
                        </div>
                        <ShimmerBox className="h-4 w-10 rounded" />
                      </div>
                    ))}
                  </div>
                  <ShimmerBox className="h-1.5 w-full rounded-full" />
                </div>

                <div className="space-y-0.5 pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <div key={lvl} className="px-2 py-1 -mx-1 rounded-lg space-y-0.5">
                      <div className="flex items-center justify-between">
                        <ShimmerText className="h-2.5 w-24 sm:w-28" />
                        <ShimmerText className="h-2.5 w-14" />
                      </div>
                      <div className="h-1 bg-canvas-subtle rounded-full overflow-hidden">
                        <ShimmerBox className="h-full w-3/4 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-2 sm:p-2.5 rounded-xl bg-canvas-subtle border border-theme flex items-start gap-2">
                <ShimmerBox className="w-3.5 h-3.5 rounded mt-0.5 shrink-0" />
                <ShimmerText className="h-3 w-full" />
              </div>
            </div>
          </div>
        </div>

        {/* ─── 3. SELECTED DATE SECTION & LIST ─── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-2xs space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center pb-3.5 border-b border-theme">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <ShimmerBox className="h-5 w-16 rounded-md" />
                <ShimmerText className="h-5 w-44 sm:w-56" />
              </div>
              <ShimmerText className="h-3.5 w-56 sm:w-72" />
            </div>
            <ShimmerBox className="h-9 w-36 sm:w-44 rounded-xl" />
          </div>

          {/* 4-Chip Filtering Toolbar (p-2 sm:p-2.5) */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-canvas-subtle border border-theme flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="h-9 flex-1 max-w-md rounded-xl border border-theme bg-surface-input px-3 flex items-center">
              <ShimmerText className="h-3.5 w-44 max-w-full" />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <ShimmerBox className="h-7 w-18 rounded-lg" />
              <ShimmerBox className="h-7 w-22 rounded-lg" />
              <ShimmerBox className="h-7 w-22 rounded-lg" />
              <ShimmerBox className="h-7 w-20 rounded-lg" />
            </div>
          </div>

          {/* Word Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
              <div
                key={c}
                className="p-4 rounded-2xl bg-surface border border-theme shadow-2xs space-y-3"
              >
                <div className="flex justify-between items-center gap-2">
                  <ShimmerBox className="h-4 w-12 rounded-md" />
                  <ShimmerBox className="w-7 h-7 rounded-lg" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <ShimmerText className="h-5 w-32 sm:w-36" />
                    <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
                  </div>
                  <ShimmerText className="h-3 w-20" />
                </div>

                <div className="space-y-1">
                  <ShimmerText className="h-4 w-4/5" />
                  <ShimmerText className="h-3 w-3/5" />
                </div>

                <div className="pt-2.5 border-t border-theme flex items-center justify-between">
                  <ShimmerBox className="h-3 w-16" />
                  <ShimmerBox className="h-7 w-20 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 4. MOBILE FLOATING THUMB ACTION BAR (< 640px) ─── */}
      <div className="fixed bottom-[70px] left-3 right-3 z-30 sm:hidden">
        <ShimmerBox className="w-full h-11 rounded-xl bg-brand/30 shadow-lg" />
      </div>
    </div>
  );
}

export function ReviewWordCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách từ cần ôn"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5"
    >
      <span className="sr-only">Đang tải danh sách từ cần ôn...</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          data-testid="review-word-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as import("react").CSSProperties}
          className="skeleton-row p-4 rounded-2xl bg-surface border border-theme shadow-2xs space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <ShimmerBox className="h-4 w-8 rounded-md" />
            <ShimmerBox className="w-7 h-7 rounded-lg" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <ShimmerText className="h-5 w-32 sm:w-36" />
              <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
            </div>
            <ShimmerText className="h-3 w-20" />
          </div>

          <div className="space-y-1">
            <ShimmerText className="h-4 w-4/5" />
            <ShimmerText className="h-3 w-3/5" />
          </div>

          <div className="pt-2.5 border-t border-theme flex items-center justify-between">
            <ShimmerBox className="h-3 w-16" />
            <ShimmerBox className="h-7 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default ReviewSkeleton;
