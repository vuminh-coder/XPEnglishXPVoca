import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function GrammarDetailLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col">
      {/* Mobile Header Skeleton */}
      <div className="lg:hidden h-14 border-b border-theme px-4 flex items-center justify-between">
        <ShimmerBox className="w-8 h-8 rounded-lg" />
        <ShimmerBox className="w-40 h-5 rounded-md" />
        <ShimmerBox className="w-8 h-8 rounded-lg" />
      </div>

      {/* Main Centered Editorial Skeleton */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-12 space-y-6">
        {/* Editorial Hero Header Skeleton */}
        <div className="border-b border-theme space-y-4">
          <div className="flex items-center justify-between">
            <ShimmerBox className="h-4 w-28 rounded" />
            <ShimmerBox className="hidden lg:block h-8 w-28 rounded-lg" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <ShimmerBox className="w-11 h-11 rounded-xl shrink-0" />
              <div className="space-y-2">
                <ShimmerBox className="h-3.5 w-44 rounded" />
                <ShimmerBox className="h-7 w-72 max-w-full rounded-md" />
                <ShimmerBox className="h-4 w-96 max-w-full rounded" />
              </div>
            </div>
            <ShimmerBox className="h-9 w-36 rounded-lg shrink-0" />
          </div>

          <div className="flex items-center gap-6 pt-1 pb-2.5">
            <ShimmerBox className="h-5 w-32 rounded" />
            <ShimmerBox className="h-5 w-36 rounded" />
          </div>
        </div>

        {/* 8/12 Content + 4/12 Hairline AI Rail Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-7">
            <div className="border-l-2 border-theme-strong pl-4 py-1 space-y-2">
              <ShimmerBox className="h-3 w-28 rounded" />
              <ShimmerBox className="h-4 w-11/12 rounded" />
            </div>

            <div className="space-y-3">
              <ShimmerBox className="h-5 w-36 rounded" />
              <div className="border-y border-theme divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-3 flex gap-4">
                    <ShimmerBox className="h-4 w-24 rounded" />
                    <ShimmerBox className="h-4 w-64 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <ShimmerBox className="h-5 w-44 rounded" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <ShimmerBox
                    key={i}
                    className="h-7 w-20 rounded-lg"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-4">
            <ShimmerBox className="h-10 w-full rounded" />
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <ShimmerBox
                  key={i}
                  className="h-9 w-full rounded-lg"
                />
              ))}
            </div>
            <ShimmerBox className="h-20 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
