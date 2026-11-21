"use client";
import React from "react";

/**
 * 1 single item shimmer matching unboxed 5-column Reading passage tiles
 */
export function ReadingCardShimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col select-none ${className}`}>
      {/* Clean Unboxed Landscape Photo Skeleton */}
      <div className="w-full aspect-[16/10] rounded-xl bg-slate-200/80 dark:bg-slate-800" />

      {/* Open Editorial Text Shimmer */}
      <div className="pt-2.5 space-y-2">
        <div className="h-3 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-full rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="h-3.5 w-4/5 rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="h-3 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />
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
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col animate-pulse font-sans select-none pb-16">
      {/* 1. MOBILE-ONLY TOP HEADER BAR (lg:hidden) */}
      <div className="lg:hidden w-full h-[50px] sm:h-14 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-8 w-48 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0" />
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
        </div>
      </div>

      {/* 2. SPACIOUS CENTERED CATALOG SKELETON */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-6 pb-8 space-y-4 sm:space-y-5">
        {/* Title Row Shimmer */}
        <div className="flex items-baseline gap-2.5">
          <div className="h-7 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-28 rounded-full bg-slate-100 dark:bg-slate-800" />
        </div>

        {/* Filter Pills Row + Desktop Search Shimmer */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-9 w-28 sm:w-32 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shrink-0"
              />
            ))}
          </div>
          <div className="hidden lg:block h-9 w-64 xl:w-72 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shrink-0" />
        </div>

        {/* Section 1: 5 Unboxed Landscape Items in 1 Row */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-6 w-16 rounded-full bg-blue-500/15" />
              <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-8 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />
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
              <div className="h-6 w-16 rounded-full bg-indigo-500/15" />
              <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-8 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />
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
    <div className="w-full h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden select-none font-sans animate-pulse bg-[#fffefb] dark:bg-slate-950">
      {/* 1A. MOBILE APPTOPHEADER SKELETON (lg:hidden) */}
      <div className="lg:hidden w-full h-[50px] sm:h-14 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-5 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-8 w-16 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-8 w-16 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      {/* 2. BORDERLESS EDITORIAL CANVAS + SLIM RIGHT UTILITY DOCK */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
        {/* LEFT COLUMN: TOPBAR + READING CANVAS */}
        <div className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-[#fffefb] dark:bg-slate-950 overflow-hidden">
          <div className="hidden lg:flex h-[52px] px-5 lg:px-8 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 items-center justify-between gap-3 shrink-0">
            <div className="h-7 w-32 rounded-lg bg-slate-200/70 dark:bg-slate-800" />
            <div className="hidden xl:block h-4 w-64 rounded-full bg-slate-100 dark:bg-slate-800" />
            <div className="flex items-center gap-2">
              <div className="h-7 w-24 rounded-lg bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-7 w-18 rounded-lg bg-slate-100 dark:bg-slate-800" />
              <div className="h-7 w-18 rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>

          <div className="flex-1 overflow-hidden px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
            <div className="w-full max-w-3xl mx-auto space-y-6">
              <div className="space-y-3 pb-4 border-b border-slate-200/70 dark:border-slate-800">
                <div className="h-5 w-44 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-8 w-4/5 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>

              <div className="space-y-3">
                <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-[95%] rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-[90%] rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-[70%] rounded bg-slate-200 dark:bg-slate-800" />
              </div>

              <div className="space-y-3 pt-2">
                <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-[96%] rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-[88%] rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: SLIM DOCK (320px-336px edge-to-edge) */}
        <div className="hidden lg:flex lg:flex-col w-[320px] xl:w-[336px] shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 h-full min-h-0 justify-between">
          <div>
            <div className="flex items-center gap-5 px-4 h-[52px] border-b border-slate-200/80 dark:border-slate-800/80">
              <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-16 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-6 w-6 rounded-md bg-slate-100 dark:bg-slate-800" />
                  ))}
                </div>
              </div>
              <div className="h-5 w-4/5 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-11 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
                ))}
              </div>
            </div>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}
