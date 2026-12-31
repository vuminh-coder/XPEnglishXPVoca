import { Search } from "lucide-react";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";
import { MyVocabCardsSkeleton } from "@/features/vocabulary/components/MyVocabSkeletons";

export default function MyVocabLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-4 pb-24 sm:pb-12 font-sans select-none antialiased">
      {/* ─── App Top Header (VocabSuiteNavTabs + Right CTA) ─── */}
      <AppTopHeaderSkeleton
        tabWidths={["w-24", "w-24", "w-24", "w-24"]}
        hideOnSmallIndices={[2, 3]}
        rightDesktopCtaWidth="w-32"
        showGamificationStats={false}
      />

      {/* ─── Main Content Container ─── */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-2">
        {/* 1. Slim Title & Mastery Progress Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
            <div className="flex items-center gap-2">
              <ShimmerText className="h-5 w-48 sm:w-60 rounded-lg" />
              <ShimmerBox className="h-4 w-20 rounded-full hidden sm:inline-flex" />
            </div>
          </div>

          <div className="h-8 w-64 sm:w-72 rounded-xl bg-canvas-subtle border border-theme px-3 flex items-center justify-between gap-2">
            <ShimmerText className="h-3.5 w-20" />
            <ShimmerBox className="w-20 sm:w-24 h-2 rounded-full" />
            <ShimmerText className="h-3.5 w-8" />
          </div>
        </div>

        {/* 2. Dòng 2: 5 Tab Filter Pills Row */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex items-center justify-between gap-3 overflow-hidden">
          <div className="flex items-center gap-1.5 p-1 bg-canvas-subtle rounded-xl border border-theme overflow-hidden">
            {[72, 68, 76, 74, 78].map((w, i) => (
              <ShimmerBox
                key={i}
                className="h-7 rounded-lg shrink-0"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <ShimmerText className="h-4 w-28 hidden sm:block mr-2 shrink-0" />
        </div>

        {/* 3. Dòng 3: Search Box + Actions */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="h-9 flex-1 max-w-xl border border-theme bg-surface-input rounded-xl px-3.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-theme shrink-0" aria-hidden="true" />
            <ShimmerText className="h-3.5 w-52 max-w-full" />
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <div className="h-9 w-28 border border-theme bg-surface rounded-xl px-3 flex items-center justify-center">
              <ShimmerText className="h-3.5 w-16" />
            </div>
            <div className="h-9 w-9 border border-theme bg-surface rounded-xl flex items-center justify-center shrink-0">
              <ShimmerBox className="w-4 h-4 rounded" />
            </div>
          </div>
        </div>

        {/* 4. Framed Top-Down Word Cards Grid */}
        <MyVocabCardsSkeleton />
      </div>
    </div>
  );
}
