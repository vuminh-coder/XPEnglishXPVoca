"use client";

import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
} from "../EditorialMediaCatalog";

export interface ListeningTopicRowsSkeletonProps {
  sectionCount?: number;
  includeActionsRow?: boolean;
}

/**
 * Framed skeleton for grouped Audio/Video 5-column topic shelves (`aspect-[16/10]`).
 */
export function ListeningTopicRowsSkeleton({
  sectionCount = 3,
  includeActionsRow = false,
}: ListeningTopicRowsSkeletonProps) {
  return (
    <div aria-busy="true" className="space-y-9">
      {Array.from({ length: sectionCount }, (_, sectionIdx) => (
        <div key={sectionIdx} className="space-y-3.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShimmerBox className="w-4.5 h-4.5 rounded shrink-0 bg-brand/20" />
              <ShimmerBox className="h-5 w-44 sm:w-56 rounded-md" />
              <ShimmerBox className="h-3.5 w-8 rounded" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ShimmerCircle className="w-8 h-8" />
              <ShimmerCircle className="w-8 h-8" />
            </div>
          </div>

          <div className={EDITORIAL_GRID_5_CLASS}>
            {Array.from({ length: EDITORIAL_PAGE_SIZE }, (_, i) => (
              <EditorialTileSkeleton
                key={i}
                includeActionsRow={includeActionsRow}
                className={i > 1 ? "hidden sm:flex" : ""}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
