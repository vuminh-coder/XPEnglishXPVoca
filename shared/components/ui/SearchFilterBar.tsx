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
        <Search className="absolute left-3.5 w-4 h-4 text-muted-theme pointer-events-none stroke-[2.2]" />
        <input
          id={inputId}
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-11 pl-10 pr-10 text-base sm:text-sm font-medium rounded-xl bg-surface-input border-[1.5px] border-theme text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 transition-all"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-1.5 sm:right-3 w-9 h-9 sm:w-auto sm:h-auto sm:p-1.5 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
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
                "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border select-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                isActive
                  ? "bg-brand text-white border-brand border-b-[3px] border-b-brand-lip shadow-xs"
                  : "bg-surface text-sub border-theme border-b-2 border-b-theme-strong hover:bg-surface-hover hover:text-main"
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
                      : "bg-canvas-subtle text-sub"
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
