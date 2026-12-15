"use client";

import React from "react";
import { RefreshCw, Search, X } from "lucide-react";
import type { GrammarFilterLevel } from "../../hooks/useGrammarCatalog";

export interface GrammarStudioToolbarProps {
  activeLevel: GrammarFilterLevel;
  onSelectLevel: (tab: GrammarFilterLevel) => void;
  counts: {
    all: number;
    basic: number;
    intermediate: number;
    advanced: number;
    completed: number;
  };
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onRefresh?: () => void;
}

const FILTER_TABS: Array<{
  id: GrammarFilterLevel;
  label: string;
  countKey: keyof GrammarStudioToolbarProps["counts"];
}> = [
  { id: "all", label: "Tất cả", countKey: "all" },
  { id: "basic", label: "Nền tảng 500+", countKey: "basic" },
  { id: "intermediate", label: "Bứt phá 750+", countKey: "intermediate" },
  { id: "advanced", label: "Chinh phục 900+", countKey: "advanced" },
  { id: "completed", label: "Đã thuộc", countKey: "completed" },
];

export function GrammarStudioToolbar({
  activeLevel,
  onSelectLevel,
  counts,
  searchQuery,
  onSearchChange,
  onRefresh,
}: GrammarStudioToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
      {/* Level Filter Underline Tabs — visible across Mobile & Desktop */}
      <div
        role="tablist"
        aria-label="Phân loại trình độ ngữ pháp"
        className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeLevel === tab.id;
          const count = counts[tab.countKey];
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLevel(tab.id)}
              className={`relative min-h-[2.75rem] lg:min-h-0 pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none flex items-center gap-1.5 border-b-2 -mb-px shrink-0 ${
                isActive
                  ? "border-brand text-main font-bold"
                  : "border-transparent text-sub hover:text-main font-semibold"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs sm:text-[0.6875rem] tabular-nums ${
                  isActive
                    ? "text-brand-text font-bold"
                    : "text-muted-theme font-medium"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bordered Search Input + Optional Refresh */}
      <div className="flex items-center gap-2 pb-2 shrink-0 w-full lg:w-auto">
        <div className="relative flex-1 lg:flex-initial lg:w-72">
          <label htmlFor="grammar-search-input" className="sr-only">
            Tìm chủ điểm ngữ pháp
          </label>
          <Search
            aria-hidden="true"
            className="w-3.5 h-3.5 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            id="grammar-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm thì, câu bị động, từ nối..."
            className="w-full min-h-[2.75rem] lg:min-h-0 lg:h-9 pl-8.5 pr-11 sm:pr-8 text-base sm:text-sm rounded-lg bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Xóa tìm kiếm"
              title="Xóa bộ lọc tìm kiếm"
              className="absolute right-0 lg:right-2 top-1/2 -translate-y-1/2 w-11 h-11 lg:w-auto lg:h-auto lg:p-1 inline-flex items-center justify-center rounded-md text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Làm mới tiến độ"
            title="Làm mới tiến độ từ máy chủ"
            className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 rounded-lg bg-canvas-subtle border border-theme text-main hover:border-brand/40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 select-none"
          >
            <RefreshCw className="w-3.5 h-3.5 text-brand-text" />
            <span className="hidden sm:inline">Làm mới</span>
          </button>
        )}
      </div>
    </div>
  );
}
