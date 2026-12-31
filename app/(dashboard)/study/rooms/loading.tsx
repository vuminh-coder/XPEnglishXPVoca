import {
  AppTopHeaderSkeleton,
  ShimmerBox,
} from "@/shared/components/feedback/SkeletonLoaders";
import { StudyRoomsCardsSkeleton } from "@/features/study-rooms/components/StudyRoomsSkeleton";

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
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center gap-2 overflow-hidden pb-1">
          {[72, 88, 112, 96, 120].map((w, i) => (
            <ShimmerBox
              key={i}
              style={{ width: w }}
              className={`h-9 rounded-xl shrink-0 ${i === 0 ? "bg-brand/25" : ""}`}
            />
          ))}
        </div>

        <StudyRoomsCardsSkeleton />
      </div>
    </div>
  );
}
