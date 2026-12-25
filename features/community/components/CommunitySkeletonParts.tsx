"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * Shared 1:1 top header & workspace underline header for `/community`, `/community/friends`, `/community/groups`, and `/community/leaderboard`.
 */
export function CommunityHeaderSkeleton({
  titleWidth = "w-56",
  actionWidth = "w-40",
}: {
  titleWidth?: string;
  actionWidth?: string;
}) {
  return (
    <>
      <AppTopHeaderSkeleton
        className="lg:hidden"
        mobileCustomSearchIcon={true}
        showGamificationStats={false}
      />

      <div className="border-b border-slate-200/80 dark:border-slate-800/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <ShimmerBox className={`h-7 ${titleWidth} rounded-lg`} />
            <ShimmerBox className="h-3.5 w-80 max-w-full rounded-lg" />
          </div>
          <ShimmerBox className={`hidden sm:block h-9 ${actionWidth} rounded-full shrink-0`} />
        </div>
        <div className="flex items-center gap-6 -mb-px pt-1 overflow-x-auto no-scrollbar">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`pb-2.5 pt-1 border-b-2 ${
                i === 0 ? "border-brand" : "border-transparent"
              }`}
            >
              <ShimmerBox className={`h-4 w-20 rounded-md ${i === 0 ? "bg-brand/25" : ""}`} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
