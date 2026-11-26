"use client";
import React from "react";

interface AuthSplitSkeletonProps {
  fieldCount: 1 | 2 | 4;
  titleWidthClass?: string;
}

/**
 * Shared 1:1 loading skeleton for unboxed Forgot Password (1 field), Login (2 fields), and Register (4 fields) pages.
 */
export function AuthSplitSkeleton({
  fieldCount,
  titleWidthClass = "w-36",
}: AuthSplitSkeletonProps) {
  const fields = Array.from({ length: fieldCount }, (_, idx) => idx);

  return (
    <div className="min-h-screen overflow-x-hidden text-slate-800 dark:text-slate-200 flex flex-col justify-between bg-[#fffefb] dark:bg-[#05070b] relative w-full font-sans antialiased select-none">
      {/* Header Bar Skeleton */}
      <header className="w-full h-14 px-4 sm:px-6 lg:px-10 flex justify-between items-center bg-[#fffefb]/90 dark:bg-[#05070b]/90 border-b border-slate-200/75 dark:border-slate-800/75 sticky top-0 z-30">
        <div className="h-6 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-4 w-32 rounded bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
      </header>

      {/* Main Content Unboxed 2-Column Skeleton */}
      <main className="flex-1 flex flex-col justify-center items-center px-5 py-7 sm:px-8 lg:py-10 w-full max-w-6xl mx-auto z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column Skeleton (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10">
            <div className="h-3.5 w-48 rounded bg-blue-500/15 dark:bg-sky-500/20 animate-pulse" />

            <div className="space-y-3 w-full">
              <div className="h-9 w-3/4 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-9 w-4/5 rounded-xl bg-blue-500/15 dark:bg-sky-500/20 animate-pulse" />
              <div className="h-4 w-full max-w-md rounded-md bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
            </div>

            <div className="w-full max-w-lg pt-6 border-t border-slate-200/75 dark:border-slate-800/75 grid grid-cols-2 gap-x-8 gap-y-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-start gap-3 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/60" />
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full max-w-lg pt-5 border-t border-slate-200/75 dark:border-slate-800/75 flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((a) => (
                    <div
                      key={a}
                      className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 ring-2 ring-[#fffefb] dark:ring-[#05070b]"
                    />
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-36 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
              <div className="h-4 w-14 rounded bg-amber-500/15" />
            </div>
          </div>

          {/* Right Column Auth Sheet Skeleton */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-slate-200/75 dark:lg:border-slate-800/75 lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[400px] animate-pulse">
              <div className="mb-6 space-y-2">
                <div className={`h-8 ${titleWidthClass} rounded-xl bg-slate-200 dark:bg-slate-800`} />
                <div className="h-4 w-64 rounded-md bg-slate-100 dark:bg-slate-800/60" />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="h-11 rounded-xl bg-white dark:bg-[#0c0e12] border border-slate-200/90 dark:border-slate-800" />
                <div className="h-11 rounded-xl bg-white dark:bg-[#0c0e12] border border-slate-200/90 dark:border-slate-800" />
              </div>

              <div className="flex items-center gap-3 my-4">
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
                <div className="h-2.5 w-24 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
              </div>

              <div className="space-y-3.5">
                {fields.map((idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-11 w-full rounded-xl bg-white dark:bg-[#0c0e12] border border-slate-200/90 dark:border-slate-800" />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800/60" />
                {fieldCount === 2 && <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800/60" />}
              </div>

              <div className="w-full h-11 mt-5 bg-[#0059bb]/30 dark:bg-blue-600/30 rounded-xl" />

              <div className="h-4 w-44 mx-auto rounded-md bg-slate-100 dark:bg-slate-800/60 mt-5" />

              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/75 flex items-center justify-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-200/80 dark:bg-emerald-950" />
                <div className="h-3 w-52 rounded bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hairline Footer Skeleton */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-slate-200/75 dark:border-slate-800/75 bg-[#fffefb]/90 dark:bg-[#05070b]/90 animate-pulse">
        <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800 hidden sm:block" />
        <div className="h-4 w-56 rounded bg-slate-100 dark:bg-slate-800/60" />
      </footer>
    </div>
  );
}
