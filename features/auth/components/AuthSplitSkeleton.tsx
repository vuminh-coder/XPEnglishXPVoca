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
    <div className="min-h-screen overflow-x-hidden text-main flex flex-col justify-between bg-canvas relative w-full font-sans antialiased select-none">
      {/* Header Bar Skeleton */}
      <header className="w-full h-14 px-4 sm:px-6 lg:px-10 flex justify-between items-center bg-navbar border-b border-theme sticky top-0 z-30">
        <div className="h-6 w-40 rounded-lg bg-canvas-subtle animate-pulse" />
        <div className="flex items-center gap-2.5">
          <div className="h-4 w-32 rounded bg-surface-hover animate-pulse" />
          <div className="w-8 h-8 rounded-xl bg-surface border border-theme animate-pulse" />
        </div>
      </header>

      {/* Main Content Unboxed 2-Column Skeleton */}
      <main className="flex-1 flex flex-col justify-center items-center px-5 py-7 sm:px-8 lg:py-10 w-full max-w-6xl mx-auto z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column Skeleton (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10">
            <div className="h-3.5 w-48 rounded bg-brand/20 animate-pulse" />

            <div className="space-y-3 w-full">
              <div className="h-9 w-3/4 rounded-xl bg-canvas-subtle animate-pulse" />
              <div className="h-9 w-4/5 rounded-xl bg-brand/20 animate-pulse" />
              <div className="h-4 w-full max-w-md rounded-md bg-surface-hover animate-pulse" />
            </div>

            <div className="w-full max-w-lg pt-6 border-t border-theme grid grid-cols-2 gap-x-8 gap-y-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-start gap-3 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-canvas-subtle shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-28 rounded bg-canvas-subtle" />
                    <div className="h-3 w-20 rounded bg-surface-hover" />
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full max-w-lg pt-5 border-t border-theme flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((a) => (
                    <div
                      key={a}
                      className="w-7 h-7 rounded-full bg-canvas-subtle ring-2 ring-[var(--color-background)]"
                    />
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="h-3.5 w-24 rounded bg-canvas-subtle" />
                  <div className="h-3 w-36 rounded bg-surface-hover" />
                </div>
              </div>
              <div className="h-4 w-14 rounded bg-amber-500/15" />
            </div>
          </div>

          {/* Right Column Auth Sheet Skeleton */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-theme lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[400px] animate-pulse">
              <div className="mb-6 space-y-2">
                <div className={`h-8 ${titleWidthClass} rounded-xl bg-canvas-subtle`} />
                <div className="h-4 w-64 rounded-md bg-surface-hover" />
              </div>

              {fieldCount !== 1 && (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="h-11 rounded-xl bg-surface border border-theme" />
                    <div className="h-11 rounded-xl bg-surface border border-theme" />
                  </div>

                  <div className="flex items-center gap-3 my-4">
                    <div className="h-px flex-1 bg-theme" />
                    <div className="h-2.5 w-24 rounded bg-surface-hover" />
                    <div className="h-px flex-1 bg-theme" />
                  </div>
                </>
              )}

              <div className="space-y-3.5">
                {fields.map((idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="h-3 w-28 rounded bg-canvas-subtle" />
                    <div className="h-11 w-full rounded-xl bg-surface-input border border-theme" />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="h-4 w-32 rounded bg-surface-hover" />
                {fieldCount === 2 && <div className="h-4 w-24 rounded bg-surface-hover" />}
              </div>

              <div className="w-full h-11 mt-5 bg-brand/30 rounded-xl" />

              <div className="h-4 w-44 mx-auto rounded-md bg-surface-hover mt-5" />

              <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-200/80 dark:bg-emerald-950" />
                <div className="h-3 w-52 rounded bg-surface-hover" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hairline Footer Skeleton */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-theme bg-navbar animate-pulse">
        <div className="h-4 w-36 rounded bg-canvas-subtle hidden sm:block" />
        <div className="h-4 w-56 rounded bg-surface-hover" />
      </footer>
    </div>
  );
}
