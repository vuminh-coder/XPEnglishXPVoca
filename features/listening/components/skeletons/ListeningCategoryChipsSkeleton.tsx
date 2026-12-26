"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface ListeningCategoryChipsSkeletonProps {
  count?: number;
}

/**
 * Shimmer skeleton strip for topic/category chips beneath the static toolbar.
 */
export function ListeningCategoryChipsSkeleton({
  count = 6,
}: ListeningCategoryChipsSkeletonProps) {
  const widths = ["w-24", "w-36", "w-32", "w-36", "w-32", "w-28"];
  return (
    <div
      aria-busy="true"
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-0.5"
    >
      {Array.from({ length: count }, (_, idx) => (
        <ShimmerBox
          key={idx}
          className={`h-8 ${widths[idx % widths.length]} rounded-full shrink-0 ${
            idx === 0 ? "bg-brand/25" : ""
          }`}
        />
      ))}
    </div>
  );
}
