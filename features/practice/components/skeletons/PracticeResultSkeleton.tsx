"use client";

import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * 1:1 Structural Skeleton matching `/vocabulary/result` (`app/(dashboard)/vocabulary/result/page.tsx`).
 * Unboxed Dashboard-editorial layout with 0px CLS.
 */
export function PracticeResultSkeleton({
  hideHeader = false,
}: {
  hideHeader?: boolean;
}) {
  return (
    <div
      data-testid="practice-result-skeleton"
      className={
        hideHeader
          ? "w-full flex flex-col items-center justify-center py-4 sm:py-6 select-none"
          : "w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 lg:pb-12"
      }
      aria-label="Đang tải tổng kết buổi luyện tập..."
    >
      {/* Mobile / Tablet Top Header (< lg) matching AppTopHeader */}
      {!hideHeader && (
        <AppTopHeaderSkeleton
          className="lg:hidden"
          showBack={true}
          showGamificationStats={false}
        />
      )}

      <main
        className={
          hideHeader
            ? "w-full max-w-4xl mx-auto px-4 sm:px-6 flex flex-col"
            : "flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-8 flex flex-col"
        }
      >
        {/* Desktop Minimal Back & Context Strip (lg+) */}
        {!hideHeader && (
          <div className="hidden lg:flex items-center justify-between gap-4 pb-2">
            <ShimmerText className="h-5 w-44" />
            <ShimmerText className="h-5 w-52 opacity-80" />
          </div>
        )}

        {/* Open Unboxed PracticeScoreCard Stage */}
        <div className="flex-1 flex flex-col items-center justify-center py-2 sm:py-6">
          <div className="w-full max-w-lg mx-auto py-4 sm:py-6 px-3 sm:px-4 text-center flex flex-col items-center gap-5 sm:gap-6">
            {/* 3D Owl Companion Placeholder */}
            <ShimmerCircle size="w-32 h-32 sm:w-40 sm:h-40" />

            {/* Unboxed Eyebrow + Headline + Subtitle */}
            <div className="space-y-2 flex flex-col items-center w-full">
              <ShimmerText className="h-3.5 w-36 bg-emerald-500/20" />
              <ShimmerText className="h-8 w-64 sm:w-80" />
              <ShimmerText className="h-4 w-56 sm:w-72 opacity-80" />
            </div>

            {/* Dashboard-style 3-column divide-x metrics strip */}
            <div className="w-full grid grid-cols-3 border-y border-theme divide-x divide-[var(--border-color)] py-3.5">
              {["bg-amber-500/20", "bg-emerald-500/20", "bg-brand/20"].map((accent, idx) => (
                <div key={idx} className="flex flex-col items-center justify-center gap-2 px-2">
                  <ShimmerText className="h-3.5 w-16" />
                  <ShimmerText className={`h-7 w-14 ${accent}`} />
                </div>
              ))}
            </div>

            {/* Separated Action Buttons Row */}
            <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-6 pt-1">
              <ShimmerBox className="h-11 w-full sm:w-48 rounded-full" />
              <ShimmerBox className="h-11 w-full sm:w-44 rounded-full bg-brand/25" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
