"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export function GameCatalogCardsSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách trò chơi từ vựng"
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
    >
      <span className="sr-only">Đang tải danh sách trò chơi từ vựng...</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          data-testid="game-card-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row rounded-2xl bg-surface border border-theme p-5 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
              <ShimmerText className="h-3.5 w-20 rounded-md" />
            </div>
            <div className="space-y-1.5">
              <ShimmerText className="h-5 w-44 rounded-lg" />
              <ShimmerText className="h-3.5 w-36 rounded-md opacity-80" />
              <ShimmerText className="h-3 w-full rounded-md opacity-70" />
              <ShimmerText className="h-3 w-5/6 rounded-md opacity-60" />
            </div>
          </div>

          <div className="pt-3 mt-1 border-t border-theme flex items-center justify-between gap-2">
            <ShimmerText className="h-3.5 w-20 rounded-md" />
            <ShimmerBox className="h-4 w-24 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
