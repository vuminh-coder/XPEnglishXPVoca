"use client";

import React from "react";

interface FriendsSubTabNavProps {
  activeSubTab: "friends" | "requests" | "suggestions";
  setActiveSubTab: (tab: "friends" | "requests" | "suggestions") => void;
  friendsCount: number;
  requestsCount: number;
  suggestionsCount: number;
}

export const FriendsSubTabNav: React.FC<FriendsSubTabNavProps> = ({
  activeSubTab,
  setActiveSubTab,
  friendsCount,
  requestsCount,
  suggestionsCount,
}) => {
  const tabs: {
    id: "friends" | "requests" | "suggestions";
    label: string;
    count: number;
    highlight?: boolean;
  }[] = [
    { id: "friends", label: "Danh sách bạn bè", count: friendsCount },
    { id: "requests", label: "Lời mời kết bạn", count: requestsCount, highlight: requestsCount > 0 },
    { id: "suggestions", label: "Gợi ý cùng học", count: suggestionsCount },
  ];

  return (
    <div
      role="tablist"
      aria-label="Phân mục bạn bè"
      className="flex items-center gap-5 border-b border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar"
    >
      {tabs.map((tab) => {
        const active = activeSubTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setActiveSubTab(tab.id)}
            className={`relative pb-2.5 pt-1 -mb-px text-xs sm:text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              active
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums leading-none ${
                tab.highlight
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                  : active
                  ? "bg-sky-50 text-[#0059bb] dark:bg-sky-950/60 dark:text-sky-300"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
