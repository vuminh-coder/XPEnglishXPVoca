"use client";
import React from "react";

/**
 * 1:1 Zero-CLS Unboxed Two-Column Editorial Skeleton matching app/(dashboard)/onboarding/page.tsx.
 */
export default function OnboardingLoading() {
  return (
    <div
      className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] w-full pb-24 sm:pb-12 animate-pulse font-sans"
      aria-busy="true"
      aria-label="Đang tải bài đánh giá năng lực..."
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 sm:pt-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="space-y-2">
            <div className="h-3.5 w-32 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-7 w-72 max-w-full rounded-lg bg-slate-300 dark:bg-slate-700" />
          </div>
          <div className="flex gap-4">
            <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div className="h-4 w-44 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-7 w-3/4 rounded-lg bg-slate-300 dark:bg-slate-700" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-13 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800"
                />
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="h-10 w-28 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-10 w-40 rounded-xl bg-[#0059bb]/30 dark:bg-sky-500/30" />
            </div>
          </div>

          <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-7 space-y-4">
            <div className="h-4 w-full rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div key={idx} className="h-9 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
