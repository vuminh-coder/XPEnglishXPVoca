"use client";
import React from "react";

function ShimmerBox({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 rounded-lg before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    />
  );
}

export default function AiConversationLoading() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f8fafc] dark:bg-slate-950 flex flex-col font-sans select-none">
      {/* 1. MOBILE APP TOP HEADER SKELETON (< 1024px) */}
      <div className="lg:hidden w-full h-14 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 shadow-2xs">
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-9 w-9 rounded-xl" />
          <ShimmerBox className="h-7 w-28 rounded-xl !bg-[#0059bb]/15 dark:!bg-sky-500/25" />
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
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-[#f8fafc] dark:bg-slate-950 overflow-hidden">
            {/* Flat Sticky Top Bar Skeleton */}
            <div className="hidden lg:flex border-b border-slate-200/80 dark:border-slate-800/80 px-6 py-2.5 items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900">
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
            <div className="flex lg:hidden flex-col gap-1.5 border-b border-slate-200/80 dark:border-slate-800 px-3 py-2 bg-white dark:bg-slate-900 shrink-0">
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
                <div className="mb-5 pb-4 border-b border-slate-200/75 dark:border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <ShimmerBox className="h-3 w-48 rounded-md !bg-[#0059bb]/20" />
                    <ShimmerBox className="h-7 w-56 rounded-lg" />
                    <ShimmerBox className="h-4 w-72 max-w-full rounded-md" />
                  </div>
                  <ShimmerBox className="hidden sm:block h-8 w-36 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80" />
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3 justify-start">
                  <ShimmerBox className="w-8 h-8 rounded-full !bg-[#0059bb]/20 dark:!bg-sky-400/20 shrink-0 mt-0.5" />
                  <div className="space-y-2 max-w-[90%] sm:max-w-[82%] w-full">
                    <div className="p-3.5 sm:p-4 rounded-2xl rounded-tl-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2 shadow-2xs max-w-xl">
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
            <div className="px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 bg-gradient-to-t from-[#f8fafc] via-[#f8fafc]/95 to-transparent dark:from-slate-950 dark:via-slate-950/95 shrink-0">
              <div className="w-full max-w-3xl mx-auto space-y-2">
                <div className="flex items-center gap-2 overflow-hidden px-0.5 py-0.5">
                  <ShimmerBox className="h-4 w-12 rounded" />
                  <ShimmerBox className="h-7 w-40 rounded-full" />
                  <ShimmerBox className="h-7 w-24 rounded-full" />
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
                  <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl !bg-[#0059bb]/30 border-b-[3px] border-[#003b7e]/30 shrink-0" />
                  <ShimmerBox className="h-9 flex-1 rounded-xl bg-slate-100/70 dark:bg-slate-800/50" />
                  <ShimmerBox className="h-9 sm:h-10 w-20 rounded-xl !bg-[#0059bb]/25 border-b-[3px] border-[#003b7e]/20 shrink-0" />
                </div>
              </div>
            </div>
          </section>

          {/* CỘT PHẢI: SLIM BORDERLESS UTILITY RAIL */}
          <aside className="hidden lg:flex lg:flex-col w-[288px] xl:w-[304px] shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 px-4 py-4 space-y-5 overflow-hidden">
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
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

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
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
