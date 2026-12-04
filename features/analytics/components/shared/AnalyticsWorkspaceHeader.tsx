"use client";
import React from "react";
import { BarChart3, Trophy } from "lucide-react";
import { AnalyticsTabType } from "../../types";

interface AnalyticsWorkspaceHeaderProps {
  activeTab: AnalyticsTabType;
  onChangeTab?: (tab: AnalyticsTabType) => void;
  onPrefetchLeaderboard?: () => void;
}

const TABS: {
  id: AnalyticsTabType;
  domId: string;
  panelId: string;
  label: string;
  Icon: typeof BarChart3;
  iconClass: string;
}[] = [
  {
    id: "ACTIVITIES",
    domId: "analytics-tab-activities",
    panelId: "analytics-tabpanel-activities",
    label: "Hoạt động của tôi",
    Icon: BarChart3,
    iconClass: "text-brand-text",
  },
  {
    id: "LEADERBOARD",
    domId: "analytics-tab-leaderboard",
    panelId: "analytics-tabpanel-leaderboard",
    label: "Bảng xếp hạng XP",
    Icon: Trophy,
    iconClass: "text-[var(--color-warning-text)]",
  },
];

/**
 * Thanh làm việc trang Thống kê: tiêu đề + dải tab gạch chân đồng bộ phong cách Editorial Studio.
 */
export const AnalyticsWorkspaceHeader: React.FC<AnalyticsWorkspaceHeaderProps> = ({
  activeTab,
  onChangeTab,
  onPrefetchLeaderboard,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
    <div className="min-w-0 pb-1 sm:pb-3">
      <h1 className="text-xl sm:text-2xl font-black text-main font-display leading-tight">
        Thống kê học tập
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
      {TABS.map(({ id, domId, panelId, label, Icon, iconClass }, idx) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            id={domId}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={panelId}
            tabIndex={isActive ? 0 : -1}
            onMouseEnter={() => {
              if (id === "LEADERBOARD") onPrefetchLeaderboard?.();
            }}
            onFocus={() => {
              if (id === "LEADERBOARD") onPrefetchLeaderboard?.();
            }}
            onClick={() => onChangeTab?.(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const dir = e.key === "ArrowRight" ? 1 : -1;
                const next = TABS[(idx + dir + TABS.length) % TABS.length];
                onChangeTab?.(next.id);
                if (next.id === "LEADERBOARD") onPrefetchLeaderboard?.();
                document.getElementById(next.domId)?.focus();
              }
            }}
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
