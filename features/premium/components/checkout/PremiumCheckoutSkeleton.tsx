"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * Two-column body skeleton matching the flat editorial `CheckoutOrderSummary` + `CheckoutQrTerminal`.
 */
export function CheckoutBodySkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start select-none">
      {/* Left Column (5/12): Segmented Cycle Switcher + Summary Card */}
      <div className="lg:col-span-5 space-y-4">
        <div className="h-11 rounded-xl bg-surface border border-theme p-1 grid grid-cols-2 gap-1">
          <ShimmerBox className="h-full rounded-lg bg-brand/25" />
          <ShimmerBox className="h-full rounded-lg" />
        </div>
        <div className="rounded-2xl bg-surface border border-theme p-5 sm:p-6 space-y-4">
          <ShimmerBox className="h-6 w-40 rounded" />
          <ShimmerBox className="h-9 w-36 rounded-lg" />
          <div className="pt-3.5 border-t border-theme space-y-2">
            {[1, 2, 3].map((row) => (
              <ShimmerBox key={row} className="h-4 w-full rounded" />
            ))}
          </div>
          <div className="pt-3.5 border-t border-theme space-y-2">
            {[1, 2, 3].map((row) => (
              <ShimmerBox key={row} className="h-4 w-5/6 rounded" />
            ))}
          </div>
        </div>
      </div>

      {/* Right Column (7/12): QR Terminal with hairline rows */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl bg-surface border border-theme p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-2 pb-3.5 border-b border-theme">
            <ShimmerBox className="h-6 w-44 rounded" />
            <ShimmerBox className="h-6 w-16 rounded-lg" />
          </div>

          <div className="flex justify-center py-2">
            <ShimmerBox className="w-44 h-44 sm:w-52 sm:h-52 rounded-xl" />
          </div>

          <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {[1, 2, 3, 4].map((r) => (
              <div key={r} className="py-3 flex justify-between items-center gap-3">
                <ShimmerBox className="h-4 w-48 rounded" />
                <ShimmerBox className="h-4 w-16 rounded" />
              </div>
            ))}
          </div>

          <ShimmerBox className="h-12 w-full rounded-xl bg-brand/25" />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared 1:1 full-page skeleton for `/premium/checkout` used by `loading.tsx`
 * and `<Suspense fallback>` inside `app/(dashboard)/premium/checkout/page.tsx`.
 */
export function PremiumCheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-canvas space-y-5 pb-28 font-sans antialiased text-main select-none">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        pillVariant="underline"
        tabWidths={["w-20", "w-28", "w-16"]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-theme">
          <ShimmerBox className="h-4 w-48 rounded" />
          <ShimmerBox className="h-4 w-28 rounded" />
        </div>

        <CheckoutBodySkeleton />
      </div>
    </div>
  );
}
