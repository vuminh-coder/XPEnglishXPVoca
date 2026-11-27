import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function GrammarLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col">
      {/* Mobile Header Skeleton */}
      <div className="lg:hidden h-14 border-b border-theme px-4 flex items-center justify-between">
        <ShimmerBox className="w-8 h-8 rounded-lg" />
        <ShimmerBox className="w-40 h-5 rounded-md" />
        <ShimmerBox className="w-8 h-8 rounded-lg" />
      </div>

      {/* Main Content Skeleton — exact 1:1 with GrammarCatalogPage */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-12 space-y-5">
        {/* Title + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <ShimmerBox className="h-7 w-52 rounded-md" />
              <ShimmerBox className="h-4 w-24 rounded" />
            </div>
            <ShimmerBox className="h-4 w-80 max-w-full rounded" />
          </div>
          <ShimmerBox className="h-9 w-44 rounded-lg shrink-0" />
        </div>

        {/* Toolbar Skeleton: Underline Tabs + Bordered Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme pb-2">
          <div className="flex items-center gap-5 overflow-hidden">
            {[64, 96, 88, 100, 68].map((w, i) => (
              <ShimmerBox
                key={i}
                className="h-5 rounded shrink-0"
              />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full lg:w-72 rounded-lg" />
        </div>

        {/* 2 Curated 5-column Unboxed Tile Rows */}
        {[1, 2].map((section) => (
          <div
            key={section}
            className={
              section === 2
                ? "pt-5 border-t border-theme space-y-4"
                : "space-y-4"
            }
          >
            <div className="flex items-end justify-between">
              <div className="space-y-1.5">
                <ShimmerBox className="h-5 w-52 rounded" />
                <ShimmerBox className="h-3.5 w-72 rounded" />
              </div>
              <ShimmerBox className="h-8 w-20 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
              {[1, 2, 3, 4, 5].map((card) => (
                <div key={card} className="space-y-2.5">
                  <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
                  <div className="space-y-1.5">
                    <ShimmerBox className="h-3 w-28 rounded" />
                    <ShimmerBox className="h-4 w-4/5 rounded" />
                    <ShimmerBox className="h-3 w-2/3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
