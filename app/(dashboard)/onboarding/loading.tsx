"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * 1:1 Zero-CLS Unboxed Two-Column Editorial Skeleton matching app/(dashboard)/onboarding/page.tsx.
 */
export default function OnboardingLoading() {
  return (
    <div
      className="min-h-screen bg-canvas w-full pb-24 sm:pb-12 font-sans"
      aria-busy="true"
      aria-label="Đang tải bài đánh giá năng lực..."
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 sm:pt-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-theme">
          <div className="space-y-2">
            <ShimmerBox className="h-3.5 w-32 rounded-md" />
            <ShimmerBox className="h-7 w-72 max-w-full rounded-lg" />
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <div className="flex gap-4">
              <ShimmerBox className="h-5 w-20 rounded-md" />
              <ShimmerBox className="h-5 w-20 rounded-md" />
              <ShimmerBox className="h-5 w-20 rounded-md" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-theme">
              <ShimmerBox className="h-4 w-44 rounded-md" />
              <ShimmerBox className="h-5 w-20 rounded-md" />
            </div>
            <div className="space-y-2">
              <ShimmerBox className="h-3.5 w-48 rounded" />
              <ShimmerBox className="h-7 w-3/4 rounded-lg" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-13 w-full rounded-xl border border-theme bg-surface px-4 flex items-center gap-3"
                >
                  <ShimmerBox className="w-5 h-5 rounded-md shrink-0" />
                  <ShimmerBox className="h-3.5 w-32 rounded" />
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-theme flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <ShimmerBox className="h-10 w-28 rounded-xl" />
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <ShimmerBox className="h-4 w-28 rounded" />
                <ShimmerBox className="h-10 w-40 rounded-xl bg-brand/25" />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:border-l lg:border-theme lg:pl-7 space-y-4">
            <ShimmerBox className="h-4 w-full rounded-md" />
            <ShimmerBox className="h-1.5 w-full rounded-full" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }).map((_, idx) => (
                <ShimmerBox key={idx} className="h-9 rounded-lg" />
              ))}
            </div>
            <div className="pt-3 border-t border-theme space-y-1.5">
              <ShimmerBox className="h-3 w-28 rounded" />
              <ShimmerBox className="h-3 w-48 rounded" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
