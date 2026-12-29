"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export function StudyRoomsCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách phòng học nhóm"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      <span className="sr-only">Đang tải danh sách phòng học nhóm...</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          data-testid="study-room-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row p-6 bg-surface border-[1.5px] border-theme rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <ShimmerBox className="h-5 w-16 rounded-lg" />
              <ShimmerText className="h-4 w-14 rounded-md" />
            </div>
            <ShimmerText className="h-6 w-3/4 rounded-lg" />
            <div className="space-y-1.5">
              <ShimmerText className="h-3.5 w-full rounded-md" />
              <ShimmerText className="h-3.5 w-4/5 rounded-md opacity-75" />
            </div>
          </div>
          <div className="pt-3 border-t border-theme flex items-center justify-between">
            <ShimmerText className="h-4 w-24 rounded-md" />
            <ShimmerBox className="h-9 w-24 rounded-xl bg-brand/25" />
          </div>
        </div>
      ))}
    </div>
  );
}
