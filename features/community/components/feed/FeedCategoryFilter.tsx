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
      className="flex items-center gap-5 border-b border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar"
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
            className={`relative pb-2.5 pt-1 -mb-px text-xs sm:text-[13px] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer border-b-2 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              isActive
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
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
