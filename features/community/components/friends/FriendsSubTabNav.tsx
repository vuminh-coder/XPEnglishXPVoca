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
      className="flex items-center gap-5 border-b border-theme overflow-x-auto no-scrollbar"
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
            className={`relative min-h-[2.25rem] sm:min-h-0 pb-2.5 pt-1 -mb-px text-xs sm:text-[0.8125rem] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
              active
                ? "border-brand text-brand-text font-extrabold"
                : "border-transparent text-sub hover:text-main font-semibold"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[0.625rem] font-extrabold tabular-nums leading-none ${
                tab.highlight
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                  : active
                  ? "bg-brand-tint text-brand-text"
                  : "bg-canvas-subtle text-sub"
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
