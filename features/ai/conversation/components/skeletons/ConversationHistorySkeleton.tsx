"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed row shimmer skeleton for `AiConversationHistoryDrawer`.
 */
export function ConversationHistorySkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" className="divide-y divide-[var(--xp-border)]">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
        >
          <div className="space-y-2 flex-1">
            <ShimmerBox className="w-36 h-4 rounded" />
            <ShimmerBox className="w-28 h-3 rounded" />
          </div>
          <ShimmerBox className="w-16 h-5 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  );
}
