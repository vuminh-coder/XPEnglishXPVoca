import { Search } from "lucide-react";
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
        {/* Hero Banner Frame (matches GameHeroBanner 1:1 with 4-col summary dl strip) */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <ShimmerText className="h-3 w-40 rounded-md" />
              <ShimmerText className="h-8 w-80 max-w-full rounded-xl" />
              <ShimmerText className="h-4 w-[32rem] max-w-full rounded-lg" />
            </div>
            <div className="h-10 w-56 rounded-xl bg-surface-input border border-theme px-3.5 flex items-center justify-between gap-2 shrink-0">
              <ShimmerText className="h-3.5 w-32" />
              <ShimmerBox className="w-4 h-4 rounded shrink-0" />
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-theme">
            {[
              { dtW: "w-24", ddW: "w-32", ddTone: "" },
              { dtW: "w-28", ddW: "w-20", ddTone: "bg-brand/25" },
              { dtW: "w-32", ddW: "w-24", ddTone: "bg-emerald-500/25" },
              { dtW: "w-28", ddW: "w-32", ddTone: "bg-amber-500/25" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <dt>
                  <ShimmerText className={`h-3 ${item.dtW}`} />
                </dt>
                <dd>
                  <ShimmerText className={`h-6 ${item.ddW} ${item.ddTone}`} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Tabs & Search Frame */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-theme">
          <div className="flex items-center gap-5 overflow-hidden py-2.5">
            {[96, 128, 136, 132].map((w, i) => (
              <ShimmerText key={i} style={{ width: w }} className="h-4 rounded-md shrink-0" />
            ))}
          </div>
          <div className="pb-2.5 md:pb-2 w-full md:w-72 shrink-0">
            <div className="h-9 w-full rounded-xl bg-surface-input border border-theme px-3 flex items-center gap-2">
              <Search className="w-4 h-4 text-muted-theme shrink-0" aria-hidden="true" />
              <ShimmerText className="h-3.5 w-40 max-w-full" />
            </div>
          </div>
        </div>

        <GameCatalogCardsSkeleton />
      </div>
    </div>
  );
}
