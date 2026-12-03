"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * Shared 1:1 skeleton for `/premium/checkout` used by BOTH `app/(dashboard)/premium/checkout/loading.tsx`
 * and `<Suspense fallback>` inside `app/(dashboard)/premium/checkout/page.tsx`.
 */
export function PremiumCheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-canvas space-y-5 pb-28 font-sans antialiased text-main select-none">
      {/* 1. FULL-BLEED APP TOP HEADER (Matches showGamificationStats={false} + back button) */}
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-20", "w-24", "w-24"]}
        rightDesktopCtaWidth="w-32"
        showGamificationStats={false}
      />

      {/* 2. MAIN CONTAINER SKELETON (Breadcrumb bar with border-b + Split 5/12 & 7/12) */}
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-theme">
          <ShimmerBox className="h-4 w-56 rounded" />
          <ShimmerBox className="h-4 w-36 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Column (5/12): Rounded-full Cycle Switcher + Summary Card + Guarantee Note */}
          <div className="lg:col-span-5 space-y-4">
            <ShimmerBox className="h-10 rounded-full" />
            <div className="rounded-2xl bg-surface border border-theme p-6 space-y-4">
              <ShimmerBox className="h-6 w-40 rounded" />
              <ShimmerBox className="h-9 w-36 rounded-xl" />
              <div className="space-y-2.5 pt-2">
                {[1, 2, 3, 4].map((row) => (
                  <ShimmerBox key={row} className="h-4 w-full rounded" />
                ))}
              </div>
              <ShimmerBox className="h-20 rounded-xl" />
            </div>
            <ShimmerBox className="h-16 rounded-xl" />
          </div>

          {/* Right Column (7/12): VietQR Terminal (QR + 4 Bank/Account/Amount/Content rows + CTA) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl bg-surface border border-theme p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <ShimmerBox className="h-6 w-36 sm:w-48 rounded" />
                <ShimmerBox className="h-6 w-20 rounded-xl" />
              </div>

              <div className="h-48 sm:h-56 rounded-2xl bg-canvas-subtle flex items-center justify-center">
                <ShimmerBox className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl" />
              </div>

              <div className="space-y-2">
                {[1, 2, 3, 4].map((r) => (
                  <ShimmerBox key={r} className="h-11 rounded-xl" />
                ))}
              </div>

              <ShimmerBox className="h-12 w-full rounded-xl bg-brand/25" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
