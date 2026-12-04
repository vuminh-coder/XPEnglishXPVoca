import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function MyVideoLoading() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 0. MOBILE-ONLY APP TOP HEADER (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* MAIN STUDIO & EDITORIAL LIBRARY */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5 sm:space-y-6">
        {/* 0. DESKTOP INLINE EDITORIAL HEADER */}
        <div className="hidden lg:flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <ShimmerText className="h-7 w-36 rounded-lg" />
            <ShimmerText className="h-3.5 w-24 rounded-md" />
          </div>
          <ShimmerText className="h-3.5 w-64 rounded-md" />
        </div>

        {/* MOBILE VIEW MODE UNDERLINE TABS (< 1024px) */}
        <div className="lg:hidden border-b border-theme grid grid-cols-2">
          <div className="py-2.5 px-3 flex items-center justify-center border-b-2 border-brand -mb-px">
            <ShimmerBox className="h-4 w-24 rounded-md bg-brand/25" />
          </div>
          <div className="py-2.5 px-3 flex items-center justify-center">
            <ShimmerBox className="h-4 w-20 rounded-md" />
          </div>
        </div>

        {/* 1. COMPACT INLINE YOUTUBE IMPORT STRIP (hidden <lg when video player active) */}
        <div className="hidden lg:block pb-3.5 border-b border-theme">
          <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 xl:gap-4">
            <ShimmerBox className="h-9.5 flex-1 rounded-xl border border-theme" />
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between xl:justify-end gap-3 shrink-0">
              <ShimmerText className="h-4 w-28 rounded" />
              <span className="hidden sm:inline-block h-4 w-px bg-[var(--xp-border)]" />
              <div className="inline-flex items-center gap-2.5">
                <ShimmerText className="h-4 w-6 rounded" />
                <ShimmerText className="h-4 w-7 rounded" />
                <ShimmerText className="h-4 w-7 rounded" />
              </div>
              <ShimmerBox className="h-9.5 w-28 rounded-xl bg-brand/25" />
            </div>
          </div>
        </div>

        {/* 2. MASTER-DETAIL SPLIT WORKSPACE (1.58fr : 1fr) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.58fr_1fr] gap-5 xl:gap-6 items-stretch">
          {/* LEFT COLUMN: UNBOXED VIDEO PLAYER */}
          <div className="flex flex-col">
            <div className="aspect-video w-full max-h-[21.25rem] sm:max-h-[25rem] lg:max-h-[26.875rem] rounded-2xl bg-surface-hover flex items-center justify-center">
              <ShimmerCircle className="w-14 h-14 sm:w-16 sm:h-16 bg-brand/25" />
            </div>

            <div className="py-2.5 border-b border-theme flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg" />
                <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg" />
                <ShimmerCircle className="w-8 h-8 sm:w-9 sm:h-9 bg-brand/30 mx-0.5" />
                <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg" />
                <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg" />
              </div>
              <div className="flex items-center gap-2 sm:gap-2.5">
                <ShimmerText className="h-4 w-8 rounded" />
                <ShimmerText className="h-4 w-8 rounded" />
                <ShimmerText className="h-4 w-8 rounded" />
                <ShimmerText className="h-4 w-8 rounded" />
              </div>
            </div>

            <div className="pt-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <ShimmerText className="h-3.5 w-48 rounded-md" />
                <div className="flex items-center gap-1.5 shrink-0">
                  <ShimmerBox className="h-6 w-16 rounded-lg" />
                  <ShimmerBox className="h-6 w-18 rounded-lg" />
                  <ShimmerBox className="h-6 w-6 rounded-lg" />
                </div>
              </div>
              <ShimmerText className="h-5 w-3/4 rounded-md" />
            </div>
          </div>

          {/* RIGHT COLUMN: UNBOXED HAIRLINE 3-TAB STUDY DOCK */}
          <div className="lg:border-l border-theme lg:pl-6 flex flex-col min-h-[26.25rem]">
            <div className="h-[2.625rem] border-b border-theme flex items-center justify-between gap-3">
              <div className="flex items-center gap-4 sm:gap-5 h-full">
                <ShimmerBox className="h-4 w-16 rounded-md bg-brand/25" />
                <ShimmerBox className="h-4 w-24 rounded-md" />
                <ShimmerBox className="h-4 w-20 rounded-md" />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ShimmerBox className="h-7 w-12 rounded-lg" />
                <ShimmerBox className="h-7 w-12 rounded-lg" />
              </div>
            </div>

            {/* Sub-header toolbar */}
            <div className="pt-3 pb-2 flex items-center justify-between gap-2">
              <ShimmerText className="h-3.5 w-32 rounded" />
              <ShimmerBox className="h-7 w-28 rounded-lg" />
            </div>

            <div className="py-1 divide-y divide-[var(--xp-border)] flex-1 overflow-hidden">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="py-3 space-y-2">
                  <ShimmerBox className="h-3.5 w-14 rounded bg-brand/20" />
                  <ShimmerText className="h-4 w-full rounded" />
                  <ShimmerText className="h-3.5 w-4/5 rounded opacity-75" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. UNBOXED 5-COLUMN EDITORIAL LIBRARY (hidden <lg when video player active) */}
        <div className="hidden lg:block space-y-4 pt-2 border-t border-theme">
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-theme">
              <div className="flex items-center gap-4">
                <ShimmerText className="h-6 w-36 rounded-md" />
                <div className="flex items-center gap-3">
                  <ShimmerBox className="h-4 w-14 rounded bg-brand/25" />
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-14 rounded" />
                  <ShimmerBox className="h-4 w-18 rounded" />
                </div>
              </div>
              <ShimmerBox className="h-9 w-full lg:w-72 rounded-xl border border-theme" />
            </div>

            {/* Category filter strip */}
            <div className="flex items-center gap-4 overflow-hidden pb-0.5">
              {[56, 72, 64, 80, 68, 76].map((w, i) => (
                <ShimmerBox key={i} className="h-3.5 rounded shrink-0" style={{ width: w }} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="space-y-2">
                <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
                <div className="pt-0.5 space-y-1">
                  <ShimmerBox className="h-3 w-28 rounded-full" />
                  <ShimmerText className="h-4 w-full rounded-md" />
                </div>
                <div className="pt-1 flex items-center justify-between gap-2">
                  <ShimmerText className="h-3 w-24 rounded" />
                  <div className="flex items-center gap-1">
                    <ShimmerBox className="w-4 h-4 rounded" />
                    <ShimmerBox className="w-4 h-4 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
