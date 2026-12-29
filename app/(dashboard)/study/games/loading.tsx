import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";
import { GameCatalogCardsSkeleton } from "@/features/games/components/catalog/GameCatalogSkeleton";

export default function GamesLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-24 sm:pb-16 font-sans select-none">
      {/* Top Header Bar */}
      <AppTopHeaderSkeleton
        tabWidths={["w-24", "w-28"]}
        showGamificationStats={false}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Hero Banner Frame */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <ShimmerText className="h-3 w-40 rounded-md" />
              <ShimmerText className="h-8 w-80 max-w-full rounded-xl" />
              <ShimmerText className="h-4 w-[32rem] max-w-full rounded-lg opacity-75" />
            </div>
            <ShimmerBox className="h-10 w-56 rounded-xl shrink-0" />
          </div>
        </section>

        {/* Tabs & Search Frame */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-5 overflow-hidden">
            {[96, 128, 136, 132].map((w, i) => (
              <ShimmerText key={i} style={{ width: w }} className="h-5 rounded-md shrink-0" />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full md:w-72 rounded-xl shrink-0" />
        </div>

        <GameCatalogCardsSkeleton />
      </div>
    </div>
  );
}
