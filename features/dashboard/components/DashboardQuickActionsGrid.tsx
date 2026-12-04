"use client";

import React from "react";
import Link from "next/link";
import {
  Headphones,
  Mic,
  FileText,
  Swords,
  type LucideIcon,
} from "lucide-react";

interface QuickActionItem {
  title: string;
  badge: string;
  href: string;
  icon: LucideIcon;
  iconTone: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    title: "Dictation",
    badge: "Nghe chép",
    href: "/study/listening-speaking?mode=dictation",
    icon: Headphones,
    iconTone: "text-emerald-text",
  },
  {
    title: "Shadowing",
    badge: "Nhại giọng AI",
    href: "/study/listening-speaking?mode=shadowing",
    icon: Mic,
    iconTone: "text-brand-text",
  },
  {
    title: "Thi thử đề chuẩn",
    badge: "37 Đề thi chuẩn",
    href: "/study/exam-prep",
    icon: FileText,
    iconTone: "text-crimson-text",
  },
  {
    title: "Đấu trường 1v1",
    badge: "Thách đấu PvP",
    href: "/study/pvp",
    icon: Swords,
    iconTone: "text-amber-text",
  },
];

interface DashboardQuickActionsGridProps {
  variant?: "full" | "inline";
}

export const DashboardQuickActionsGrid = React.memo(function DashboardQuickActionsGrid({
  variant = "full",
}: DashboardQuickActionsGridProps) {
  const isInline = variant === "inline";

  return (
    <div
      data-quick-actions-variant={variant}
      className="py-1 flex flex-col gap-3 h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-main truncate">
          Luyện nhanh 1 chạm
        </h3>
        <Link
          href="/study/practice"
          className="text-xs font-semibold text-brand-text hover:underline cursor-pointer shrink-0"
        >
          Xem tất cả phòng luyện
        </Link>
      </div>

      {/* Borderless Tonal Sheet Links (No card hover bounce per Principle #7) */}
      <div
        className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${
          isInline ? "flex-1 auto-rows-fr" : "content-start lg:grid-cols-4"
        }`}
      >
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <div key={action.title} className="h-full">
              <Link
                href={action.href}
                className="group flex items-center gap-2.5 sm:gap-3 p-3 rounded-xl bg-canvas-subtle/75 hover:bg-surface-hover transition-colors duration-150 h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div className={`w-9 h-9 rounded-lg bg-surface flex items-center justify-center shrink-0 ${action.iconTone}`}>
                  <Icon className="w-4.5 h-4.5 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-main group-hover:text-brand-text transition-colors truncate leading-tight">
                    {action.title}
                  </h4>
                  <p className="text-xs text-sub truncate mt-0.5 leading-tight">
                    {action.badge}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
});
