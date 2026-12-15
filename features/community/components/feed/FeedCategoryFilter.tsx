"use client";

import React from "react";
import { Hash } from "lucide-react";

interface FeedCategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
}

const CATEGORIES = [
  { id: "all", label: "Tất cả bài viết" },
  { id: "#hoidap", label: "Hỏi đáp" },
  { id: "#chiase", label: "Chia sẻ kinh nghiệm" },
  { id: "#ielts", label: "IELTS / TOEIC" },
  { id: "#thaoluan", label: "Thảo luận chung" },
];

export const FeedCategoryFilter: React.FC<FeedCategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Lọc bài viết theo chủ đề"
      className="flex items-center gap-5 border-b border-theme overflow-x-auto no-scrollbar"
    >
      {CATEGORIES.map((cat) => {
        const isActive = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(cat.id)}
            className={`relative min-h-[2.75rem] sm:min-h-0 sm:pb-2.5 sm:pt-1 -mb-px text-xs sm:text-[0.8125rem] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer border-b-2 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
              isActive
                ? "border-brand text-brand-text font-extrabold"
                : "border-transparent text-sub hover:text-main font-semibold"
            }`}
          >
            {cat.id !== "all" && <Hash className="w-3 h-3 shrink-0" />}
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
};
