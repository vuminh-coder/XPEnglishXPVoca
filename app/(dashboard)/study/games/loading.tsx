import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function GamesLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-24 sm:pb-16 select-none">
      {/* Underline GameSuiteNavTabs */}
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-20", "w-24", "w-18", "w-24"]}
        hideOnSmallIndices={[2, 3]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Open Editorial Hero */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <ShimmerText className="h-3 w-40 rounded" />
            <ShimmerBox className="h-8 w-80 max-w-full rounded-lg" />
            <ShimmerText className="h-4 w-[30rem] max-w-full rounded" />
          </div>
          <ShimmerBox className="h-10 w-52 rounded-xl shrink-0" />
        </div>

        {/* Hairline 4-Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-theme">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <ShimmerText className="h-3 w-28 rounded" />
              <ShimmerBox className="h-6 w-24 rounded" />
            </div>
          ))}
        </div>

        {/* Underline Category Filter + md:w-72 Search Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-theme">
          <div className="flex items-center gap-5 pb-2.5 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <ShimmerBox
                key={i}
                className={`h-4 w-22 rounded shrink-0 ${i === 1 ? "bg-brand/25" : ""}`}
              />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full md:w-72 rounded-xl mb-2.5 md:mb-2 shrink-0" />
        </div>

        {/* Clean 3-Col Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-theme bg-surface p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <ShimmerBox className="w-10 h-10 rounded-xl" />
                <ShimmerText className="h-4 w-20 rounded" />
              </div>
              <div className="space-y-2">
                <ShimmerBox className="h-5 w-40 rounded" />
                <ShimmerText className="h-4 w-full rounded" />
                <ShimmerText className="h-4 w-2/3 rounded opacity-75" />
              </div>
              <div className="pt-3 border-t border-theme flex justify-between">
                <ShimmerText className="h-3.5 w-20 rounded" />
                <ShimmerText className="h-3.5 w-16 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
