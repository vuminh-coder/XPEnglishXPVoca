"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const QUICK_ACTION_SKELETON_WIDTHS = [
  { title: "w-16 sm:w-20", sub: "w-20 sm:w-24" },
  { title: "w-20 sm:w-24", sub: "w-24 sm:w-28" },
  { title: "w-24 sm:w-28", sub: "w-20 sm:w-24" },
  { title: "w-24 sm:w-28", sub: "w-20 sm:w-24" },
] as const;

export interface DashboardQuickActionsSkeletonProps {
  variant?: "full" | "inline";
}

/**
 * Framed skeleton for DashboardQuickActionsGrid.
 * Keeps the section header ("Luyện nhanh 1 chạm"), "Xem tất cả phòng luyện" link,
 * and bordered Messenger-pill outlines (`rounded-full border border-theme`) visible from initial paint.
 */
export function DashboardQuickActionsSkeleton({
  variant = "full",
}: DashboardQuickActionsSkeletonProps) {
  const isInline = variant === "inline";

  return (
    <div
      data-quick-actions-variant={variant}
      aria-busy="true"
      className="py-1 flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-main truncate">
          Luyện nhanh 1 chạm
        </h3>
        <Link
          href="/vocabulary"
          className="inline-flex items-center min-h-[2.75rem] sm:min-h-0 px-2 -mx-2 text-xs font-semibold text-brand-text hover:underline cursor-pointer shrink-0"
        >
          Xem tất cả phòng luyện
        </Link>
      </div>

      <div
        className={`grid grid-cols-2 gap-2.5 ${
          isInline ? "content-start" : "content-start lg:grid-cols-4"
        }`}
      >
        {QUICK_ACTION_SKELETON_WIDTHS.map((widths, tileIdx) => (
          <div
            key={tileIdx}
            className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-full bg-surface-input border border-theme"
          >
            <ShimmerCircle size="w-8 h-8" className="shrink-0" />
            <div className="space-y-1 flex-1 min-w-0">
              <ShimmerText className={`h-3.5 ${widths.title}`} />
              <ShimmerText className={`h-2.5 ${widths.sub}`} />
            </div>
            <ArrowUpRight
              className="hidden sm:block w-3.5 h-3.5 text-muted-theme shrink-0"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
