"use client";

import React from "react";

export default function VocabDetailLoading() {
  return (
    <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 flex flex-col animate-pulse">
      {/* Mobile-only Header Skeleton */}
      <div className="lg:hidden w-full h-14 border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
        <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
      </div>

      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-5 pb-10 space-y-5">
        {/* Compact Horizontal Hero Skeleton (Tabs Right-Aligned Beside Title) */}
        <div className="space-y-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
          <div className="hidden lg:flex items-center justify-between">
            <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3 w-44 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-6 w-60 rounded bg-slate-300 dark:bg-slate-700" />
                <div className="h-3.5 w-72 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <div className="h-5 w-20 rounded bg-sky-500/20" />
              <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </div>

        {/* 8/12 Flashcard Stage + 4/12 Right Rail Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-2">
                <div className="h-7 w-16 rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div className="h-7 w-7 rounded-lg bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>

            <div className="w-full min-h-[290px] sm:min-h-[330px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 flex flex-col items-center justify-center gap-4">
              <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-10 w-48 rounded-lg bg-slate-300 dark:bg-slate-700" />
              <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-9 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="h-9 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-9 w-36 rounded-lg bg-sky-500/20" />
              <div className="h-9 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 space-y-5">
            <div className="w-full aspect-[4/3] rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2.5 pt-2">
              <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-9 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-9 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
