import React from "react";

export default function GamesLoading() {
  return (
    <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-16">
      <div className="h-14 border-b border-slate-200/70 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center gap-6 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70" />
        ))}
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6 animate-pulse">
        {/* Open Editorial Hero Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-3 w-40 rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="h-8 w-80 max-w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-[480px] max-w-full rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
          <div className="h-10 w-52 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>

        {/* Hairline 4-Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200/80 dark:border-slate-800">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-6 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>

        {/* Underline Category Filter + Search Bar Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70" />
            ))}
          </div>
          <div className="h-9 w-full sm:w-64 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>

        {/* Clean 3-Col Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-4 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between">
                <div className="h-3.5 w-20 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
