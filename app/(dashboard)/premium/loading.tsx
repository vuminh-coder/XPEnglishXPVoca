import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

export default function PremiumLoading() {
  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải trang nâng cấp XP Pro"
      suppressHydrationWarning
    >
      {/* Mobile/tablet-only header skeleton (matches lg:hidden on page.tsx) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        pillVariant="underline"
        tabWidths={["w-20", "w-24", "w-24"]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 sm:pb-16 space-y-5">
        {/* Editorial header + 3 underline tabs */}
        <div className="space-y-3 border-b border-theme">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-7 w-60 rounded-lg" />
              <ShimmerBox className="h-3.5 w-96 max-w-full rounded-md" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShimmerBox className="h-8 w-28 rounded-lg" />
              <ShimmerBox className="h-8 w-36 rounded-lg" />
            </div>
          </div>
          <div className="flex items-center gap-6 pb-2.5 pt-1">
            {["w-28", "w-36", "w-32"].map((wClass) => (
              <ShimmerBox key={wClass} className={`h-4 rounded ${wClass}`} />
            ))}
          </div>
        </div>

        {/* 4-Column KPI Metrics Strip */}
        <div className="py-1 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] pb-4 border-b border-theme">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`flex items-center gap-3 ${i > 0 ? "lg:pl-5" : ""}`}>
              <ShimmerBox className="w-9 h-9 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1">
                <ShimmerBox className="h-4 w-24 rounded" />
                <ShimmerBox className="h-3 w-36 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* 3-Column Symmetric Pricing Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:divide-x divide-[var(--xp-border)] border-b border-theme">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`p-4 sm:p-5 space-y-3 ${i === 2 ? "bg-brand-tint/45" : ""}`}>
              <ShimmerBox className="h-3 w-32 rounded" />
              <ShimmerBox className="h-4 w-40 rounded" />
              <ShimmerBox className="h-9 w-36 rounded-md" />
              <ShimmerBox className="h-3.5 w-48 rounded" />
              <div className="space-y-2.5 pt-3">
                {[1, 2, 3, 4, 5].map((r) => (
                  <ShimmerBox key={r} className="h-3.5 w-full rounded" />
                ))}
              </div>
              <ShimmerBox className="h-10 w-full rounded-xl mt-5" />
            </div>
          ))}
        </div>

        {/* Lower Split Simulator & Learner Proof */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)]">
          <div className="lg:col-span-7 lg:pr-8 space-y-3">
            <ShimmerBox className="h-5 w-64 rounded" />
            <ShimmerBox className="h-16 w-full rounded-xl" />
            <ShimmerBox className="h-8 w-full rounded" />
          </div>
          <div className="lg:col-span-5 lg:pl-8 space-y-3">
            <ShimmerBox className="h-5 w-44 rounded" />
            <ShimmerBox className="h-14 w-full rounded" />
            <ShimmerBox className="h-14 w-full rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
