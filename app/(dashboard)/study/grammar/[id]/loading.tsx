import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function GrammarDetailLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col select-none">
      {/* Mobile Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        rightMobilePillWidth="w-16"
      />

      {/* Main Centered Editorial Studio */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-6">
        {/* Editorial Hero Header */}
        <div className="border-b border-theme space-y-4">
          <div className="hidden lg:flex items-center justify-between gap-3">
            <ShimmerText className="h-4 w-28 rounded" />
            <ShimmerText className="h-4 w-40 rounded" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <ShimmerCircle className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 mt-1" />
              <div className="space-y-2 min-w-0">
                <ShimmerText className="h-3.5 w-44 rounded" />
                <ShimmerText className="h-7 sm:h-8 w-72 max-w-full rounded-md" />
                <ShimmerText className="h-4 w-96 max-w-full rounded" />
              </div>
            </div>
          </div>

          {/* 2 Always-Visible Underline Tabs */}
          <div className="flex items-center gap-6 pt-1 pb-2.5">
            <ShimmerBox className="h-5 w-32 rounded bg-brand/25" />
            <ShimmerBox className="h-5 w-36 rounded" />
          </div>
        </div>

        {/* 8/12 Theory Content + 4/12 Hairline AI Companion & Sticky Bottom Dock */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-7">
            <div className="border-l-2 border-theme-strong pl-4 py-1 space-y-2">
              <ShimmerText className="h-3 w-28 rounded" />
              <ShimmerText className="h-4 w-11/12 rounded" />
            </div>

            <div className="space-y-3">
              <ShimmerText className="h-5 w-36 rounded" />
              <div className="border-y border-theme divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-3 flex gap-4">
                    <ShimmerText className="h-4 w-24 rounded shrink-0" />
                    <ShimmerText className="h-4 w-64 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <ShimmerText className="h-5 w-44 rounded" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <ShimmerBox key={i} className="h-7 w-20 rounded-lg" />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-6 pt-5 lg:pt-0 border-t lg:border-t-0">
            {/* AI Tutor Header with Avatar + Title */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-theme">
                <ShimmerCircle className="w-8 h-8 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <ShimmerText className="h-4 w-32 rounded" />
                  <ShimmerText className="h-3 w-44 rounded opacity-75" />
                </div>
              </div>

              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-28 rounded" />
                <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between gap-2">
                      <ShimmerText className="h-3.5 w-4/5 rounded" />
                      <ShimmerBox className="w-3.5 h-3.5 rounded shrink-0" />
                    </div>
                  ))}
                </div>
              </div>

              <ShimmerBox className="h-20 w-full rounded-xl" />
            </div>

            {/* Bottom-docked Progression Primary CTA */}
            <div className="pt-4 border-t border-theme">
              <ShimmerBox className="w-full h-9 rounded-lg bg-brand/25" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
