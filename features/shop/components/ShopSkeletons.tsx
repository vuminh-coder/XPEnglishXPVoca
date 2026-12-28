"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export function ShopCatalogCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách vật phẩm cửa hàng"
      className="space-y-3.5"
    >
      <span className="sr-only">Đang tải danh sách vật phẩm cửa hàng...</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          data-testid="shop-card-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-3 sm:space-y-3.5"
        >
          <div className="flex items-start gap-3 sm:gap-3.5">
            <ShimmerBox className="w-11 h-11 rounded-xl shrink-0" />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                <ShimmerText className="h-4 w-44 rounded-md" />
                <ShimmerBox className="h-4 w-20 rounded-md" />
              </div>
              <ShimmerText className="h-3.5 w-full rounded-md opacity-75" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-theme">
            <ShimmerBox className="h-7 w-24 rounded-xl" />
            <ShimmerBox className="h-9 w-28 rounded-xl bg-brand/25" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShopInventorySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải tủ đồ cá nhân"
      className="space-y-4"
    >
      <span className="sr-only">Đang tải tủ đồ cá nhân...</span>
      <div
        data-testid="shop-inventory-skeleton-row"
        style={{ "--d": "180ms" } as CSSProperties}
        className="skeleton-row p-4 rounded-xl bg-canvas-subtle space-y-3"
      >
        <div className="flex items-center gap-3">
          <ShimmerBox className="w-12 h-12 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1">
            <ShimmerText className="h-4 w-32 rounded-md" />
            <ShimmerText className="h-3 w-28 rounded-md opacity-75" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-theme">
          <ShimmerBox className="h-12 rounded-xl" />
          <ShimmerBox className="h-12 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
