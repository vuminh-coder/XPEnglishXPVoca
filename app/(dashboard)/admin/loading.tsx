"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function AdminLoading() {
  return (
    <div className="space-y-4 pb-16 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON */}
      <header className="sticky top-0 z-40 w-full h-14 bg-navbar backdrop-blur-md border-b border-theme px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShimmerBox className="w-8 h-8 rounded-lg" />
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-canvas-subtle">
            <ShimmerBox className="w-28 h-7 rounded-lg bg-brand-tint" />
            <ShimmerBox className="w-28 h-7 rounded-lg" />
          </div>
        </div>
        <ShimmerBox className="w-32 h-8 rounded-xl bg-brand-tint hidden sm:block" />
      </header>

      {/* 2. MAIN CONTAINER SKELETON */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-1">
        <ShimmerBox className="h-40 rounded-2xl p-6" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-surface border border-theme p-4 space-y-3">
              <ShimmerBox className="w-8 h-8 rounded-lg" />
              <ShimmerBox className="w-16 h-5 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
