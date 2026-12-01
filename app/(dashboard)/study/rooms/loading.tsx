import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";

export default function StudyRoomsLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-6 pb-20 font-sans select-none">
      {/* Top Header Bar (2 Pill Items + Right Pill CTA) */}
      <AppTopHeaderSkeleton
        tabWidths={["w-28", "w-28"]}
        rightDesktopCtaWidth="w-32"
        showGamificationStats={false}
      />

      {/* Category Filter Pills */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center gap-2 overflow-hidden pb-1">
          {[72, 88, 112, 96, 120].map((w, i) => (
            <ShimmerBox
              key={i}
              style={{ width: w }}
              className={`h-9 rounded-xl shrink-0 ${i === 0 ? "bg-brand/25" : ""}`}
            />
          ))}
        </div>

        {/* Room Cards Grid (border-[1.5px] border-theme) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-6 bg-surface border-[1.5px] border-theme rounded-2xl flex flex-col justify-between space-y-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
            >
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <ShimmerBox className="h-5 w-18 rounded-lg" />
                  <ShimmerText className="h-4 w-16 rounded-md" />
                </div>
                <ShimmerText className="h-6 w-3/4 rounded-lg" />
                <div className="space-y-1.5">
                  <ShimmerText className="h-3.5 w-full rounded-md" />
                  <ShimmerText className="h-3.5 w-4/5 rounded-md opacity-75" />
                </div>
              </div>
              <div className="pt-3 border-t border-theme flex justify-between items-center">
                <ShimmerText className="h-4 w-24 rounded-md" />
                <ShimmerBox className="h-9 w-24 rounded-xl bg-brand/25" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
