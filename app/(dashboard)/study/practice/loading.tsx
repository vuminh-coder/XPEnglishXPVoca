"use client";

import React from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";
import { ThemeCardItemShimmer } from "@/features/vocabulary";

export default function PracticeLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải kho bài Luyện Từ & Câu..."
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none"
    >
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 pb-24">
        {/* 1. Unboxed Editorial Header + Underline Macro Tabs Skeleton */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <div className="space-y-2">
            <ShimmerBox className="h-7 sm:h-8 w-52 rounded-lg" />
            <ShimmerText className="h-4 w-72 rounded" />
          </div>
          <div className="inline-flex items-center gap-6">
            <ShimmerBox className="h-5 w-16 rounded" />
            <ShimmerBox className="h-5 w-16 rounded" />
            <ShimmerBox className="h-5 w-20 rounded" />
          </div>
        </div>

        {/* 2. 4 Smart Practice Decks Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-surface border border-theme space-y-2"
            >
              <ShimmerBox className="h-3.5 w-32 rounded" />
              <ShimmerBox className="h-4 w-44 rounded" />
              <ShimmerText className="h-3 w-36 rounded" />
            </div>
          ))}
        </div>

        {/* 3. Filter Tabs + Search Input Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme pb-2">
          <div className="flex items-center gap-6">
            <ShimmerBox className="h-5 w-16 rounded" />
            <ShimmerBox className="h-5 w-28 rounded" />
            <ShimmerBox className="h-5 w-28 rounded" />
            <ShimmerBox className="h-5 w-20 rounded" />
          </div>
          <ShimmerBox className="h-9 w-full lg:w-80 rounded-lg" />
        </div>

        {/* 4. 5-Column Theme Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <ThemeCardItemShimmer key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}
