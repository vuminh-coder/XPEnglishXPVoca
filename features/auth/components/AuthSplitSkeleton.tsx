"use client";
import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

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
  const isForgotPassword = fieldCount === 1;
  const isRegister = fieldCount === 4;

  return (
    <div className="min-h-screen overflow-x-hidden text-main flex flex-col justify-between bg-canvas relative w-full font-sans antialiased select-none">
      {/* Header Bar Skeleton (Inline Globe Language Switcher only, no stale boxed button) */}
      <header className="w-full h-14 px-4 sm:px-6 lg:px-10 flex justify-between items-center bg-navbar border-b border-theme sticky top-0 z-30">
        <ShimmerBox className="h-6 w-40 rounded-lg" />
        <div className="flex items-center gap-2">
          <ShimmerCircle size="w-3.5 h-3.5" />
          <ShimmerBox className="h-4 w-32 rounded" />
        </div>
      </header>

      {/* Main Content Unboxed 2-Column Skeleton */}
      <main className="flex-1 flex flex-col justify-center items-center px-5 py-7 sm:px-8 lg:py-10 w-full max-w-6xl mx-auto z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column Skeleton (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10">
            <ShimmerBox className="h-3.5 w-48 rounded bg-brand/20" />

            <div className="space-y-3 w-full">
              <ShimmerBox className="h-9 w-3/4 rounded-xl" />
              <ShimmerBox className="h-9 w-4/5 rounded-xl bg-brand/20" />
              <ShimmerBox className="h-4 w-full max-w-md rounded-md" />
            </div>

            <div className="w-full max-w-lg pt-6 border-t border-theme grid grid-cols-2 gap-x-8 gap-y-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-start gap-3">
                  <ShimmerBox className="w-9 h-9 rounded-xl shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBox className="h-4 w-28 rounded" />
                    <ShimmerBox className="h-3 w-20 rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full max-w-lg pt-5 border-t border-theme flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((a) => (
                    <ShimmerCircle
                      key={a}
                      size="w-7 h-7"
                      className="ring-2 ring-[var(--color-background)]"
                    />
                  ))}
                </div>
                <div className="space-y-1">
                  <ShimmerBox className="h-3.5 w-24 rounded" />
                  <ShimmerBox className="h-3 w-36 rounded" />
                </div>
              </div>
              <ShimmerBox className="h-4 w-14 rounded bg-amber-500/15" />
            </div>
          </div>

          {/* Right Column Auth Sheet Skeleton */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-theme lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[400px]">
              <div className={`${isForgotPassword || isRegister ? "mb-5" : "mb-6"} space-y-2`}>
                <ShimmerBox className={`h-8 ${titleWidthClass} rounded-xl`} />
                <ShimmerBox className="h-4 w-64 rounded-md" />
              </div>

              {!isForgotPassword && (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <ShimmerBox className="h-11 rounded-xl bg-surface border border-theme" />
                    <ShimmerBox className="h-11 rounded-xl bg-surface border border-theme" />
                  </div>

                  <div className="flex items-center gap-3 my-4">
                    <div className="h-px flex-1 bg-theme" />
                    <ShimmerBox className="h-2.5 w-24 rounded" />
                    <div className="h-px flex-1 bg-theme" />
                  </div>
                </>
              )}

              <div className="space-y-4">
                {fields.map((idx) => (
                  <div key={idx} className="space-y-1.5">
                    <ShimmerBox className="h-3 w-28 rounded" />
                    <ShimmerBox className="h-11 w-full rounded-xl bg-surface-input border border-theme" />
                  </div>
                ))}

                {/* Login Remember/Forgot OR Register 2-line Terms Checkbox (omitted on Forgot Password request mode) */}
                {!isForgotPassword && (
                  isRegister ? (
                    <div className="flex items-start gap-2.5 pt-1">
                      <ShimmerBox className="w-4 h-4 rounded shrink-0 mt-0.5" />
                      <div className="flex-1 space-y-1.5">
                        <ShimmerBox className="h-3.5 w-full rounded" />
                        <ShimmerBox className="h-3.5 w-3/4 rounded" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <ShimmerBox className="h-4 w-32 rounded" />
                      <ShimmerBox className="h-4 w-24 rounded" />
                    </div>
                  )
                )}

                <ShimmerBox className="w-full h-11 mt-2 bg-brand/30 rounded-xl" />

                {isForgotPassword && (
                  <div className="pt-1 flex justify-center">
                    <ShimmerBox className="h-4 w-40 rounded" />
                  </div>
                )}
              </div>

              <ShimmerBox className="h-4 w-44 mx-auto rounded-md mt-5" />

              <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2">
                <ShimmerCircle size="w-3.5 h-3.5" className="bg-emerald-200/80 dark:bg-emerald-950" />
                <ShimmerBox className="h-3 w-52 rounded" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hairline Footer Skeleton */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-theme bg-navbar backdrop-blur-md">
        <ShimmerBox className="h-4 w-36 rounded hidden sm:block" />
        <ShimmerBox className="h-4 w-56 rounded" />
      </footer>
    </div>
  );
}
