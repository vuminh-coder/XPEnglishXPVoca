"use client";
import React, { useId } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface TagItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface SearchFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  tags: TagItem[];
  activeTagId: string;
  onSelectTag: (id: string) => void;
  className?: string;
}

export const SearchFilterBar = ({
  searchValue,
  onSearchChange,
  placeholder = "Tìm bài học, chủ đề TOEIC, IELTS, BBC...",
  label = "Tìm kiếm nội dung học tập",
  tags,
  activeTagId,
  onSelectTag,
  className,
}: SearchFilterBarProps) => {
  const inputId = useId();

  return (
    <div className={cn("space-y-3.5", className)}>
      {/* Search Input Box with External sr-only Label (Rule 6), Box Border (Rule 15) & Clear Placeholder (Rule 12) */}
      <div className="relative flex items-center">
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        <Search className="absolute left-3.5 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none stroke-[2.2]" />
        <input
          id={inputId}
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-11 pl-10 pr-10 text-sm font-medium rounded-xl bg-[#f7f9fc] dark:bg-slate-900 border-[1.5px] border-slate-200/90 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:border-[#0059bb] focus:ring-3 focus:ring-[#0059bb]/15 transition-all"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-3 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Horizontal Scroll Snap Pill Bar (Rule 2 & 14) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-smooth touch-pan-x">
        {tags.map((tag) => {
          const isActive = activeTagId === tag.id;
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onSelectTag(tag.id)}
              aria-pressed={isActive}
              className={cn(
                "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border select-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]",
                isActive
                  ? "bg-[#0059bb] text-white border-[#0059bb] border-b-[3px] border-b-[#003d82] shadow-xs"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200/90 border-b-2 border-b-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              )}
            >
              {tag.icon && <span>{tag.icon}</span>}
              <span>{tag.label}</span>
              {tag.count !== undefined && (
                <span
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full font-bold tabular-nums ml-0.5 leading-none",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  )}
                >
                  {tag.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
