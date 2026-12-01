import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function GrammarLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col select-none">
      {/* Mobile Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* Main Content — exact 1:1 with GrammarCatalogPage */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-5">
        {/* Title + Next Topic CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <ShimmerText className="h-7 w-52 rounded-md" />
              <ShimmerText className="h-4 w-24 rounded" />
            </div>
            <ShimmerText className="h-4 w-80 max-w-full rounded" />
          </div>
          <ShimmerBox className="h-9 w-44 rounded-lg bg-brand/25 shrink-0" />
        </div>

        {/* Toolbar: 5 Underline Tabs (Explicit Widths!) + Bordered Inline Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme pb-2.5">
          <div className="flex items-center gap-5 sm:gap-6 overflow-hidden">
            {[64, 96, 88, 100, 68].map((w, i) => (
              <ShimmerBox
                key={i}
                style={{ width: w }}
                className={`h-5 rounded shrink-0 ${i === 0 ? "bg-brand/25" : ""}`}
              />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full lg:w-72 rounded-lg" />
        </div>

        {/* 3 Curated 5-column Unboxed Tile Rows (Basic + Intermediate + Advanced) */}
        {[1, 2, 3].map((section) => (
          <div
            key={section}
            className={
              section > 1
                ? "pt-5 border-t border-theme space-y-4"
                : "space-y-4"
            }
          >
            <div className="flex items-end justify-between gap-3 flex-wrap">
              <div className="space-y-1.5">
                <ShimmerText className="h-5 w-52 rounded" />
                <ShimmerText className="h-3.5 w-72 rounded opacity-75" />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <ShimmerBox className="h-8 w-8 rounded-lg" />
                <ShimmerBox className="h-8 w-20 rounded-lg" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
              {[1, 2, 3, 4, 5].map((card) => (
                <div key={card} className="space-y-2.5">
                  <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
                  <div className="space-y-1.5">
                    <ShimmerText className="h-3 w-28 rounded" />
                    <ShimmerText className="h-4 w-4/5 rounded" />
                    <ShimmerText className="h-3 w-2/3 rounded opacity-75" />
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
