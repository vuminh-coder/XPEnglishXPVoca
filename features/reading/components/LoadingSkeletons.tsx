"use client";
import React from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
} from "@/shared/components/feedback/SkeletonLoaders";

/**
 * 1 single item shimmer matching unboxed 5-column Reading passage tiles
 */
export function ReadingCardShimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col select-none ${className}`}>
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl" />

      <div className="pt-2.5 space-y-2">
        <ShimmerBox className="h-3 w-28 rounded-full" />
        <div className="space-y-1.5">
          <ShimmerBox className="h-3.5 w-full rounded-md" />
          <ShimmerBox className="h-3.5 w-4/5 rounded-md opacity-70" />
        </div>
        <ShimmerBox className="h-3 w-24 rounded-full opacity-70" />
      </div>
    </div>
  );
}

/**
 * Skeleton cho trang Luyện Đọc dạng LISTING (/study/reading)
 */
export function ReadingListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 sm:pb-14">
      {/* 1. MOBILE-ONLY TOP HEADER BAR (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* 2. SPACIOUS CENTERED CATALOG SKELETON */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-6 pb-8 space-y-4 sm:space-y-5">
        {/* Title + Completed Counter */}
        <div className="flex items-baseline gap-2.5">
          <ShimmerBox className="h-7 w-28 rounded-lg" />
          <ShimmerBox className="h-4 w-28 rounded-full opacity-70" />
        </div>

        {/* Filter Pills Row + Desktop Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <ShimmerBox
                key={i}
                className="h-11 sm:h-9 w-28 sm:w-32 rounded-full bg-surface border border-theme shrink-0"
              />
            ))}
          </div>
          <ShimmerBox className="hidden lg:block h-9 w-64 xl:w-72 rounded-full bg-surface border border-theme shrink-0" />
        </div>

        {/* Section 1 & 2: 5 Unboxed Landscape Items with Carousel Arrows */}
        {[1, 2].map((sectionIdx) => (
          <div key={sectionIdx} className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShimmerBox
                  className={`h-6 w-16 rounded-full ${
                    sectionIdx === 1 ? "bg-brand/15" : "bg-ai-accent/15"
                  }`}
                />
                <ShimmerBox className="h-6 w-48 rounded-lg" />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ShimmerBox className="h-3.5 w-8 rounded mr-0.5" />
                <ShimmerCircle className="w-11 h-11 sm:w-8 sm:h-8" />
                <ShimmerCircle className="w-11 h-11 sm:w-8 sm:h-8" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <ReadingCardShimmer
                  key={i}
                  className={i > 1 ? "hidden sm:flex" : ""}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton cho Phòng Luyện Đọc & Phân Tích Đoạn Văn (/study/reading/[id])
 */
export function ReadingStudioSkeleton() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden select-none font-sans bg-canvas">
      {/* 1A. MOBILE APPTOPHEADER SKELETON (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        rightDesktopExtraWidths={["w-16", "w-16"]}
      />

      {/* 1B. MOBILE VIEWPORT SEGMENTED CAPSULE (< 1024px: Bài đọc | Câu hỏi | Tra từ) */}
      <div className="block lg:hidden shrink-0 px-3 sm:px-4 pt-2.5 pb-2 z-10">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-canvas-subtle border border-theme">
          <ShimmerBox className="min-h-[2.75rem] rounded-xl bg-surface shadow-2xs" />
          <div className="min-h-[2.75rem] rounded-xl flex items-center justify-center">
            <ShimmerBox className="h-3.5 w-16 rounded" />
          </div>
          <div className="min-h-[2.75rem] rounded-xl flex items-center justify-center">
            <ShimmerBox className="h-3.5 w-12 rounded" />
          </div>
        </div>
      </div>

      {/* 2. BORDERLESS EDITORIAL CANVAS + SLIM RIGHT UTILITY DOCK */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
        {/* LEFT COLUMN: DESKTOP TOPBAR + READING CANVAS + MOBILE CTA */}
        <div className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas overflow-hidden">
          <div className="hidden lg:flex h-[3.25rem] px-5 lg:px-8 border-b border-theme bg-navbar items-center justify-between gap-3 shrink-0">
            <ShimmerBox className="h-8 w-32 rounded-lg" />
            <ShimmerBox className="hidden xl:block h-4 w-64 rounded-full" />
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-8 w-24 rounded-lg" />
              <ShimmerBox className="h-8 w-18 rounded-lg" />
              <ShimmerBox className="h-8 w-18 rounded-lg" />
            </div>
          </div>

          <div className="flex-1 overflow-hidden px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
            <div className="w-full max-w-3xl mx-auto space-y-6">
              <div className="space-y-3 pb-4 border-b border-theme">
                <ShimmerBox className="h-5 w-44 rounded-full" />
                <ShimmerBox className="h-8 w-4/5 rounded-xl" />
              </div>

              <div className="space-y-3">
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-[95%] rounded" />
                <ShimmerBox className="h-4 w-[90%] rounded" />
                <ShimmerBox className="h-4 w-[70%] rounded" />
              </div>

              <div className="space-y-3 pt-2">
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-[96%] rounded" />
                <ShimmerBox className="h-4 w-[88%] rounded" />
              </div>
            </div>
          </div>

          {/* Mobile Sticky Bottom Jump CTA (< lg) */}
          <div className="block lg:hidden shrink-0 px-4 pt-2.5 pb-3 border-t border-theme bg-navbar">
            <ShimmerBox className="w-full h-11 rounded-2xl bg-brand/30" />
          </div>
        </div>

        {/* RIGHT: SLIM DOCK (320px-336px edge-to-edge, bg-canvas lg:bg-surface) */}
        <div className="hidden lg:flex lg:flex-col w-[20rem] xl:w-[21rem] shrink-0 border-l border-theme bg-canvas lg:bg-surface h-full min-h-0 justify-between">
          <div>
            <div className="flex items-center gap-5 px-4 h-[3.25rem] border-b border-theme">
              <ShimmerBox className="h-4 w-24 rounded bg-brand/25" />
              <ShimmerBox className="h-4 w-20 rounded" />
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-3.5 w-16 rounded" />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <ShimmerBox key={i} className="h-6 w-6 rounded-md" />
                  ))}
                </div>
              </div>
              <ShimmerBox className="h-5 w-4/5 rounded-lg" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <ShimmerBox key={i} className="h-11 w-full rounded-xl" />
                ))}
              </div>
            </div>
          </div>
          <div className="px-4 py-3 border-t border-theme">
            <ShimmerBox className="h-9 w-full rounded-xl bg-brand/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
