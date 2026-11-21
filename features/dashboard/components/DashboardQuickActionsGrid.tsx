"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Headphones,
  Mic,
  FileText,
  Swords,
  type LucideIcon,
} from "lucide-react";

interface QuickActionItem {
  title: string;
  mobileTitle?: string;
  badge: string;
  mobileBadge: string;
  href: string;
  icon: LucideIcon;
  gradient: string;
  shadow: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    title: "Luyện Nghe",
    badge: "Audio Studio & Sóng âm",
    mobileBadge: "Audio & Sóng âm",
    href: "/study/dictation",
    icon: Headphones,
    gradient: "from-emerald-500 to-teal-600",
    shadow: "shadow-emerald-500/25",
  },
  {
    title: "Shadowing",
    mobileTitle: "Shadowing",
    badge: "Nhại giọng AI 6 tiêu chí",
    mobileBadge: "Nhại giọng AI",
    href: "/study/shadowing",
    icon: Mic,
    gradient: "from-[#0059bb] to-indigo-600",
    shadow: "shadow-blue-500/25",
  },
  {
    title: "Thi Thử Đề Chuẩn",
    mobileTitle: "Thi Thử Chuẩn",
    badge: "37 Đề TOEIC & IELTS",
    mobileBadge: "37 Đề thi chuẩn",
    href: "/study/exam-prep",
    icon: FileText,
    gradient: "from-rose-500 to-red-600",
    shadow: "shadow-rose-500/25",
  },
  {
    title: "Đấu Trường 1v1",
    badge: "Thách đấu Realtime",
    mobileBadge: "Thách đấu PvP",
    href: "/study/pvp",
    icon: Swords,
    gradient: "from-amber-500 to-orange-500",
    shadow: "shadow-amber-500/25",
  },
];

interface DashboardQuickActionsGridProps {
  /**
   * "full"   — full-width row, 4 tiles on desktop (default, used on Mobile/Tablet below the bento grid).
   * "inline" — compact 2×2 grid designed to sit inside the 7/12 desktop column.
   */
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
      {/* 1. Clean Text Header directly on warm paper canvas (borderless block matching /analytics) */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate">
          <span className="sm:hidden">Không Gian Luyện Tập</span>
          <span className="hidden sm:inline">
            {isInline ? "Truy Cập Nhanh Phòng Học" : "Truy Cập Nhanh Không Gian Học Tập"}
          </span>
        </h3>
        <Link
          href="/study"
          className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline flex items-center gap-0.5 group transition-colors cursor-pointer shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
        >
          <span className="hidden sm:inline">
            {isInline ? "Tất cả phòng học" : "Khám phá toàn bộ"}
          </span>
          <span className="sm:hidden font-semibold">Xem tất cả</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* 2. Open Borderless Tonal Quick Action Tiles on #fffefb canvas */}
      <div
        className={`grid grid-cols-2 gap-2 sm:gap-3 ${
          isInline ? "flex-1 auto-rows-fr" : "content-start lg:grid-cols-4"
        }`}
      >
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <motion.div
              key={action.title}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 350, damping: 20 }}
              className="h-full"
            >
              <Link
                href={action.href}
                className="group flex items-center justify-between gap-2 sm:gap-2.5 p-2.5 sm:p-3.5 rounded-xl bg-slate-100/75 hover:bg-slate-200/75 dark:bg-slate-900/75 dark:hover:bg-slate-800/85 transition-colors duration-150 relative h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div
                    className={`w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${action.gradient} text-white flex items-center justify-center shrink-0 shadow-sm ${action.shadow} group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors leading-tight">
                      <span className="sm:hidden">{action.mobileTitle || action.title}</span>
                      <span className="hidden sm:inline">{action.title}</span>
                    </h4>
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-tight">
                      <span className="sm:hidden">{action.mobileBadge}</span>
                      <span className="hidden sm:inline">{action.badge}</span>
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
});
