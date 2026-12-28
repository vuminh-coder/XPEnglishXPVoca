import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  RoadmapFrame,
  RoadmapToolbarSkeleton,
  RoadmapPathwaySkeleton,
  RoadmapHeroStripSkeleton,
  RoadmapFocusDeckSkeleton,
  RoadmapMilestoneSkeleton,
  RoadmapDetailSkeleton,
} from "@/features/roadmap";

/**
 * RoadmapLoading
 * Framed 1:1 Unboxed Desk + Folio Ziczac Skeleton matching `app/(dashboard)/roadmap/page.tsx`.
 */
export default function RoadmapLoading() {
  return (
    <RoadmapFrame
      header={
        <AppTopHeaderSkeleton
          className="lg:hidden"
          tabWidths={["w-24", "w-20", "w-28"]}
          hideOnSmallIndices={[1]}
          hideOnMediumIndices={[2]}
          showMobileSearch={false}
          showGamificationStats={false}
        />
      }
      heroStrip={<RoadmapHeroStripSkeleton />}
      focusCard={<RoadmapFocusDeckSkeleton />}
      milestonePanel={<RoadmapMilestoneSkeleton />}
      detailPanel={<RoadmapDetailSkeleton />}
      toolbar={<RoadmapToolbarSkeleton showCta={false} />}
      pathway={<RoadmapPathwaySkeleton />}
    />
  );
}
