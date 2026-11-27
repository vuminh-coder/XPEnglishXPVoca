import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export default function VocabularyLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col">
      {/* Mobile Header Skeleton */}
      <div className="lg:hidden h-14 border-b border-theme px-4 flex items-center justify-between">
        <ShimmerBox className="w-8 h-8 rounded-lg" />
        <ShimmerText className="w-36 h-5 rounded-md" />
        <ShimmerBox className="w-8 h-8 rounded-lg" />
      </div>

      {/* Main Centered Unboxed Skeleton — 1:1 with VocabularyThemesClientList */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <ShimmerText className="h-7 w-60 rounded-md" />
              <ShimmerText className="h-4 w-24 rounded" />
            </div>
            <ShimmerText className="h-4 w-80 max-w-full rounded" />
          </div>
          <ShimmerBox className="h-9 w-32 rounded-lg shrink-0" />
        </div>

        {/* Underline Tabs + Search Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme pb-2">
          <div className="flex items-center gap-5">
            {[110, 125, 76].map((w, i) => (
              <ShimmerBox
                key={i}
                style={{ width: w }}
                className="h-5 rounded"
              />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full lg:w-72 rounded-lg" />
        </div>

        {/* 10 Unboxed 5-column Cover + 3-line Text Shimmers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5">
              <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-24 rounded" />
                <ShimmerText className="h-4 w-4/5 rounded" />
                <ShimmerText className="h-3 w-2/3 rounded opacity-75" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
