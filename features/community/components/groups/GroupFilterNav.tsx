"use client";

import React from "react";
import { Plus, X } from "lucide-react";

interface GroupFilterNavProps {
  filter: string;
  setFilter: (f: string) => void;
  isCreateOpen: boolean;
  onToggleCreate: () => void;
}

const GROUP_FILTERS = [
  { id: "all", label: "Tất cả nhóm" },
  { id: "joined", label: "Đã tham gia" },
  { id: "exam", label: "Luyện thi TOEIC / IELTS" },
  { id: "speaking", label: "Giao tiếp & IPA" },
];

export const GroupFilterNav: React.FC<GroupFilterNavProps> = ({
  filter,
  setFilter,
  isCreateOpen,
  onToggleCreate,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
      <div
        role="tablist"
        aria-label="Lọc nhóm học tập"
        className="flex items-center gap-5 -mb-px overflow-x-auto no-scrollbar"
      >
        {GROUP_FILTERS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`relative pb-2.5 pt-1 text-xs sm:text-[13px] whitespace-nowrap cursor-pointer border-b-2 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                active
                  ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pb-2 shrink-0 flex items-center justify-end sm:hidden">
        <button
          type="button"
          data-group-create-trigger
          onClick={onToggleCreate}
          className="h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {isCreateOpen ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Đóng</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo nhóm</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
