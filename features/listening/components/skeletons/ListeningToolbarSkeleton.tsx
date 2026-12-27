"use client";

import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { ListeningCategoryChipsSkeleton } from "./ListeningCategoryChipsSkeleton";

export interface ListeningToolbarSkeletonProps {
  variant: "audio" | "video";
}

const AUDIO_LEVEL_LABELS = ["Tất cả", "A1-A2", "B1-B2", "C1-C2"] as const;
const VIDEO_LEVEL_LABELS = ["Tất cả", "A2", "B1", "B2", "C1"] as const;

/**
 * Framed filter toolbar skeleton matching exact live Messenger-pill borders & radii.
 * Keeps search outline, segmented CEFR pills, and sort selector outline visible immediately.
 */
export function ListeningToolbarSkeleton({ variant }: ListeningToolbarSkeletonProps) {
  const isVideo = variant === "video";
  const levels = isVideo ? VIDEO_LEVEL_LABELS : AUDIO_LEVEL_LABELS;

  return (
    <div aria-busy="true" className="space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="h-9 flex-1 md:max-w-md rounded-full bg-surface-input border border-theme px-4 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-muted-theme shrink-0" aria-hidden="true" />
          <ShimmerBox className="h-3.5 w-48 max-w-full rounded" />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <div className="inline-flex items-center gap-0.5 h-9 bg-canvas-subtle p-1 rounded-full border border-theme shrink-0">
            {levels.map((lvl, idx) => (
              <span
                key={lvl}
                className={`h-7 px-3 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center ${
                  idx === 0 ? "bg-surface text-brand-text shadow-2xs" : "text-sub"
                }`}
              >
                {lvl}
              </span>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-theme bg-surface-input shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted-theme shrink-0" aria-hidden="true" />
            <ShimmerBox className="h-3.5 w-20 rounded" />
          </div>
        </div>
      </div>

      <ListeningCategoryChipsSkeleton count={isVideo ? 6 : 10} />
    </div>
  );
}
