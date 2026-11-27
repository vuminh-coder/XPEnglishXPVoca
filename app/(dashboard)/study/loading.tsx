"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export default function StudyLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-4 pb-16 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON */}
      <header className="sticky top-0 z-40 w-full h-14 bg-navbar/90 backdrop-blur-md border-b border-theme px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShimmerBox className="w-8 h-8 rounded-lg" />
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-hover border border-theme">
            <ShimmerBox className="w-24 h-7 rounded-lg bg-brand/25" />
            <ShimmerBox className="w-20 h-7 rounded-lg" />
            <ShimmerBox className="w-24 h-7 rounded-lg" />
          </div>
        </div>
        <ShimmerBox className="w-32 h-8 rounded-xl bg-brand/25 hidden sm:block" />
      </header>

      {/* 2. MAIN CONTAINER SKELETON */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-1">
        {/* Hero banner skeleton */}
        <ShimmerBox className="h-44 sm:h-48 rounded-2xl p-6" />

        {/* 3-column grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-surface border border-theme p-5 space-y-3">
              <div className="flex items-center justify-between">
                <ShimmerBox className="w-10 h-10 rounded-xl" />
                <ShimmerBox className="w-20 h-5 rounded-md" />
              </div>
              <ShimmerBox className="h-5 w-3/4 rounded" />
              <ShimmerBox className="h-4 w-1/2 rounded" />
              <ShimmerBox className="h-10 w-full rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
