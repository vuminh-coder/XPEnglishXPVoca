import React from "react";

/**
 * ShimmerBox: High-End Shimmer Skeleton Box helper
 */
function ShimmerBox({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const hasCustomRounding = className.includes("rounded");
  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 ${
        hasCustomRounding ? "" : "rounded-lg"
      } before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:motion-reduce:animate-none before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    />
  );
}

/**
 * RoadmapLoading
 * Skeleton loading bám sát 1:1 hình học giao diện Con Đường Ziczac (CLS = 0px):
 * 1. AppTopHeader (`h-[50px] sm:h-14`, `lg:hidden` đồng bộ với `page.tsx`) + Desktop inline Search & CTA bar
 * 2. Container `max-w-3xl lg:max-w-4xl` đồng bộ 100% với `page.tsx`
 * 3. Full-width Unit Banner + 6 nút tròn uốn lượn chữ S (`max-w-sm sm:max-w-md`, `[60%, 67%, 58%, 42%, 33%, 50%]`)
 */
export default function RoadmapLoading() {
  const sCurvePositions = [60, 67, 58, 42, 33, 50];

  return (
    <div className="space-y-4 pb-16 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON (Mobile/Tablet Only - matching page.tsx lg:hidden) */}
      <header className="lg:hidden sticky top-0 z-40 w-full h-[50px] sm:h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-3 shadow-2xs">
        {/* Left: Mobile Trigger + Header Tabs */}
        <div className="flex items-center gap-2">
          <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
          <div className="hidden sm:inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
            <ShimmerBox className="w-24 h-7 rounded-lg bg-[#0059bb]/20 dark:bg-sky-400/20" />
            <ShimmerBox className="w-20 h-7 rounded-lg" />
          </div>
          <div className="sm:hidden flex items-center gap-1.5">
            <ShimmerBox className="w-4 h-4 rounded" />
            <ShimmerBox className="w-24 h-4 rounded" />
          </div>
        </div>

        {/* Right: Tablet CTA / Mobile Search & Avatar */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ShimmerBox className="h-9 w-40 rounded-xl bg-[#0059bb]/30 dark:bg-[#0059bb]/20 hidden sm:block" />
          <ShimmerBox className="w-8 h-8 rounded-xl sm:hidden" />
          <ShimmerBox className="w-8 h-8 rounded-full ring-2 ring-slate-200 dark:ring-slate-700 shrink-0" />
        </div>
      </header>

      {/* 2. UNIFIED MAIN CONTAINER (Matches max-w-3xl lg:max-w-4xl in page.tsx) */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-2 sm:space-y-4 pt-0 sm:pt-1 lg:pt-5">
        {/* Desktop-only Inline Search & Primary Continue CTA Skeleton */}
        <div className="hidden lg:flex items-center justify-between gap-3">
          <ShimmerBox className="h-10 flex-1 max-w-md rounded-xl" />
          <ShimmerBox className="h-10 w-44 rounded-xl bg-[#0059bb]/25 dark:bg-[#0059bb]/20 shrink-0" />
        </div>

        {/* 3. FULL WIDTH DUOLINGO PATHWAY SKELETON (0px CLS) */}
        <div className="w-full min-w-0">
          <div className="w-full py-1 sm:py-4">
            <div className="w-full relative pt-0 pb-2 sm:py-2">
              {/* Unit Header Banner Skeleton (Matches responsive compact mobile banner & w-full desktop banner) */}
              <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2.5 lg:pt-4 pb-1.5 sm:pb-2">
                <div className="w-full h-[76px] sm:h-[98px] rounded-2xl sm:rounded-3xl bg-[#0059bb]/25 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-5 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <ShimmerBox className="h-5 sm:h-7 w-16 sm:w-20 rounded-lg sm:rounded-xl bg-amber-300/40" />
                      <ShimmerBox className="h-5 sm:h-6 w-40 sm:w-56 rounded bg-white/35" />
                    </div>
                    <ShimmerBox className="hidden sm:block h-3.5 w-60 sm:w-80 rounded bg-white/25" />
                  </div>
                  <ShimmerBox className="h-10 sm:h-12 w-12 sm:w-24 rounded-xl bg-white/25 shrink-0" />
                </div>
              </div>

              {/* 6-Step Duolingo S-Curve Nodes Skeleton */}
              <div className="relative w-full max-w-sm sm:max-w-md mx-auto min-h-[440px] sm:min-h-[460px] pt-11 sm:pt-12 pb-6 sm:pb-10">
                <div className="space-y-9 sm:space-y-12">
                  {sCurvePositions.map((xPercent, idx) => (
                    <div key={idx} className="relative w-full flex items-center min-h-[96px]">
                      <div
                        className="absolute transform -translate-x-1/2 flex flex-col items-center"
                        style={{ left: `${xPercent}%` }}
                      >
                        <ShimmerBox
                          className={`w-[74px] h-[68px] sm:w-[78px] sm:h-[72px] rounded-full ${
                            idx === 5 ? "bg-amber-500/30" : ""
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
