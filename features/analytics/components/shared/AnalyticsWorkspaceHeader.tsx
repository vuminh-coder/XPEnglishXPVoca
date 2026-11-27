"use client";
import React from "react";
import { BarChart3, Trophy } from "lucide-react";
import { AnalyticsTabType } from "../../types";

interface AnalyticsWorkspaceHeaderProps {
  activeTab: AnalyticsTabType;
  onChangeTab?: (tab: AnalyticsTabType) => void;
  onPrefetchLeaderboard?: () => void;
}

const TABS: { id: AnalyticsTabType; label: string; Icon: typeof BarChart3; iconClass: string }[] = [
  { id: "ACTIVITIES", label: "Hoạt Động Của Tôi", Icon: BarChart3, iconClass: "text-brand-text" },
  { id: "LEADERBOARD", label: "Bảng Xếp Hạng XP", Icon: Trophy, iconClass: "text-amber-500" },
];

/**
 * Thanh làm việc trang Thống Kê: tiêu đề + dải tab gạch chân đồng bộ phong cách Editorial Studio.
 */
export const AnalyticsWorkspaceHeader: React.FC<AnalyticsWorkspaceHeaderProps> = ({
  activeTab,
  onChangeTab,
  onPrefetchLeaderboard,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
    <div className="min-w-0 pb-1 sm:pb-3">
      <h1 className="text-xl sm:text-2xl font-black text-main font-display leading-tight">
        Thống Kê Học Tập
      </h1>
      <p className="text-xs font-medium text-sub leading-tight mt-0.5">
        Theo dõi tiến độ, thời lượng luyện tập và thứ hạng của bạn
      </p>
    </div>

    <div
      role="tablist"
      aria-label="Chuyển chế độ xem thống kê"
      className="flex items-center gap-6 sm:gap-7 shrink-0 -mb-px overflow-x-auto no-scrollbar"
    >
      {TABS.map(({ id, label, Icon, iconClass }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onMouseEnter={() => {
              if (id === "LEADERBOARD") onPrefetchLeaderboard?.();
            }}
            onFocus={() => {
              if (id === "LEADERBOARD") onPrefetchLeaderboard?.();
            }}
            onClick={() => onChangeTab?.(id)}
            className={`relative pb-2.5 sm:pb-3 pt-1 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer select-none transition-colors border-b-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              isActive
                ? "border-brand text-brand-text font-extrabold"
                : "border-transparent text-sub hover:text-main font-semibold"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? "" : iconClass}`} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  </div>
);
