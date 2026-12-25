"use client";
import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

function ProfileWorkspaceHeaderSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme pb-2.5">
      <ShimmerBox className="h-7 w-40 max-w-full rounded-lg" />

      <div className="flex items-center gap-6 shrink-0">
        <ShimmerBox className="h-4 w-16 rounded" />
        <ShimmerBox className="h-4 w-20 rounded" />
        <ShimmerBox className="h-4 w-16 rounded" />
      </div>
    </div>
  );
}

/**
 * 1:1 Unboxed Desk Skeleton matching `app/(dashboard)/profile/page.tsx`.
 */
export function ProfileEditorialSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
        <ProfileWorkspaceHeaderSkeleton />

        {/* Flat Identity Hero */}
        <div className="py-1 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
          <div className="flex items-start justify-between gap-4 min-w-0 flex-1">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <ShimmerCircle size="w-14 h-14 sm:w-16 sm:h-16" className="shrink-0" />
              <div className="space-y-2 min-w-0 flex-1">
                <ShimmerBox className="h-6 w-48 max-w-full rounded-lg" />
                <ShimmerBox className="h-4 w-64 max-w-full rounded" />
              </div>
            </div>
            <ShimmerBox className="h-10 sm:h-9 w-24 rounded-full shrink-0" />
          </div>

          <div className="lg:w-72 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-6 space-y-2 shrink-0">
            <ShimmerBox className="h-4 w-44 rounded" />
            <ShimmerBox className="h-1.5 w-full rounded-full" />
            <ShimmerBox className="h-3.5 w-32 rounded" />
          </div>
        </div>

        {/* Flat 4-Column Metrics Bar */}
        <div className="py-2 border-t border-theme grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)]">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`py-1 flex items-center gap-3 ${
                i === 1 ? "lg:pr-5" : i === 4 ? "lg:pl-5" : "lg:px-5"
              }`}
            >
              <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1">
                <ShimmerBox className="h-5 w-24 rounded" />
                <ShimmerBox className="h-3.5 w-20 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Unboxed Hairline Desk Split (8 / 4) */}
        <div className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 flex flex-col divide-y divide-[var(--xp-border)]">
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3">
              <ShimmerBox className="h-5 w-40 rounded" />
              <ShimmerBox className="h-4 w-72 max-w-full rounded" />
            </div>
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3">
              <ShimmerBox className="h-5 w-32 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                {[1, 2].map((a) => (
                  <div key={a} className="py-3 flex items-start gap-3">
                    <ShimmerBox className="w-9 h-9 rounded-xl shrink-0" />
                    <div className="space-y-2 flex-1">
                      <ShimmerBox className="h-4 w-32 rounded" />
                      <ShimmerBox className="h-1.5 w-full rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-t lg:border-t-0 border-theme px-4 sm:px-6 py-5 sm:py-6 space-y-3">
            <ShimmerBox className="h-5 w-28 rounded" />
            <ShimmerBox className="h-10 w-full rounded" />
            <ShimmerBox className="h-10 w-full rounded" />
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 1:1 Unboxed Ledger Skeleton matching `app/(dashboard)/profile/achievements/page.tsx`.
 */
export function AchievementsPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton className="lg:hidden" showGamificationStats={false} />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
        <ProfileWorkspaceHeaderSkeleton />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme pb-2.5">
          <div className="flex items-center gap-6">
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
          <div className="flex items-center gap-4">
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-16 rounded" />
          </div>
        </div>

        <div className="-mx-3 sm:-mx-6 lg:mx-0 border-b border-theme grid grid-cols-1 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="px-4 sm:px-6 py-5 border-b border-theme md:odd:border-r md:[&:nth-last-child(-n+2)]:border-b-0 flex items-start gap-3.5"
            >
              <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <ShimmerBox className="h-4 w-40 rounded" />
                  <ShimmerBox className="h-4 w-14 rounded" />
                </div>
                <ShimmerBox className="h-3.5 w-full rounded" />
                <ShimmerBox className="h-1.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/**
 * 1:1 Unboxed Desk Skeleton matching `app/(dashboard)/settings/page.tsx`.
 */
export function SettingsPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton className="lg:hidden" showGamificationStats={false} />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <ProfileWorkspaceHeaderSkeleton />

        {/* Unboxed Flush 7/5 Hairline Desk Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 lg:pr-8 divide-y divide-[var(--xp-border)] min-w-0">
            <div className="pb-6 space-y-5">
              <ShimmerBox className="h-5 w-40 rounded" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <ShimmerBox key={i} className="h-10 sm:h-9 rounded-full" />
                ))}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <ShimmerBox key={i} className="h-10 sm:h-9 rounded-full" />
                ))}
              </div>
            </div>

            <div className="pt-5 space-y-4">
              <ShimmerBox className="h-9 w-full rounded" />
              <ShimmerBox className="h-9 w-full rounded" />
            </div>
          </div>

          <div className="lg:col-span-5 mt-6 lg:mt-0 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-8 divide-y divide-[var(--xp-border)] min-w-0">
            <div className="pb-6 space-y-4">
              <ShimmerBox className="h-5 w-24 rounded" />
              <div className="grid grid-cols-3 gap-2">
                <ShimmerBox className="h-9 rounded-lg" />
                <ShimmerBox className="h-9 rounded-lg" />
                <ShimmerBox className="h-9 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((idx) => (
                  <ShimmerBox key={idx} className="h-9 rounded-lg" />
                ))}
              </div>
            </div>

            <div className="py-5 divide-y divide-[var(--xp-border)]">
              <ShimmerBox className="h-5 w-32 rounded mb-3" />
              {[1, 2, 3].map((t) => (
                <div key={t} className="py-3 flex items-center justify-between gap-4">
                  <ShimmerBox className="h-4 w-36 rounded" />
                  <ShimmerBox className="h-6 w-11 rounded-full shrink-0" />
                </div>
              ))}
            </div>

            <div className="pt-5 space-y-3">
              <ShimmerBox className="h-4 w-48 rounded" />
              <div className="flex gap-2.5">
                <ShimmerBox className="h-10 sm:h-9 w-32 rounded-full" />
                <ShimmerBox className="h-10 sm:h-9 w-24 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
