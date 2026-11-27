"use client";
import React from "react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export default function MyVideoLoading() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 0. MOBILE-ONLY TOP HEADER SKELETON (56PX - Hidden on Desktop lg:hidden) */}
      <div className="lg:hidden w-full h-14 bg-navbar/95 border-b border-theme flex items-center justify-between px-3 sm:px-6 shrink-0">
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-9 w-9 rounded-xl shrink-0" />
          <ShimmerText className="h-5 w-28 rounded-lg" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ShimmerBox className="h-9 w-9 rounded-xl shrink-0" />
          <ShimmerCircle className="h-8.5 w-8.5 shrink-0" />
        </div>
      </div>

      {/* MAIN STUDIO & EDITORIAL LIBRARY SKELETON */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5 sm:space-y-6">
        {/* 0. DESKTOP INLINE EDITORIAL HEADER */}
        <div className="hidden lg:flex items-baseline justify-between">
          <ShimmerText className="h-7 w-40 rounded-lg" />
          <ShimmerText className="h-4 w-56 rounded-md" />
        </div>

        {/* 1. UNBOXED INLINE YOUTUBE IMPORT STRIP */}
        <div className="pb-3.5 border-b border-theme flex flex-col xl:flex-row xl:items-center gap-3">
          <ShimmerBox className="h-9.5 flex-1 rounded-xl border border-theme" />
          <div className="flex items-center gap-4 shrink-0">
            <ShimmerText className="h-4 w-28 rounded" />
            <ShimmerText className="h-4 w-20 rounded" />
            <ShimmerBox className="h-9.5 w-28 rounded-xl bg-brand/25" />
          </div>
        </div>

        {/* 2. MASTER-DETAIL SPLIT WORKSPACE (1.58fr : 1fr) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.58fr_1fr] gap-5 xl:gap-6 items-stretch">
          {/* LEFT COLUMN: UNBOXED VIDEO PLAYER */}
          <div className="flex flex-col">
            <div className="aspect-video w-full max-h-[430px] rounded-2xl bg-surface-hover flex items-center justify-center">
              <ShimmerCircle className="w-14 h-14 bg-brand/25" />
            </div>
            <div className="py-2.5 border-b border-theme flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShimmerBox className="w-8 h-8 rounded-lg" />
                <ShimmerCircle className="w-9 h-9 bg-brand/30" />
                <ShimmerBox className="w-8 h-8 rounded-lg" />
              </div>
              <ShimmerText className="h-4 w-32 rounded" />
            </div>
            <div className="pt-3 space-y-2">
              <ShimmerText className="h-4 w-48 rounded-md" />
              <ShimmerText className="h-5 w-3/4 rounded-md" />
            </div>
          </div>

          {/* RIGHT COLUMN: UNBOXED HAIRLINE SUBTITLE & DICTATION DOCK */}
          <div className="lg:border-l border-theme lg:pl-6 flex flex-col min-h-[420px]">
            <div className="h-[42px] border-b border-theme flex items-center gap-6">
              <ShimmerBox className="h-4 w-16 rounded-md bg-brand/25" />
              <ShimmerBox className="h-4 w-24 rounded-md" />
            </div>
            <div className="py-3 divide-y divide-[var(--xp-border)] flex-1 overflow-hidden">
              {[1, 2, 3].map((n) => (
                <div key={n} className="py-3 space-y-2">
                  <ShimmerBox className="h-3.5 w-14 rounded bg-brand/20" />
                  <ShimmerText className="h-4 w-full rounded" />
                  <ShimmerText className="h-3.5 w-4/5 rounded opacity-75" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. UNBOXED 5-COLUMN EDITORIAL LIBRARY */}
        <div className="space-y-4 pt-2 border-t border-theme">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-2 border-b border-theme">
            <div className="flex items-center gap-4">
              <ShimmerText className="h-6 w-36 rounded-md" />
              <ShimmerText className="h-5 w-52 rounded" />
            </div>
            <ShimmerBox className="h-9 w-full lg:w-72 rounded-xl border border-theme" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="space-y-2.5">
                <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
                <ShimmerBox className="h-3 w-28 rounded-full" />
                <ShimmerText className="h-4 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
