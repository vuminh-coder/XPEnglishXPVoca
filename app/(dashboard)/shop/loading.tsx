"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * 1:1 Bento Shop Skeleton matching `app/(dashboard)/shop/page.tsx`
 * (`min-h-screen bg-canvas`, `max-w-[1600px] 2xl:max-w-[1760px]`, `AppTopHeader`, and both right-column cards).
 */
export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-6 pb-24 sm:pb-12 font-sans antialiased text-main select-none">
      {/* 1. APP TOP HEADER SKELETON (Matches ShopSuiteNavTabs + Coins/Freeze rightDesktopContent) */}
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-20", "w-24", "w-24"]}
        rightDesktopExtraWidths={["w-24", "w-20"]}
        showGamificationStats={false}
      />

      {/* 2. CONTAINER WRAPPER (Matches max-w-[1600px] 2xl:max-w-[1760px]) */}
      <div className="max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7/12): Catalog */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-theme pb-2.5">
                <ShimmerBox className="h-4 w-36 rounded-lg" />
                <ShimmerBox className="h-4 w-20 rounded" />
              </div>
              <ShimmerBox className="h-10 w-full rounded-xl" />
            </div>

            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme space-y-3.5 shadow-xs">
                <div className="flex justify-between items-start gap-2.5 sm:gap-3">
                  <div className="flex gap-3 sm:gap-3.5 min-w-0 flex-1">
                    <ShimmerBox className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-500/20 shrink-0" />
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <ShimmerBox className="h-4 w-28 sm:w-40 max-w-full rounded-lg" />
                      <ShimmerBox className="h-3 w-full max-w-[16rem] rounded-md" />
                    </div>
                  </div>
                  <ShimmerBox className="h-7 w-16 sm:w-20 bg-amber-500/20 rounded-xl shrink-0" />
                </div>
                <div className="pt-3 border-t border-theme flex justify-between items-center">
                  <ShimmerBox className="h-3.5 w-24 rounded-md" />
                  <ShimmerBox className="h-9 w-24 bg-brand-tint rounded-xl" />
                </div>
              </div>
            ))}
          </div>

          {/* Right Column (5/12): Card 1 Inventory + Card 2 Gold Earning Tips */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-surface border border-theme space-y-4 shadow-xs">
              <ShimmerBox className="h-4 w-44 rounded-lg" />
              <div className="p-4 rounded-xl bg-canvas-subtle space-y-3">
                <div className="flex items-center gap-3">
                  <ShimmerBox className="w-12 h-12 rounded-xl bg-brand-tint shrink-0" />
                  <div className="space-y-1.5">
                    <ShimmerBox className="h-4 w-28 rounded-lg" />
                    <ShimmerBox className="h-3 w-20 rounded-md" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <ShimmerBox className="h-16 bg-orange-500/15 rounded-xl" />
                <ShimmerBox className="h-16 bg-amber-500/15 rounded-xl" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-theme pb-2.5">
                <ShimmerBox className="h-4 w-36 rounded-lg" />
                <ShimmerBox className="h-3.5 w-20 rounded" />
              </div>
              <div className="divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((tip) => (
                  <div key={tip} className="py-3 flex items-center justify-between gap-2">
                    <ShimmerBox className="h-3.5 w-48 rounded" />
                    <ShimmerBox className="h-3.5 w-16 rounded shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
