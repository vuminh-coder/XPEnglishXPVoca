"use client";

import React from "react";
import { Play, Search } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface RoadmapToolbarSkeletonProps {
  /** Standalone renders include the CTA outline; inside `RoadmapFrame` the CTA lives in `RoadmapFocusDeckSkeleton`. */
  showCta?: boolean;
}

/**
 * Framed toolbar skeleton for `/roadmap`:
 * Preserves exact rounded-full search input border + `<Search>` icon immediately.
 */
export function RoadmapToolbarSkeleton({ showCta = true }: RoadmapToolbarSkeletonProps) {
  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3">
      <div
        aria-busy="true"
        className={`relative flex-1 min-w-0 h-10 pl-10 pr-4 rounded-full bg-surface-input border border-theme flex items-center ${
          showCta ? "max-w-md" : "sm:max-w-md"
        }`}
      >
        <Search
          aria-hidden="true"
          className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <ShimmerBox className="h-3.5 w-44 max-w-full rounded" />
      </div>

      {showCta ? (
        <span className="h-10 px-4 sm:px-5 rounded-full bg-brand/85 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 sm:gap-2 shrink-0 font-display whitespace-nowrap opacity-90">
          <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Chặng 1</span>
          <span className="hidden sm:inline">Học tiếp: Chặng 1</span>
        </span>
      ) : (
        <ShimmerBox className="hidden sm:block h-3.5 w-28 rounded shrink-0" />
      )}
    </div>
  );
}
