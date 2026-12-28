import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";
import {
  ShopCatalogCardsSkeleton,
  ShopInventorySkeleton,
} from "@/features/shop/components/ShopSkeletons";

export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-6 pb-20 font-sans select-none">
      {/* Top Header Bar */}
      <AppTopHeaderSkeleton
        tabWidths={["w-24", "w-24", "w-20"]}
        showGamificationStats
      />

      {/* Main Content Container */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1.5">
          <ShimmerText className="h-8 w-56 rounded-xl" />
          <ShimmerText className="h-4 w-80 max-w-full rounded-lg opacity-75" />
        </div>

        {/* 1. BENTO GRID LAYOUT (7/12 Left Catalog + 5/12 Right Inventory) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-theme pb-2.5">
                <ShimmerText className="h-4 w-40 rounded-md" />
                <ShimmerText className="h-4 w-20 rounded-md" />
              </div>
              <div className="p-1 bg-canvas-subtle rounded-xl flex items-center gap-1">
                <ShimmerBox className="flex-1 h-8 rounded-lg bg-brand/25" />
                <ShimmerBox className="flex-1 h-8 rounded-lg" />
                <ShimmerBox className="flex-1 h-8 rounded-lg" />
              </div>
            </div>

            <ShopCatalogCardsSkeleton />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-theme pb-2.5">
                <ShimmerText className="h-4 w-48 rounded-md" />
                <ShimmerBox className="h-5 w-16 rounded-lg" />
              </div>
              <ShopInventorySkeleton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
