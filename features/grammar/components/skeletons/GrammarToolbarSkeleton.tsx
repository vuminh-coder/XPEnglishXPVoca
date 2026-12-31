"use client";

import React from "react";
import { Search } from "lucide-react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const GRAMMAR_LEVEL_TABS = [
  { id: "all", label: "Tất cả", countWidth: 18 },
  { id: "basic", label: "Nền tảng 500+", countWidth: 18 },
  { id: "intermediate", label: "Bứt phá 750+", countWidth: 18 },
  { id: "advanced", label: "Chinh phục 900+", countWidth: 18 },
  { id: "completed", label: "Đã thuộc", countWidth: 14 },
] as const;

/**
 * Framed underline filter tabs + rounded-full search border for `/study/grammar`.
 * Preserves explicit `style={{ width }}` on tab count placeholders so layout geometry stays fixed.
 */
export function GrammarToolbarSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800">
      <div
        role="tablist"
        aria-label="Phân loại trình độ ngữ pháp"
        className="flex items-center gap-3.5 sm:gap-4 xl:gap-5 overflow-x-auto no-scrollbar min-w-0 pb-px -mb-px"
      >
        {GRAMMAR_LEVEL_TABS.map((tab, idx) => (
          <span
            key={tab.id}
            role="tab"
            aria-selected={idx === 0}
            className={`relative pt-1 pb-2.5 text-xs sm:text-sm whitespace-nowrap select-none flex items-center gap-1.5 border-b-2 shrink-0 ${
              idx === 0
                ? "border-brand text-main font-bold"
                : "border-transparent text-sub font-semibold"
            }`}
          >
            <span>{tab.label}</span>
            <ShimmerBox
              aria-busy="true"
              style={{ width: tab.countWidth }}
              className={`h-3.5 rounded ${idx === 0 ? "bg-brand/25" : ""}`}
            />
          </span>
        ))}
      </div>

      <div className="pb-2 shrink-0 w-full lg:w-64 xl:w-72">
        <div
          aria-busy="true"
          className="relative w-full h-10 pl-9.5 pr-4 rounded-full bg-surface-input border border-theme flex items-center"
        >
          <Search
            aria-hidden="true"
            className="w-3.5 h-3.5 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <ShimmerText className="h-3.5 w-40 max-w-full" />
        </div>
      </div>
    </div>
  );
}
