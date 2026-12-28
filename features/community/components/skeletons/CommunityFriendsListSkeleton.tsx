"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export type FriendsSkeletonVariant = "friends" | "requests" | "suggestions";

/**
 * Framed top-down row skeleton matching `ActiveFriendsList`, `PendingRequestsList`, and `FriendSuggestionsList`.
 */
export function CommunityFriendsListSkeleton({
  variant = "friends",
  rows,
}: {
  variant?: FriendsSkeletonVariant;
  rows?: number;
}) {
  const rowCount = rows ?? (variant === "requests" ? 2 : 3);
  const label =
    variant === "requests"
      ? "Đang tải lời mời kết bạn"
      : variant === "suggestions"
      ? "Đang tải gợi ý bạn học"
      : "Đang tải danh sách bạn đồng hành";

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="divide-y divide-[var(--xp-border)]"
    >
      <span className="sr-only">{label}...</span>
      {Array.from({ length: rowCount }, (_, i) => (
        <div
          key={i}
          data-testid="community-friends-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <ShimmerCircle size="w-10 h-10" className="shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <ShimmerBox className="h-4 w-32 rounded" />
              <ShimmerBox className="h-3.5 w-24 rounded opacity-80" />
            </div>
          </div>

          {variant === "requests" ? (
            <div className="flex items-center gap-2 shrink-0">
              <ShimmerBox className="h-9 sm:h-8 w-20 rounded-lg" />
              <ShimmerBox className="h-9 sm:h-8 w-16 rounded-lg" />
            </div>
          ) : (
            <ShimmerBox className="h-8 w-24 rounded-lg shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}
