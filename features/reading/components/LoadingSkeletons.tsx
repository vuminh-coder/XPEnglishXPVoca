"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * 1 single item shimmer matching unboxed 5-column Reading passage tiles
 */
export function ReadingCardShimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col select-none ${className}`}>
      {/* Clean Unboxed Landscape Photo Skeleton */}
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl" />

      {/* Open Editorial Text Shimmer */}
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
 * Khớp 100% hình học với ReadingCatalogView (nền giấy ấm, lưới 5 cột không đóng khối).
 */
export function ReadingListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-16">
      {/* 1. MOBILE-ONLY TOP HEADER BAR (lg:hidden) */}
      <div className="lg:hidden w-full h-[50px] sm:h-14 bg-navbar border-b border-theme px-3 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <ShimmerBox className="h-8 w-8 rounded-xl" />
          <ShimmerBox className="h-8 w-48 rounded-xl" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ShimmerBox className="w-8 h-8 rounded-full shrink-0" />
          <ShimmerBox className="w-8 h-8 rounded-full shrink-0" />
        </div>
      </div>

      {/* 2. SPACIOUS CENTERED CATALOG SKELETON */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-6 pb-8 space-y-4 sm:space-y-5">
        {/* Title Row Shimmer */}
        <div className="flex items-baseline gap-2.5">
          <ShimmerBox className="h-7 w-28 rounded-lg" />
          <ShimmerBox className="h-4 w-28 rounded-full opacity-70" />
        </div>

        {/* Filter Pills Row + Desktop Search Shimmer */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <ShimmerBox
                key={i}
                className="h-9 w-28 sm:w-32 rounded-full bg-surface border border-theme shrink-0"
              />
            ))}
          </div>
          <ShimmerBox className="hidden lg:block h-9 w-64 xl:w-72 rounded-full bg-surface border border-theme shrink-0" />
        </div>

        {/* Section 1: 5 Unboxed Landscape Items in 1 Row */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShimmerBox className="h-6 w-16 rounded-full bg-brand/15" />
              <ShimmerBox className="h-6 w-48 rounded-lg" />
            </div>
            <ShimmerBox className="h-8 w-24 rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <ReadingCardShimmer key={i} className={i > 1 ? "hidden sm:flex" : ""} />
            ))}
          </div>
        </div>

        {/* Section 2: 5 Unboxed Landscape Items in 1 Row */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShimmerBox className="h-6 w-16 rounded-full bg-indigo-500/15" />
              <ShimmerBox className="h-6 w-48 rounded-lg" />
            </div>
            <ShimmerBox className="h-8 w-24 rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <ReadingCardShimmer key={i} className={i > 1 ? "hidden sm:flex" : ""} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton cho Phòng Luyện Đọc & Phân Tích Đoạn Văn (/study/reading/[id])
 * Khớp với bố cục khung trung tâm thoáng đãng của ReadingPracticeStudio.
 */
export function ReadingStudioSkeleton() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden select-none font-sans bg-canvas">
      {/* 1A. MOBILE APPTOPHEADER SKELETON (lg:hidden) */}
      <div className="lg:hidden w-full h-[50px] sm:h-14 bg-navbar border-b border-theme px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-8 w-8 rounded-xl" />
          <ShimmerBox className="h-5 w-36 rounded-lg" />
        </div>
        <div className="flex items-center gap-1.5">
          <ShimmerBox className="h-8 w-16 rounded-xl" />
          <ShimmerBox className="h-8 w-16 rounded-xl" />
          <ShimmerBox className="h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* 2. BORDERLESS EDITORIAL CANVAS + SLIM RIGHT UTILITY DOCK */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
        {/* LEFT COLUMN: TOPBAR + READING CANVAS */}
        <div className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas overflow-hidden">
          <div className="hidden lg:flex h-[52px] px-5 lg:px-8 border-b border-theme bg-navbar items-center justify-between gap-3 shrink-0">
            <ShimmerBox className="h-7 w-32 rounded-lg" />
            <ShimmerBox className="hidden xl:block h-4 w-64 rounded-full" />
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-7 w-24 rounded-lg" />
              <ShimmerBox className="h-7 w-18 rounded-lg" />
              <ShimmerBox className="h-7 w-18 rounded-lg" />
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
        </div>

        {/* RIGHT: SLIM DOCK (320px-336px edge-to-edge) */}
        <div className="hidden lg:flex lg:flex-col w-[320px] xl:w-[336px] shrink-0 border-l border-theme bg-canvas-subtle h-full min-h-0 justify-between">
          <div>
            <div className="flex items-center gap-5 px-4 h-[52px] border-b border-theme">
              <ShimmerBox className="h-4 w-24 rounded" />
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
            <ShimmerBox className="h-9 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
