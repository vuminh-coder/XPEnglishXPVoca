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
    <div id="dashboard-hero-greeting" className="space-y-4">
      {/* Upper Greeting & Level (Single-tone ink heading, zero split color or mono bullet) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0">
            {isActuallyLoading ? (
              <ShimmerCircle size="w-11 h-11 sm:w-12 sm:h-12" />
            ) : (
              <UserAvatar
                avatar={(user as any)?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                imageUrl={user?.imageUrl}
                emoji={user?.avatarEmoji}
                name={displayName}
                size="w-11 h-11 sm:w-12 sm:h-12"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <h1 className="text-[1.125rem] sm:text-2xl font-bold tracking-tight text-main font-display leading-[1.28]">
              {isActuallyLoading ? (
                <span>
                  Chào{" "}
                  <ShimmerBox className="inline-block h-5 w-24 rounded-md align-middle" />
                  , đang mở buổi học hôm nay
                </span>
              ) : (
                <span>Chào {displayName}, tiếp tục buổi học hôm nay</span>
              )}
            </h1>
            <p className="text-xs font-medium text-sub tabular-nums">
              Cấp {user?.level || 1}, {userTitle}
            </p>
          </div>
        </div>

        {/* Quiet Direct Utilities on Tablet/Desktop */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Link
            href="/myvideo"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Video className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Video của tôi</span>
          </Link>
          <Link
            href="/community"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Cộng đồng</span>
          </Link>
        </div>
      </div>

      {/* Quiet Borderless Learning Metrics (Compact on 375px Mobile so MissionDeck appears above fold) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-0 pt-2 border-t border-theme lg:divide-x lg:divide-[var(--xp-border)]">
        {/* Metric 1: Streak */}
        <div className="py-1.5 px-2.5 lg:px-0 lg:pr-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Flame className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-5 w-14 rounded" />
            ) : (
              <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
                {user?.currentStreak ?? 0}{" "}
                <span className="text-xs font-medium text-sub">ngày liên tiếp</span>
              </div>
            )}
          </div>
        </div>

        {/* Metric 2: Study Time */}
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-5 w-16 rounded" />
            ) : (
              <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
                {Math.floor((user?.minutesStudied ?? 0) / 60)}h {(user?.minutesStudied ?? 0) % 60}m{" "}
                <span className="text-xs font-medium text-sub">đã học</span>
              </div>
            )}
          </div>
        </div>

        {/* Metric 3: Saved Words */}
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <BookmarkCheck className="w-4 h-4 text-emerald-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-5 w-14 rounded" />
            ) : (
              <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
                {savedWordsCount}{" "}
                <span className="text-xs font-medium text-sub">từ đã lưu</span>
              </div>
            )}
          </div>
        </div>

        {/* Metric 4: Level Progress */}
        <div className="py-1.5 px-2.5 lg:px-0 lg:pl-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {isActuallyLoading ? (
              <ShimmerBox className="h-5 w-16 rounded" />
            ) : (
              <div className="flex items-center justify-between gap-2 text-sm sm:text-base font-bold text-main tabular-nums leading-tight">
                <span>{user?.totalXp || 0} XP</span>
                <span className="text-xs font-semibold text-brand-text">
                  {formatPercent(xpPercent, { decimals: 0 })}
                </span>
              </div>
            )}
            <div
              role="progressbar"
              aria-valuenow={Math.round(xpPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến độ cấp độ XP"
              className="h-1.5 w-full rounded-full bg-canvas-subtle lg:bg-theme mt-1 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
