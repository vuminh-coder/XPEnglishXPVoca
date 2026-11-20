"use client";

import React from "react";
import Link from "next/link";
import { Flame, Video, MessageSquare, Clock, BookmarkCheck, Target } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { formatPercent } from "@/shared/utils/formatPercent";

interface DashboardHeroGreetingProps {
  user: any;
  userTitle: string;
  savedWordsCount: number;
  xpPercent: number;
  isLoading?: boolean;
  isLoadingCheckin?: boolean;
}

export const DashboardHeroGreeting = React.memo(function DashboardHeroGreeting({
  user,
  userTitle,
  savedWordsCount,
  xpPercent,
  isLoading = false,
  isLoadingCheckin,
}: DashboardHeroGreetingProps) {
  const isActuallyLoading = isLoadingCheckin ?? isLoading;
  const displayName = formatCleanName(user?.fullName || user?.username || user?.email || "Bạn");

  return (
    <div id="dashboard-hero-greeting" className="space-y-4 sm:space-y-5">
      {/* Upper Greeting & User Status (Borderless directly on warm canvas, matching /analytics) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="shrink-0">
            {isActuallyLoading ? (
              <ShimmerCircle size="w-12 h-12 sm:w-13 sm:h-13" />
            ) : (
              <UserAvatar
                avatar={(user as any)?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                imageUrl={user?.imageUrl}
                emoji={user?.avatarEmoji}
                name={displayName}
                size="w-12 h-12 sm:w-13 sm:h-13"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <h1 className="text-[15px] sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display leading-snug">
                <span className="text-slate-600 dark:text-slate-300 font-bold sm:font-extrabold sm:text-slate-900 dark:sm:text-white">
                  Chào mừng trở lại,
                </span>{" "}
                {isActuallyLoading ? (
                  <ShimmerBox className="inline-block h-5 w-24 rounded-md align-middle" />
                ) : (
                  <span>{displayName}!</span>
                )}
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-blue-50/80 dark:bg-slate-800 text-[#0059bb] dark:text-sky-300 text-[11px] font-bold font-mono border border-blue-200/70 dark:border-slate-700/60 shadow-2xs shrink-0 self-start sm:self-center">
                Lv.{user?.level || 1} • {userTitle}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Kiên trì luyện tập từng ngày để bứt phá mục tiêu Tiếng Anh của bạn!
            </p>
          </div>
        </div>

        {/* Quick Shortlink Actions - Hidden on mobile (< sm) as BottomNav already provides direct tabs */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Link
            href="/myvideo"
            className="px-3 py-2 rounded-xl bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
          >
            <Video className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Video/Audio</span>
          </Link>
          <Link
            href="/community"
            className="px-3 py-2 rounded-xl bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
          >
            <MessageSquare className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Cộng đồng</span>
          </Link>
        </div>
      </div>

      {/* 4 Unified Hero Metric Stats (Borderless tonal tiles on mobile/tablet, open horizontal strip on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-0 lg:py-1 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-slate-800">
        {/* Metric 1: Streak (Amber Gold) */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 lg:bg-transparent lg:dark:bg-transparent lg:rounded-none lg:p-0 lg:py-0.5 lg:pr-5 flex items-center gap-2 sm:gap-3 group">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500 dark:bg-amber-600/90 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <Flame className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-6 sm:h-7 w-16 rounded-lg" />
            ) : (
              <div className="text-base sm:text-xl font-black font-display text-slate-900 dark:text-white tabular-nums truncate leading-tight">
                {user?.currentStreak || 1}{" "}
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-sans">
                  ngày
                </span>
              </div>
            )}
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
              <span className="sm:hidden">Chuỗi ngày</span>
              <span className="hidden sm:inline">Chuỗi học liên tiếp</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Study Time (Sky Blue) */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 lg:bg-transparent lg:dark:bg-transparent lg:rounded-none lg:p-0 lg:py-0.5 lg:px-5 flex items-center gap-2 sm:gap-3 group">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-500 dark:bg-sky-600/90 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <Clock className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-6 sm:h-7 w-16 rounded-lg" />
            ) : (
              <div className="text-base sm:text-xl font-black font-display text-slate-900 dark:text-white tabular-nums truncate leading-tight">
                {Math.floor((user?.minutesStudied || 15) / 60)}h {(user?.minutesStudied || 15) % 60}m
              </div>
            )}
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
              <span className="sm:hidden">Thời gian học</span>
              <span className="hidden sm:inline">Thời gian luyện tập</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Saved Words (Emerald Green) */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 lg:bg-transparent lg:dark:bg-transparent lg:rounded-none lg:p-0 lg:py-0.5 lg:px-5 flex items-center gap-2 sm:gap-3 group">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500 dark:bg-emerald-600/90 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <BookmarkCheck className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-6 sm:h-7 w-16 rounded-lg" />
            ) : (
              <div className="text-base sm:text-xl font-black font-display text-slate-900 dark:text-white tabular-nums truncate leading-tight">
                {savedWordsCount}{" "}
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-sans">
                  từ
                </span>
              </div>
            )}
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
              <span className="sm:hidden">Từ tích lũy</span>
              <span className="hidden sm:inline">Vốn từ đã tích lũy</span>
            </div>
          </div>
        </div>

        {/* Metric 4: Total XP & Level Bar (Royal Blue) */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 lg:bg-transparent lg:dark:bg-transparent lg:rounded-none lg:p-0 lg:py-0.5 lg:pl-5 flex items-center gap-2 sm:gap-3 group">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0059bb] dark:bg-blue-600/90 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <Target className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-6 sm:h-7 w-16 rounded-lg" />
            ) : (
              <div className="text-base sm:text-xl font-black font-display text-slate-900 dark:text-white tabular-nums truncate leading-tight">
                {user?.totalXp || 0}{" "}
                <span className="text-xs font-bold text-[#0059bb] dark:text-sky-400 font-sans">
                  XP
                </span>
              </div>
            )}
            <div className="flex items-center gap-1 sm:gap-1.5 mt-1">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 truncate leading-none shrink-0 font-mono">
                Lv.{user?.level || 1}
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.round(xpPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Tiến độ cấp độ XP"
                className="h-1.5 flex-1 min-w-[20px] rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-500"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-bold font-mono text-[#0059bb] dark:text-sky-400 tabular-nums shrink-0 leading-none">
                {formatPercent(xpPercent, { decimals: 0 })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
