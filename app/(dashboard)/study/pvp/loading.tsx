import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function PvpLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-24 sm:pb-14 select-none">
      {/* Underline GameSuiteNavTabs + Right Sound Button */}
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-20", "w-24", "w-18", "w-24"]}
        hideOnSmallIndices={[2, 3]}
        rightDesktopCtaWidth="w-28"
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* 1. Open Editorial Arena Header + Combat Metrics */}
        <div className="pb-6 border-b border-theme space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <ShimmerText className="h-3 w-40 rounded" />
              <ShimmerText className="h-8 w-80 max-w-full rounded-lg" />
              <ShimmerText className="h-4 w-[27.5rem] max-w-full rounded" />
            </div>
            <div className="flex items-center gap-6 shrink-0">
              <ShimmerBox className="h-10 w-28 rounded-lg" />
              <ShimmerBox className="h-10 w-24 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 sm:divide-x divide-[var(--xp-border)]">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5 sm:pl-4 first:sm:pl-0">
                <ShimmerText className="h-3 w-20 rounded" />
                <ShimmerBox className="h-7 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* 2. Balanced 12-Col Asymmetric Arena Workspace (7/12 Setup + 5/12 History) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-7">
            {/* Quick vs PIN Underline Tabs */}
            <div className="flex items-center gap-6 border-b border-theme pb-3">
              <ShimmerBox className="h-4 w-36 rounded bg-brand/25" />
              <ShimmerBox className="h-4 w-40 rounded" />
            </div>

            {/* 1. Chế độ thi đấu */}
            <div className="space-y-3">
              <ShimmerText className="h-3.5 w-32 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-theme bg-surface space-y-2.5"
                  >
                    <ShimmerBox className="w-5 h-5 rounded" />
                    <ShimmerText className="h-4 w-24 rounded" />
                    <ShimmerText className="h-3 w-full rounded" />
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Cấp độ thử thách */}
            <div className="space-y-3">
              <ShimmerText className="h-3.5 w-36 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-theme bg-surface space-y-2"
                  >
                    <ShimmerText className="h-4 w-20 rounded" />
                    <ShimmerText className="h-3 w-4/5 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <ShimmerBox className="h-12 w-full rounded-xl bg-brand/25" />
          </div>

          {/* Right Match History (5/12 with Hairline Divider) */}
          <div className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-8 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <ShimmerText className="h-5 w-44 rounded" />
              <ShimmerText className="h-3.5 w-24 rounded" />
            </div>
            <div className="space-y-3 divide-y divide-[var(--xp-border)]">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="pt-3 first:pt-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShimmerCircle className="w-8 h-8 shrink-0" />
                    <div className="space-y-1.5 min-w-0">
                      <ShimmerText className="h-3.5 w-28" />
                      <ShimmerText className="h-2.5 w-20" />
                    </div>
                  </div>
                  <ShimmerBox className="h-6 w-16 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
