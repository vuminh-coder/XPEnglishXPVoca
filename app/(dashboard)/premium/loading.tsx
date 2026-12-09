import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

export default function PremiumLoading() {
  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải trang Premium"
      suppressHydrationWarning
    >
      <AppTopHeaderSkeleton
        className="lg:hidden"
        pillVariant="underline"
        tabWidths={["w-20", "w-20", "w-20"]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-6">
        <div className="pb-4 border-b border-theme flex flex-wrap items-center justify-between gap-3">
          <ShimmerBox className="h-8 w-52 rounded-lg" />
          <ShimmerBox className="h-9 w-36 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-theme bg-surface p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <ShimmerBox className="h-5 w-24 rounded" />
                    <ShimmerBox className="h-5 w-16 rounded-md" />
                  </div>
                  <ShimmerBox className="h-8 w-36 rounded" />
                  <ShimmerBox className="h-3.5 w-28 rounded" />
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <ShimmerBox className="h-12 w-full sm:w-48 rounded-xl" />
              <ShimmerBox className="h-5 w-24 rounded" />
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-8 border-t lg:border-t-0 border-theme pt-4 lg:pt-1 space-y-3">
            {[0, 1, 2, 3].map((idx) => (
              <ShimmerBox key={idx} className="h-5 w-44 rounded" />
            ))}
          </div>
        </div>

        <div className="border-t border-theme pt-4">
          <ShimmerBox className="h-6 w-36 rounded" />
        </div>

        <div className="border-t border-theme pt-4">
          <ShimmerBox className="h-6 w-32 rounded" />
        </div>
      </div>
    </div>
  );
}
