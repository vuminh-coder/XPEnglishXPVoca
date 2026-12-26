import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  RoadmapToolbarSkeleton,
  RoadmapPathwaySkeleton,
} from "@/features/roadmap/components/skeletons";

/**
 * RoadmapLoading
 * Framed 1:1 Ziczac S-Curve Skeleton matching `app/(dashboard)/roadmap/page.tsx`.
 */
export default function RoadmapLoading() {
  return (
    <div className="relative space-y-4 pb-16 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON (Mobile/Tablet Only) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        tabWidths={["w-24", "w-20", "w-28"]}
        hideOnSmallIndices={[1]}
        hideOnMediumIndices={[2]}
        showMobileSearch={false}
        showGamificationStats={false}
      />

      {/* 2. UNIFIED MAIN CONTAINER */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-2.5 sm:space-y-4 pt-1 lg:pt-5">
        <RoadmapToolbarSkeleton />
        <div className="w-full min-w-0">
          <RoadmapPathwaySkeleton />
        </div>
      </div>
    </div>
  );
}
