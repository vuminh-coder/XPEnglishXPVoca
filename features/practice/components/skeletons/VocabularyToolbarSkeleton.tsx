"use client";

import React from "react";
import { Search } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const FILTER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "basic", label: "Cơ bản (A1–A2)" },
  { id: "advanced", label: "Nâng cao (B1–C2)" },
  { id: "started", label: "Đang học" },
] as const;

/**
 * Framed filter tabs + rounded-full bordered search bar skeleton for `/vocabulary`.
 */
export function VocabularyToolbarSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
      <div
        role="tablist"
        aria-label="Lọc trình độ chủ đề"
        className="flex items-center gap-3.5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
      >
        {FILTER_TABS.map((tab, idx) => (
          <span
            key={tab.id}
            role="tab"
            aria-selected={idx === 0}
            className={`relative pb-2.5 text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 border-b-2 -mb-px shrink-0 ${
              idx === 0 ? "border-brand text-main font-bold" : "border-transparent text-sub font-semibold"
            }`}
          >
            <span>{tab.label}</span>
          </span>
        ))}
      </div>

      <div className="pb-2 shrink-0 w-full lg:w-80">
        <div
          aria-busy="true"
          className="relative flex items-center w-full h-9 pl-10 pr-4 rounded-full bg-surface-input border border-theme"
        >
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-muted-theme absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <ShimmerBox className="h-3.5 w-44 max-w-full rounded" />
        </div>
      </div>
    </div>
  );
}
