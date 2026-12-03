"use client";
import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * 1:1 Unboxed Editorial Skeleton matching `app/(dashboard)/profile/page.tsx` across Hero, Metrics,
 * Left Skills & Achievements (3 tabs + 8 unboxed border-b items), and Right Inventory / Progression / QuickLinks.
 */
export function ProfileEditorialSkeleton() {
  return (
    <div className="min-h-screen bg-canvas pb-20 font-sans select-none antialiased">
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-16", "w-20", "w-20"]}
        mobileCustomSearchIcon={true}
        rightDesktopExtraWidths={["w-20"]}
        rightDesktopCtaWidth="w-28"
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Hero Strip */}
        <div className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <ShimmerBox className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl shrink-0" />
            <div className="space-y-2.5 min-w-0 flex-1">
              <ShimmerBox className="h-7 w-40 sm:w-52 max-w-full rounded-lg" />
              <ShimmerBox className="h-4 w-44 sm:w-64 max-w-full rounded" />
              <ShimmerBox className="h-4 w-32 sm:w-48 max-w-full rounded" />
            </div>
          </div>
          <div className="lg:w-72 space-y-2">
            <ShimmerBox className="h-3.5 w-36 rounded" />
            <ShimmerBox className="h-2 w-full rounded-full" />
          </div>
        </div>

        {/* 4-column unboxed metric strip (`lg:divide-x`) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] pb-6 border-b border-theme">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`space-y-2 ${
                i === 1 ? "lg:pr-6" : i === 4 ? "lg:pl-6" : "lg:px-6"
              }`}
            >
              <ShimmerBox className="h-3.5 w-24 rounded" />
              <ShimmerBox className="h-7 w-28 rounded" />
              <ShimmerBox className="h-3 w-32 rounded" />
            </div>
          ))}
        </div>

        {/* Asymmetric 8 / 4 Editorial Grid (Unboxed Sections) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Primary Column: Unboxed Skill Breakdown (5 rows) + Unboxed Achievements (3 tabs + 8 items) */}
          <div className="lg:col-span-8 space-y-10 min-w-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <ShimmerBox className="h-5 w-44 rounded" />
                <ShimmerBox className="h-4 w-24 rounded" />
              </div>
              <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
                {[1, 2, 3, 4, 5].map((r) => (
                  <div key={r} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
                      <ShimmerBox className="h-4 w-28 rounded" />
                    </div>
                    <ShimmerBox className="h-2 flex-1 max-w-xs rounded-full" />
                    <ShimmerBox className="h-4 w-12 rounded shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme pb-2.5">
                <ShimmerBox className="h-5 w-40 rounded" />
                <div className="flex items-center gap-5">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-16 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((a) => (
                  <div key={a} className="py-4 border-b border-theme flex items-start gap-3.5">
                    <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <ShimmerBox className="h-4 w-36 rounded" />
                      <ShimmerBox className="h-3 w-full rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Column: Unboxed Inventory + Title Progression + QuickLinks */}
          <div className="lg:col-span-4 space-y-7 min-w-0">
            <div className="pb-6 border-b border-theme space-y-3">
              <ShimmerBox className="h-5 w-36 rounded" />
              <div className="divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
                      <ShimmerBox className="h-3.5 w-28 rounded" />
                    </div>
                    <ShimmerBox className="h-7 w-16 rounded-lg" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pb-6 border-b border-theme space-y-3">
              <ShimmerBox className="h-5 w-40 rounded" />
              {[1, 2, 3, 4].map((t) => (
                <div key={t} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2.5">
                    <ShimmerCircle size="w-6 h-6" />
                    <ShimmerBox className="h-3.5 w-28 rounded" />
                  </div>
                  <ShimmerBox className="h-3.5 w-14 rounded" />
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <ShimmerBox className="h-5 w-32 rounded" />
              <div className="divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((q) => (
                  <div key={q} className="py-2.5 flex items-center justify-between">
                    <ShimmerBox className="h-3.5 w-36 rounded" />
                    <ShimmerBox className="h-3.5 w-4 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 1:1 Unboxed Achievements Skeleton matching `app/(dashboard)/profile/achievements/page.tsx`
 * (Header + 3 metrics + 3 status tabs + 6 category filter chips + 3-col unboxed border-b grid).
 */
export function AchievementsPageSkeleton() {
  return (
    <div className="min-h-screen bg-canvas pb-20 font-sans select-none antialiased">
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-16", "w-20", "w-20"]}
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-7">
        {/* Editorial Header + Back Link + 3 Summary Metrics */}
        <div className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <ShimmerBox className="h-3.5 w-28 rounded" />
            <ShimmerBox className="h-8 w-64 rounded-lg" />
            <ShimmerBox className="h-4 w-80 max-w-full rounded" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <ShimmerBox className="h-12 w-24 rounded-lg" />
            <ShimmerBox className="h-12 w-20 rounded-lg" />
            <ShimmerBox className="h-12 w-24 rounded-lg" />
          </div>
        </div>

        {/* 3 Status Underline Tabs + 6 Category Chips */}
        <div className="space-y-4">
          <div className="flex gap-6 border-b border-theme pb-3">
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-24 rounded" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[28, 20, 24, 22, 28, 20].map((w, idx) => (
              <ShimmerBox key={idx} className={`h-8 w-${w} rounded-full`} />
            ))}
          </div>
        </div>

        {/* Unboxed 3-Column Grid (border-b items, gap-x-10) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <div key={i} className="py-5 border-b border-theme flex items-start gap-4">
              <ShimmerBox className="w-11 h-11 rounded-xl shrink-0" />
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <ShimmerBox className="h-4 w-36 rounded" />
                  <ShimmerBox className="h-4 w-12 rounded-full" />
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
 * 1:1 Unboxed Settings Skeleton matching `app/(dashboard)/settings/page.tsx`
 * (Left form fields + study goal selects; Right preferences + 8-card theme grid + Account/Cache actions).
 */
export function SettingsPageSkeleton() {
  return (
    <div className="min-h-screen bg-canvas pb-20 font-sans select-none antialiased">
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-16", "w-20", "w-20"]}
        rightDesktopCtaWidth="w-28"
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-5 border-b border-theme space-y-2">
          <ShimmerBox className="h-7 w-72 max-w-full rounded-lg" />
          <ShimmerBox className="h-4 w-96 max-w-full rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (7/12): Profile Inputs + 2-col Study Goal */}
          <div className="lg:col-span-7 space-y-8">
            <div className="pb-8 border-b border-theme space-y-4">
              <ShimmerBox className="h-5 w-40 rounded" />
              {[1, 2, 3].map((f) => (
                <div key={f} className="space-y-1.5">
                  <ShimmerBox className="h-3.5 w-28 rounded" />
                  <ShimmerBox className={`w-full rounded-xl ${f === 3 ? "h-22" : "h-10"}`} />
                </div>
              ))}
              <ShimmerBox className="h-10 w-36 rounded-xl bg-brand/25" />
            </div>

            <div className="space-y-4">
              <ShimmerBox className="h-5 w-44 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2].map((g) => (
                  <div key={g} className="space-y-1.5">
                    <ShimmerBox className="h-3.5 w-32 rounded" />
                    <ShimmerBox className="h-10 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (5/12): Toggles + 8 Theme Cards + Account/Cache Actions */}
          <div className="lg:col-span-5 space-y-8">
            <div className="pb-8 border-b border-theme space-y-3">
              <ShimmerBox className="h-5 w-36 rounded" />
              {[1, 2, 3].map((t) => (
                <div key={t} className="py-2 flex items-center justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <ShimmerBox className="h-4 w-36 rounded" />
                    <ShimmerBox className="h-3 w-52 max-w-full rounded" />
                  </div>
                  <ShimmerBox className="h-6 w-11 rounded-full shrink-0" />
                </div>
              ))}
            </div>

            <div className="pb-8 border-b border-theme space-y-3">
              <ShimmerBox className="h-5 w-44 rounded" />
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <ShimmerBox key={idx} className="h-22 rounded-xl border border-theme" />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <ShimmerBox className="h-5 w-44 rounded" />
              <ShimmerBox className="h-10 w-full rounded-xl" />
              <ShimmerBox className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
