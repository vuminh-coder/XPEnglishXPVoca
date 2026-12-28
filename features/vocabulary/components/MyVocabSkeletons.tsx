"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

const MYVOCAB_SKELETON_ROWS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

/**
 * Framed top-down staggered skeleton cards matching `MyVocabularyPage` grid.
 * Reused in `app/(dashboard)/myvocab/loading.tsx` and inline while fetching.
 */
export function MyVocabCardsSkeleton({ count = MYVOCAB_SKELETON_ROWS.length }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách từ vựng cá nhân"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4"
    >
      <span className="sr-only">Đang tải danh sách từ vựng...</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          data-testid="myvocab-card-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row p-4 rounded-2xl bg-surface border border-theme shadow-2xs flex flex-col justify-between space-y-3"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-1.5">
              <ShimmerBox className="h-4 w-8 rounded-md" />
              <ShimmerBox className="w-7 h-7 rounded-lg" />
            </div>

            <div>
              <div className="flex items-start justify-between gap-2">
                <ShimmerText className="h-5 w-32 rounded-lg" />
                <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
              </div>
              <ShimmerText className="h-3 w-16 rounded-md mt-1" />
            </div>

            <div className="space-y-1">
              <ShimmerText className="h-4 w-4/5 rounded-md" />
              <ShimmerText className="h-3 w-3/5 rounded-md opacity-75" />
            </div>

            <div className="pt-2 border-t border-dashed border-theme flex items-center justify-between gap-2">
              <ShimmerText className="h-3 w-4/5 rounded-md" />
              <ShimmerBox className="w-5 h-5 rounded-md shrink-0" />
            </div>
          </div>

          <div className="pt-2.5 border-t border-theme flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((d) => (
                <ShimmerBox key={d} className="w-2 h-1.5 rounded-sm" />
              ))}
              <ShimmerText className="h-3 w-6 rounded-md ml-1" />
            </div>
            <ShimmerBox className="h-7 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
