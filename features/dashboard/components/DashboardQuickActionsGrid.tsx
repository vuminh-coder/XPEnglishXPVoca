"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Headphones,
  Mic,
  FileText,
  Swords,
  type LucideIcon,
} from "lucide-react";
import { DashboardQuickActionsSkeleton } from "./skeletons/DashboardQuickActionsSkeleton";

interface QuickActionItem {
  title: string;
  badge: string;
  href: string;
  icon: LucideIcon;
  iconCircleTone: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    title: "Dictation",
    badge: "Nghe chép",
    href: "/study/listening-speaking?mode=dictation",
    icon: Headphones,
    iconCircleTone: "bg-emerald-tint text-emerald-text",
  },
  {
    title: "Shadowing",
    badge: "Nhại giọng AI",
    href: "/study/listening-speaking?mode=shadowing",
    icon: Mic,
    iconCircleTone: "bg-brand-tint text-brand-text",
  },
  {
    title: "Thi thử đề chuẩn",
    badge: "37 Đề thi chuẩn",
    href: "/study/exam-prep",
    icon: FileText,
    iconCircleTone: "bg-crimson-tint text-crimson-text",
  },
  {
    title: "Đấu trường 1v1",
    badge: "Thách đấu PvP",
    href: "/study/pvp",
    icon: Swords,
    iconCircleTone: "bg-amber-tint text-amber-text",
  },
];

interface DashboardQuickActionsGridProps {
  variant?: "full" | "inline";
  isLoading?: boolean;
}

export const DashboardQuickActionsGrid = React.memo(function DashboardQuickActionsGrid({
  variant = "full",
  isLoading = false,
}: DashboardQuickActionsGridProps) {
  if (isLoading) {
    return <DashboardQuickActionsSkeleton variant={variant} />;
  }

  const isInline = variant === "inline";

  return (
    <div
      data-quick-actions-variant={variant}
      className="py-1 flex flex-col gap-2.5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-main truncate">
          Luyện nhanh 1 chạm
        </h3>
        <Link
          href="/vocabulary"
          className="inline-flex items-center min-h-[2.75rem] sm:min-h-0 px-2 -mx-2 text-xs font-semibold text-brand-text hover:underline cursor-pointer shrink-0"
        >
          Xem tất cả phòng luyện
        </Link>
      </div>

      {/* Bordered Messenger-Pill Action Links (Compact fixed height, concentric icons) */}
      <div
        className={`animate-section-reveal grid grid-cols-2 gap-2.5 ${
          isInline ? "content-start" : "content-start lg:grid-cols-4"
        }`}
      >
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <div key={action.title} className="min-w-0">
              <Link
                href={action.href}
                className="group flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-full bg-surface-input hover:bg-surface border border-theme hover:border-theme-strong transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${action.iconCircleTone}`}
                >
                  <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-[0.8125rem] font-semibold text-main group-hover:text-brand-text transition-colors truncate leading-tight">
                    {action.title}
                  </h4>
                  <p className="text-[0.71875rem] text-sub truncate leading-tight">
                    {action.badge}
                  </p>
                </div>
                <ArrowUpRight
                  className="hidden sm:block w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
});
