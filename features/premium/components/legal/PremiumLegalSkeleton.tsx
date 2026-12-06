import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

export function PremiumLegalSkeleton() {
  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải tài liệu pháp lý Premium"
      suppressHydrationWarning
    >
      <AppTopHeaderSkeleton
        className="lg:hidden"
        pillVariant="underline"
        tabWidths={["w-20", "w-20", "w-20"]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ShimmerBox className="h-5 w-36 rounded" />
          <ShimmerBox className="h-4 w-32 rounded" />
        </div>

        <div className="space-y-4 border-b border-theme pb-3">
          <div className="space-y-2">
            <ShimmerBox className="h-8 w-56 rounded-lg" />
            <ShimmerBox className="h-4 w-96 max-w-full rounded" />
          </div>
          <div className="flex items-center gap-6">
            <ShimmerBox className="h-5 w-32 rounded" />
            <ShimmerBox className="h-5 w-32 rounded" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            <ShimmerBox className="h-4 w-20 rounded" />
            {[0, 1, 2, 3].map((idx) => (
              <ShimmerBox key={idx} className="h-8 w-full max-w-[16rem] rounded-lg" />
            ))}
          </div>

          <div className="lg:col-span-8 lg:border-l lg:border-theme lg:pl-8 divide-y divide-[var(--xp-border)]">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="py-5 first:pt-0 space-y-2.5">
                <ShimmerBox className="h-6 w-52 rounded" />
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-4/5 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
