"use client";
import React from "react";

/**
 * High-End Shimmer Skeleton Box helper for AI Voice Tutor
 */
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

export default function AiTutorLoading() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f8fafc] dark:bg-slate-950 flex flex-col font-sans select-none">
      {/* 1. APP TOP HEADER SKELETON (MOBILE ONLY < 1024px) */}
      <div className="lg:hidden w-full h-14 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
        <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
        <ShimmerBox className="h-7 w-28 rounded-lg" />
        <div className="flex items-center gap-1.5 shrink-0">
          <ShimmerBox className="w-18 h-8 rounded-lg" />
          <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
        </div>
      </div>

      {/* 2. BORDERLESS CHAT CANVAS + RIGHT UTILITY RAIL SKELETON (1:1 GEOMETRY) */}
      <div className="flex-1 w-full flex flex-col min-h-0 overflow-hidden pb-[50px] md:pb-0">
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          {/* CỘT TRÁI: BORDERLESS CHAT CANVAS SKELETON */}
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-[#f8fafc] dark:bg-slate-950 relative overflow-hidden">
            {/* Flat Sticky Canvas Header Skeleton */}
            <div className="border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 bg-white/95 dark:bg-slate-900/95">
              <div className="flex items-center gap-2.5">
                <ShimmerBox className="w-8 h-8 rounded-full !bg-[#0059bb]/15 shrink-0" />
                <div className="space-y-1">
                  <ShimmerBox className="h-4 w-24 rounded-md" />
                  <ShimmerBox className="h-3 w-36 rounded-md" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <ShimmerBox className="hidden lg:block h-8 sm:h-9 w-20 rounded-xl" />
                <ShimmerBox className="h-8 sm:h-9 w-26 rounded-xl !bg-emerald-600/35 border-b-[3px] border-emerald-800/30" />
                <ShimmerBox className="h-8 sm:h-9 w-24 rounded-xl !bg-[#0059bb]/30 border-b-[3px] border-[#003b7e]/30" />
              </div>
            </div>

            {/* Centered Reading Stream Skeleton */}
            <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6">
              <div className="w-full max-w-3xl mx-auto flex flex-col justify-center min-h-full py-5 sm:py-7">
                {/* Turn-0 Greeting Header Skeleton */}
                <div className="mb-5 pb-4 border-b border-slate-200/75 dark:border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <ShimmerBox className="h-3 w-44 rounded-md !bg-[#0059bb]/20" />
                    <ShimmerBox className="h-7 w-64 rounded-lg" />
                    <ShimmerBox className="h-4 w-80 max-w-full rounded-md" />
                  </div>
                  <ShimmerBox className="hidden sm:block h-8 w-32 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80" />
                </div>

                {/* AI Welcome Message Bubble */}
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

            {/* Single-Layer Floating Pill Composer Dock + Inline Suggestion Strip Skeleton */}
            <div className="px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 bg-gradient-to-t from-[#f8fafc] via-[#f8fafc]/95 to-transparent dark:from-slate-950 dark:via-slate-950/95 shrink-0">
              <div className="w-full max-w-3xl mx-auto space-y-2">
                <div className="flex items-center gap-2 overflow-hidden px-0.5 py-0.5">
                  <ShimmerBox className="h-5 w-14 rounded-md !bg-[#0059bb]/20 shrink-0" />
                  <ShimmerBox className="h-6 w-44 rounded-full bg-white dark:bg-slate-900 shrink-0" />
                  <ShimmerBox className="h-6 w-48 rounded-full bg-white dark:bg-slate-900 shrink-0 hidden sm:block" />
                  <ShimmerBox className="h-5 w-16 rounded-full shrink-0" />
                  <ShimmerBox className="h-5 w-16 rounded-full shrink-0 hidden md:block" />
                </div>
                <div className="flex items-center gap-2 p-1.5 sm:p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md">
                  <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-full !bg-[#0059bb]/30 dark:!bg-[#0059bb]/40 border-b-[3px] border-[#003b7e]/30 shrink-0" />
                  <ShimmerBox className="h-5 flex-1 rounded-md" />
                  <ShimmerBox className="h-9 sm:h-10 w-18 sm:w-20 rounded-xl !bg-[#0059bb]/25 border-b-[2px] border-[#003b7e]/20 shrink-0" />
                </div>
                <div className="hidden sm:flex justify-center mt-1.5">
                  <ShimmerBox className="h-3 w-80 rounded-md" />
                </div>
              </div>
            </div>
          </section>

          {/* CỘT PHẢI: UTILITY STUDIO RAIL SKELETON (3 NHÓM GỌN GÀNG, BỎ KHỐI LỒNG) */}
          <aside className="hidden lg:flex lg:w-[288px] xl:w-[304px] shrink-0 flex-col h-full min-h-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 overflow-y-auto p-4 xl:p-5 gap-6">
            {/* 1. Gia sư AI & Speed */}
            <div className="space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2 pb-0.5">
                <ShimmerBox className="h-4 w-20 rounded-md !bg-[#0059bb]/20" />
                <ShimmerBox className="h-6 w-22 rounded-lg" />
              </div>

              <div className="space-y-1">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`w-full px-2.5 py-2.5 rounded-xl flex items-center justify-between gap-2 ${
                      idx === 1 ? "bg-blue-50/90 dark:bg-blue-950/40" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <ShimmerBox className="w-8 h-8 rounded-full shrink-0" />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <ShimmerBox className="h-3.5 w-28 rounded-md" />
                        <ShimmerBox className="h-3 w-36 rounded-md" />
                      </div>
                    </div>
                    {idx === 1 && <ShimmerBox className="w-4 h-4 rounded-full !bg-[#0059bb]/30 shrink-0" />}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Từ vựng theo ngữ cảnh (Borderless rows) */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-3.5 w-32 rounded-md !bg-[#0059bb]/20" />
                <ShimmerBox className="h-3 w-16 rounded-md" />
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {[1, 2, 3].map((idx) => (
                  <div key={idx} className="py-2.5 px-1.5 flex items-center justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-0">
                      <ShimmerBox className="h-3.5 w-20 rounded-md" />
                      <ShimmerBox className="h-3 w-28 rounded-md" />
                    </div>
                    <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Mẫu câu mở đầu (Left-accent borderless rows) */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-3.5 w-28 rounded-md !bg-amber-500/20" />
                <ShimmerBox className="h-3 w-16 rounded-md" />
              </div>

              <div className="space-y-2">
                {[1, 2].map((idx) => (
                  <div key={idx} className="border-l-2 border-amber-400/60 pl-2.5 pr-1 py-2 flex items-center justify-between gap-2">
                    <ShimmerBox className="h-3.5 w-44 rounded-md" />
                    <ShimmerBox className="w-4 h-4 rounded-md !bg-amber-500/30 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
