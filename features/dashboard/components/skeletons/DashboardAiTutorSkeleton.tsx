"use client";

import React from "react";
import { Bot } from "lucide-react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export interface DashboardAiTutorSkeletonProps {
  /** Pass false when rendered inside DashboardAiTutorWidget's mounted header frame. */
  withFrameChrome?: boolean;
}

/**
 * Framed skeleton for DashboardAiTutorWidget.
 * Matches exact height of DashboardAiTutorWidget (header, bordered rounded-full input + send pill,
 * and 3 chip pills) while shimmering only inner dynamic content.
 */
export function DashboardAiTutorSkeleton({
  withFrameChrome = true,
}: DashboardAiTutorSkeletonProps) {
  const body = (
    <div aria-busy="true" className="space-y-2.5 shrink-0 select-none">
      <div>
        <span className="block text-xs font-medium text-sub mb-1.5">
          Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật
        </span>
        <div className="flex items-center gap-2">
          <div className="h-10 flex-1 rounded-full bg-surface-input border border-theme px-4 flex items-center">
            <ShimmerText className="h-3.5 w-44 max-w-full" />
          </div>
          <div className="w-10 h-10 rounded-full bg-surface-input border border-theme shrink-0 flex items-center justify-center">
            <ShimmerBox className="w-4 h-4 rounded-full" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 max-w-full">
        {["w-20", "w-24", "w-28"].map((chipWidth, idx) => (
          <div
            key={idx}
            className="min-h-[2.25rem] sm:min-h-0 px-3.5 py-1.5 rounded-full bg-surface-input border border-theme flex items-center"
          >
            <ShimmerText className={`h-3.5 ${chipWidth}`} />
          </div>
        ))}
      </div>
    </div>
  );

  if (!withFrameChrome) {
    return body;
  }

  return (
    <div id="dashboard-ai-tutor-widget" aria-busy="true" className="flex flex-col justify-between space-y-3 select-none">
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">Hỏi nhanh AI</h3>
        </div>
      </div>

      {body}
    </div>
  );
}
