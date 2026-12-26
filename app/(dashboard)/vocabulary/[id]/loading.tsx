import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function VocabDetailLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col select-none">
      {/* Mobile-only Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        rightMobilePillWidth="w-16"
      />

      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-5 pb-10 space-y-5">
        {/* Compact Horizontal Hero (6 Inline Tabs: 4 Modes + Divider + 2 Quick Practice Links) */}
        <div className="space-y-2 border-b border-theme">
          <div className="hidden lg:flex items-center justify-between gap-4">
            <ShimmerText className="h-3.5 w-28 rounded" />
            <ShimmerText className="h-3.5 w-44 rounded" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-6">
            <div className="flex items-start gap-3 sm:gap-3.5 lg:pb-3 min-w-0">
              <ShimmerCircle className="w-9 h-9 shrink-0 mt-0.5" />
              <div className="space-y-1.5 min-w-0">
                <ShimmerText className="h-3 w-48 rounded" />
                <ShimmerText className="h-6 sm:h-7 w-60 rounded" />
                <ShimmerText className="h-3.5 w-72 max-w-full rounded" />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 pb-2.5 overflow-hidden shrink-0">
              <ShimmerBox className="h-5 w-20 rounded bg-brand/25 shrink-0" />
              <ShimmerBox className="h-5 w-20 rounded shrink-0" />
              <ShimmerBox className="h-5 w-16 rounded shrink-0" />
              <ShimmerBox className="h-5 w-18 rounded shrink-0" />
              <span className="h-3.5 w-px bg-theme shrink-0 mx-0.5" />
              <ShimmerBox className="h-5 w-14 rounded shrink-0" />
              <ShimmerBox className="h-5 w-16 rounded shrink-0" />
            </div>
          </div>
        </div>

        {/* 8/12 Flashcard Stage + 4/12 Visual & Word Navigator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {/* Utility & h-1 Progress Bar */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <ShimmerText className="h-4 w-28 rounded" />
                <div className="flex items-center gap-1.5 shrink-0">
                  <ShimmerBox className="h-9 w-22 rounded-full" />
                  <ShimmerBox className="h-9 w-18 rounded-full" />
                  <ShimmerBox className="h-9 w-20 rounded-full" />
                </div>
              </div>
              <ShimmerBox className="h-1 w-full rounded-full" />
            </div>

            {/* 3D Perspective Flashcard */}
            <div className="w-full min-h-[20rem] sm:min-h-[20.625rem] rounded-[24px] border border-theme bg-surface p-6 sm:p-8 flex flex-col justify-between items-center">
              <div className="w-full flex items-center justify-between">
                <ShimmerText className="h-3.5 w-28 rounded" />
                <ShimmerText className="h-3.5 w-32 rounded" />
              </div>
              <div className="space-y-3 flex flex-col items-center">
                <ShimmerText className="h-10 sm:h-11 w-48 rounded-lg" />
                <ShimmerBox className="h-9 w-28 rounded-full" />
              </div>
              <ShimmerText className="h-3.5 w-44 rounded opacity-75" />
            </div>

            {/* Bottom Card Navigation & Shortcut Hints */}
            <div className="flex items-center justify-between pt-2">
              <ShimmerBox className="h-10 w-24 rounded-full" />
              <ShimmerBox className="h-10 w-40 rounded-full bg-brand/25" />
              <ShimmerBox className="h-10 w-24 rounded-full" />
            </div>
            <div className="hidden sm:flex items-center justify-center gap-4 pt-1">
              <ShimmerText className="h-3 w-64 rounded opacity-70" />
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-5">
            <div className="space-y-2.5">
              <ShimmerBox className="w-full aspect-[16/10] sm:aspect-[4/3] rounded-[20px]" />
              <div className="flex items-center justify-between">
                <ShimmerText className="h-3.5 w-24 rounded" />
                <ShimmerText className="h-3.5 w-20 rounded" />
              </div>
            </div>

            <div className="pt-4 border-t border-theme space-y-2.5">
              <ShimmerText className="h-3.5 w-32 rounded" />
              <div className="flex flex-wrap gap-1.5">
                {[68, 84, 56, 76, 64, 92, 60, 74, 80, 62].map((w, i) => (
                  <ShimmerBox
                    key={i}
                    className="h-8 rounded-full"
                    style={{ width: w }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
