"use client";

import React from "react";
import { RefreshCw, Search } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const CATEGORY_TABS = [
  "Tất cả bộ đề",
  "TOEIC Nghe & Đọc",
  "IELTS Academic",
  "TOEIC Nói & Viết",
  "TOEIC 4 Kỹ Năng",
] as const;

/**
 * Framed filter pills, search box outline, and refresh button outline matching `ExamFilterToolbar`.
 */
export function ExamFilterToolbarSkeleton() {
  return (
    <div className="space-y-2.5 pt-0.5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5 px-0.5 select-none">
          {CATEGORY_TABS.map((label, idx) => (
            <span
              key={label}
              className={`px-2.5 2xl:px-3 py-1.5 rounded-full text-xs 2xl:text-[0.8125rem] font-semibold whitespace-nowrap shrink-0 ${
                idx === 0
                  ? "bg-brand text-[var(--color-primary-contrast)]"
                  : "bg-surface-input border border-theme text-sub"
              }`}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto">
          <div
            aria-busy="true"
            className="relative flex-1 lg:w-[172px] xl:w-48 2xl:w-52 h-9 pl-9 pr-4 rounded-full bg-surface-input border border-theme flex items-center"
          >
            <Search
              className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <ShimmerBox className="h-3.5 w-28 max-w-full rounded" />
          </div>

          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full border border-theme bg-surface-input text-sub flex items-center justify-center shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
