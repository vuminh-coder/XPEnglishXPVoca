import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  RoadmapToolbarSkeleton,
  RoadmapPathwaySkeleton,
} from "@/features/roadmap/components/skeletons";

/**
 * RoadmapLoading
 * Framed 1:1 Ziczac S-Curve Skeleton matching `app/(dashboard)/roadmap/page.tsx` (`0px CLS`).
 */
export default function RoadmapLoading() {
  return (
    <div className="relative space-y-4 pb-24 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON (Mobile/Tablet Only — matches all 3 ProgressSuiteNavTabs) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        tabWidths={["w-20", "w-24", "w-24"]}
        showMobileSearch={false}
        showGamificationStats={false}
      />

      {/* 2. UNIFIED MAIN CONTAINER */}
      <div className="w-full max-w-2xl lg:max-w-3xl mx-auto px-4 sm:px-6 space-y-2.5 sm:space-y-3.5 pt-1 lg:pt-4">
        <RoadmapToolbarSkeleton />
        <div className="w-full min-w-0 space-y-3">
          <div className="w-full py-0.5 sm:py-2">
            <RoadmapPathwaySkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
