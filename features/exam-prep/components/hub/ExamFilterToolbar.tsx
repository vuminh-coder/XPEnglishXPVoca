"use client";

import React, { useRef, useState, useEffect } from "react";
import { Search, RefreshCw, X, ChevronLeft, ChevronRight } from "lucide-react";

export interface ExamFilterToolbarProps {
  filterType: string;
  setFilterType: (filter: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  totalCount?: number;
  filteredCount?: number;
  onRefresh?: () => void;
}

const CATEGORY_TABS = [
  { id: "ALL", label: "Tất cả bộ đề" },
  { id: "TOEIC_LR", label: "TOEIC Nghe & Đọc" },
  { id: "IELTS_FULL", label: "IELTS Academic" },
  { id: "TOEIC_SPEAKING_WRITING", label: "TOEIC Nói & Viết" },
  { id: "TOEIC_FULL", label: "TOEIC 4 Kỹ Năng" },
];

export function ExamFilterToolbar({
  filterType,
  setFilterType,
  searchQuery,
  setSearchQuery,
  totalCount,
  filteredCount,
  onRefresh,
}: ExamFilterToolbarProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Monitor scrollability for smooth fade masks
  const checkScroll = () => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const hasLeft = el.scrollLeft > 6;
    const hasRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 6;
    setCanScrollLeft(hasLeft);
    setCanScrollRight(hasRight);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const scrollAmount = direction === "left" ? -220 : 220;
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
    setTimeout(checkScroll, 250);
  };

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    if (onRefresh) {
      onRefresh();
    }
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  return (
    <div className="space-y-2.5 pt-0.5">
      {/* SINGLE-ROW UNIFIED FILTER PILLS + SEARCH (Matching Reading/Dictation Desktop Layout) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Category Scroll Pills */}
        <div className="relative group/tabs min-w-0 flex-1">
          {canScrollLeft && (
            <div className="absolute left-0 top-0 bottom-0 w-9 bg-gradient-to-r from-[#fffefb] dark:from-slate-950 via-[#fffefb]/90 dark:via-slate-950/90 to-transparent z-10 flex items-center justify-start pointer-events-none">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                className="pointer-events-auto w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer active:scale-95 transition-transform"
                aria-label="Cuộn sang trái"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {canScrollRight && (
            <div className="absolute right-0 top-0 bottom-0 w-9 bg-gradient-to-l from-[#fffefb] dark:from-slate-950 via-[#fffefb]/90 dark:via-slate-950/90 to-transparent z-10 flex items-center justify-end pointer-events-none">
              <button
                type="button"
                onClick={() => handleScroll("right")}
                className="pointer-events-auto w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer active:scale-95 transition-transform"
                aria-label="Cuộn sang phải"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div
            ref={tabsScrollRef}
            onScroll={checkScroll}
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5 px-0.5 select-none"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = filterType === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap select-none flex items-center justify-center shrink-0 ${
                    isActive
                      ? "bg-[#0059bb] text-white"
                      : "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400"
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Search Input + Compact Refresh */}
        <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64 xl:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Tìm đề thi: TOEIC, IELTS, ETS..."
              aria-label="Tìm kiếm tên đề thi"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm font-medium rounded-full bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleRefreshClick}
            disabled={isRefreshing}
            className="w-9 h-9 rounded-full border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400 flex items-center justify-center cursor-pointer transition-colors shrink-0 active:scale-95 disabled:opacity-60"
            title={`Làm mới (${totalCount ?? 0} đề thi)`}
            aria-label="Làm mới danh sách bộ đề"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#0059bb]" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Active Search Hint Row */}
      {searchQuery.trim() !== "" && (
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 px-0.5">
          <span>
            Tìm thấy <strong className="text-[#0059bb] dark:text-sky-400 tabular-nums">{filteredCount ?? 0}</strong>/{totalCount ?? 0} đề cho &ldquo;<span className="text-slate-800 dark:text-slate-200 font-semibold">{searchQuery}</span>&rdquo;
          </span>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer font-semibold"
          >
            Xóa tìm kiếm
          </button>
        </div>
      )}
    </div>
  );
}
