"use client";

import React from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export default function MyVocabLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-4 pb-20 font-sans select-none antialiased">
      {/* ─── Top Header Bar Skeleton (56px) ─── */}
      <div className="h-14 w-full bg-navbar/90 border-b border-theme px-4 sm:px-8 flex items-center justify-between" />

      {/* ─── Main Content Container ─── */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-1">
        {/* 1. Slim Title & Mastery Progress Row Skeleton (~36px) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <ShimmerBox className="w-8 h-8 rounded-xl" />
            <div className="flex items-center gap-2">
              <ShimmerText className="h-5 w-48 sm:w-60 rounded-lg" />
              <ShimmerBox className="h-4 w-20 rounded-full hidden xs:block" />
            </div>
          </div>

          <ShimmerBox className="h-8 w-64 sm:w-72 rounded-xl border border-theme" />
        </div>

        {/* 2. Dòng 2: 5 Tab Filter Pills Row Skeleton */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-canvas-subtle rounded-xl border border-theme">
            {[72, 68, 76, 74, 78].map((w, i) => (
              <ShimmerBox
                key={i}
                className="h-7 rounded-lg"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <ShimmerBox className="h-5 w-28 rounded-md hidden sm:block mr-2" />
        </div>

        {/* 3. Dòng 3: Search Box on Left + Actions on Right Skeleton (Divided 2 sides) */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Search Box Skeleton */}
          <ShimmerBox className="h-9 flex-1 max-w-xl border border-theme rounded-xl" />
          {/* Right: Actions Skeleton */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <ShimmerBox className="h-9 w-28 border border-theme rounded-xl" />
            <ShimmerBox className="h-9 w-9 border border-theme rounded-xl shrink-0" />
          </div>
        </div>

        {/* 3. Compact Word Cards Grid Skeleton (3-4 Columns Matching 1:1) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-surface border border-theme shadow-2xs flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                {/* Meta Row: Tag + Heart */}
                <div className="flex items-center justify-between gap-1.5">
                  <ShimmerBox className="h-4 w-8 rounded-md" />
                  <ShimmerBox className="w-7 h-7 rounded-lg" />
                </div>

                {/* Word + Audio button */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <ShimmerText className="h-5 w-32 rounded-lg" />
                    <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
                  </div>
                  <ShimmerText className="h-3 w-16 rounded-md mt-1" />
                </div>

                {/* Meaning */}
                <div className="space-y-1">
                  <ShimmerText className="h-4 w-4/5 rounded-md" />
                  <ShimmerText className="h-3 w-3/5 rounded-md opacity-75" />
                </div>

                {/* Subtle example quote line */}
                <div className="pt-2 border-t border-dashed border-theme flex items-center justify-between gap-2">
                  <ShimmerText className="h-3 w-4/5 rounded-md" />
                  <ShimmerBox className="w-5 h-5 rounded-md shrink-0" />
                </div>
              </div>

              {/* Footer: SRS dots + Quick Practice */}
              <div className="pt-2.5 border-t border-theme flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((d) => (
                    <ShimmerBox key={d} className="w-2 h-1.5 rounded-sm" />
                  ))}
                  <ShimmerText className="h-3 w-6 rounded-md ml-1" />
                </div>
                <ShimmerBox className="h-7 w-20 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
