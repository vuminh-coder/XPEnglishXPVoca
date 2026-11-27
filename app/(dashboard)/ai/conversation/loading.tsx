"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function AiConversationLoading() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE APP TOP HEADER SKELETON (< 1024px) */}
      <div className="lg:hidden w-full h-14 bg-surface/95 border-b border-theme px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 shadow-2xs">
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-9 w-9 rounded-xl" />
          <ShimmerBox className="h-7 w-28 rounded-xl opacity-80" />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <ShimmerBox className="h-8 w-18 rounded-lg" />
          <ShimmerBox className="w-8.5 h-8.5 rounded-full shrink-0" />
        </div>
      </div>

      {/* 2. BORDERLESS CHAT CANVAS + SLIM RIGHT UTILITY RAIL SKELETON */}
      <div className="flex-1 w-full flex flex-col min-h-0 overflow-hidden pb-[50px] md:pb-0">
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          {/* CỘT TRÁI: BORDERLESS CHAT CANVAS */}
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas overflow-hidden">
            {/* Flat Sticky Top Bar Skeleton */}
            <div className="hidden lg:flex border-b border-theme px-6 py-2.5 items-center justify-between gap-2 shrink-0 bg-surface">
              <div className="flex items-center gap-1.5">
                <ShimmerBox className="h-8.5 w-36 rounded-xl" />
                <ShimmerBox className="h-8.5 w-20 rounded-xl" />
                <ShimmerBox className="h-8.5 w-16 rounded-xl" />
                <ShimmerBox className="h-8.5 w-22 rounded-xl" />
              </div>
              <div className="flex items-center gap-2">
                <ShimmerBox className="h-8.5 w-20 rounded-lg" />
                <ShimmerBox className="h-8.5 w-20 rounded-lg" />
                <ShimmerBox className="h-9 w-26 rounded-xl !bg-emerald-600/35 border-b-[3px] border-emerald-800/30" />
              </div>
            </div>

            {/* Mobile Header Skeleton */}
            <div className="flex lg:hidden flex-col gap-1.5 border-b border-theme px-3 py-2 bg-surface shrink-0">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-7 w-32 rounded-lg" />
                <ShimmerBox className="h-7 w-24 rounded-lg" />
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <ShimmerBox className="h-7 w-24 rounded-lg" />
                  <ShimmerBox className="h-7 w-24 rounded-lg !bg-emerald-500/20" />
                </div>
                <ShimmerBox className="h-7 w-20 rounded-lg" />
              </div>
            </div>

            {/* Centered Reading Stream Skeleton */}
            <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6">
              <div className="w-full max-w-3xl mx-auto flex flex-col justify-center min-h-full py-5 sm:py-7">
                <div className="mb-5 pb-4 border-b border-theme flex items-center justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <ShimmerBox className="h-3 w-48 rounded-md opacity-75" />
                    <ShimmerBox className="h-7 w-56 rounded-lg" />
                    <ShimmerBox className="h-4 w-72 max-w-full rounded-md" />
                  </div>
                  <ShimmerBox className="hidden sm:block h-8 w-36 rounded-full border border-theme" />
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3 justify-start">
                  <ShimmerBox className="w-8 h-8 rounded-full opacity-80 shrink-0 mt-0.5" />
                  <div className="space-y-2 max-w-[90%] sm:max-w-[82%] w-full">
                    <div className="p-3.5 sm:p-4 rounded-2xl rounded-tl-xs bg-surface border border-theme space-y-2 shadow-2xs max-w-xl">
                      <ShimmerBox className="h-3.5 w-full rounded-md" />
                      <ShimmerBox className="h-3.5 w-4/5 rounded-md" />
                    </div>
                    <div className="flex items-center gap-3 px-1">
                      <ShimmerBox className="h-3 w-16 rounded-md" />
                      <ShimmerBox className="h-3 w-20 rounded-md" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Pill Dock Skeleton */}
            <div className="px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 bg-gradient-to-t from-[var(--xp-canvas)] via-[var(--xp-canvas)]/95 to-transparent shrink-0">
              <div className="w-full max-w-3xl mx-auto space-y-2">
                <div className="flex items-center gap-2 overflow-hidden px-0.5 py-0.5">
                  <ShimmerBox className="h-4 w-12 rounded" />
                  <ShimmerBox className="h-7 w-40 rounded-full" />
                  <ShimmerBox className="h-7 w-24 rounded-full" />
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface border border-theme shadow-sm">
                  <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl opacity-80 shrink-0" />
                  <ShimmerBox className="h-9 flex-1 rounded-xl" />
                  <ShimmerBox className="h-9 sm:h-10 w-20 rounded-xl opacity-80 shrink-0" />
                </div>
              </div>
            </div>
          </section>

          {/* CỘT PHẢI: SLIM BORDERLESS UTILITY RAIL */}
          <aside className="hidden lg:flex lg:flex-col w-[288px] xl:w-[304px] shrink-0 border-l border-theme bg-surface px-4 py-4 space-y-5 overflow-hidden">
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-theme">
                <ShimmerBox className="h-3.5 w-32 rounded" />
                <ShimmerBox className="h-3.5 w-8 rounded" />
              </div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="px-2 py-2 flex items-center gap-2.5">
                  <ShimmerBox className="w-4 h-4 rounded-full shrink-0" />
                  <ShimmerBox className="h-3.5 w-44 rounded" />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-theme space-y-2">
              <ShimmerBox className="h-3.5 w-32 rounded" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="px-2 py-2 flex items-center justify-between">
                  <div className="space-y-1">
                    <ShimmerBox className="h-3.5 w-20 rounded" />
                    <ShimmerBox className="h-3 w-28 rounded" />
                  </div>
                  <ShimmerBox className="w-4 h-4 rounded" />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              {[1, 2].map((i) => (
                <ShimmerBox key={i} className="h-10 w-full rounded-r-lg !bg-amber-500/10" />
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
