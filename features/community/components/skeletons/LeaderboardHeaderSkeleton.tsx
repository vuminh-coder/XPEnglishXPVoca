"use client";

import React from "react";
import { ArrowUpRight, MessageSquare, Trophy, UserPlus, Users } from "lucide-react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

const COMMUNITY_TABS = [
  { id: "FEED", label: "Bảng Tin", Icon: MessageSquare, accent: "text-brand-text", active: false },
  { id: "LEADERBOARD", label: "Xếp Hạng", Icon: Trophy, accent: "text-amber-500", active: true },
  { id: "FRIENDS", label: "Bạn Bè", Icon: UserPlus, accent: "text-sky-600 dark:text-sky-400", active: false },
  { id: "GROUPS", label: "Nhóm Học", Icon: Users, accent: "text-indigo-500 dark:text-indigo-400", active: false },
] as const;

/**
 * Framed workspace header skeleton for `/community/leaderboard`.
 * Keeps title, subtitle, hairline action pill, and 4 real navigation tabs visible immediately.
 */
export function LeaderboardHeaderSkeleton() {
  return (
    <>
      <AppTopHeaderSkeleton
        className="lg:hidden"
        mobileCustomSearchIcon={true}
        showGamificationStats={false}
      />

      <header className="space-y-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display leading-tight">
              Bảng Xếp Hạng Học Viên
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
              Vinh danh top học viên tích lũy XP và thời gian luyện tập nổi bật · Reset 23:59 Chủ Nhật
            </p>
          </div>

          <span className="hidden sm:inline-flex h-9 px-4 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold items-center gap-1.5 shrink-0 whitespace-nowrap">
            <span>Vào luyện tập</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
          </span>
        </div>

        <nav
          role="tablist"
          aria-label="Điều hướng Cộng đồng XP English"
          className="flex items-center gap-3.5 sm:gap-7 -mb-px overflow-x-auto no-scrollbar"
        >
          {COMMUNITY_TABS.map(({ id, label, Icon, accent, active }) => (
            <span
              key={id}
              role="tab"
              aria-selected={active}
              className={`relative min-h-[2.75rem] sm:min-h-0 pb-2.5 pt-1 text-xs sm:text-[0.8125rem] flex items-center gap-1.5 whitespace-nowrap select-none border-b-2 shrink-0 ${
                active
                  ? "border-brand text-brand-text font-extrabold"
                  : "border-transparent text-sub font-semibold"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? "" : accent}`} aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </nav>
      </header>
    </>
  );
}
