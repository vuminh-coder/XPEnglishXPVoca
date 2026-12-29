"use client";

import React from "react";
import { Play, Search } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed toolbar skeleton for `/roadmap`:
 * Preserves exact rounded-full search input border + `<Search>` icon and primary `"Học tiếp"` CTA outline immediately.
 */
export function RoadmapToolbarSkeleton() {
  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3">
      <div
        aria-busy="true"
        className="relative flex-1 min-w-0 max-w-sm sm:max-w-md h-10 pl-10 pr-4 rounded-full bg-surface-input border border-theme flex items-center"
      >
        <Search
          aria-hidden="true"
          className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <ShimmerBox className="h-3.5 w-36 sm:w-44 max-w-full rounded" />
      </div>

      <span className="h-10 px-3.5 sm:px-5 rounded-full bg-brand text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 sm:gap-2 shrink-0 font-display whitespace-nowrap tabular-nums">
        <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
        <span className="sm:hidden">Chặng 1</span>
        <span className="hidden sm:inline">Học tiếp: Chặng 1</span>
      </span>
    </div>
  );
}
