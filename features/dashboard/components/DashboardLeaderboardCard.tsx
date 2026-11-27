"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Clock, Award, UserPlus } from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export interface LeaderboardLeader {
  id?: string;
  fullName: string;
  username?: string;
  xp: number;
  minutesStudied?: number;
  avatarUrl?: string;
  imageUrl?: string;
  avatar?: string;
  avatarEmoji?: string;
}

interface DashboardLeaderboardCardProps {
  leaderboardTab: "week" | "month";
  setLeaderboardTab: (tab: "week" | "month") => void;
  leaderboardCriterion: "time" | "xp";
  setLeaderboardCriterion: (criterion: "time" | "xp") => void;
  isLoadingLeaderboard: boolean;
  userRankInLeaderboard: number;
  user: any;
  topLeaders: LeaderboardLeader[];
}

export const DashboardLeaderboardCard = React.memo(function DashboardLeaderboardCard({
  leaderboardTab,
  setLeaderboardTab,
  leaderboardCriterion,
  setLeaderboardCriterion,
  isLoadingLeaderboard,
  userRankInLeaderboard,
  user,
  topLeaders,
}: DashboardLeaderboardCardProps) {
  return (
    <div
      suppressHydrationWarning
      className="space-y-3.5"
    >
      {/* 1. Header with Trophy and View All */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-500 min-w-0">
          <Trophy className="w-4 h-4 stroke-[2.2] shrink-0" />
          <h3 className="text-sm font-bold text-main font-display truncate">
            Bảng Xếp Hạng
          </h3>
        </div>

        <Link
          href="/community/leaderboard"
          className="text-[11px] sm:text-xs font-bold text-brand-text hover:underline shrink-0 whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="sm:hidden">Tất cả →</span>
          <span className="hidden sm:inline">Xem tất cả →</span>
        </Link>
      </div>

      {/* 2. Dual Unboxed Underline Tabs: Period (Left) & Criterion (Right Corner) */}
      <div className="flex items-center justify-between gap-3 border-b border-theme">
        <div
          role="group"
          aria-label="Chọn chu kỳ bảng xếp hạng"
          className="flex items-center gap-3.5 shrink-0"
        >
          {(["week", "month"] as const).map((tab) => {
            const isActive = leaderboardTab === tab;
            const label = tab === "week" ? "Tuần" : "Tháng";

            return (
              <button
                key={tab}
                type="button"
                aria-pressed={isActive}
                onClick={() => setLeaderboardTab(tab)}
                className={`relative pb-2 text-xs transition-colors cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isActive
                    ? "border-brand text-brand-text font-bold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Chọn tiêu chí xếp hạng"
          className="flex items-center gap-3.5 sm:gap-5 shrink-0"
        >
          <button
            type="button"
            aria-pressed={leaderboardCriterion === "time"}
            onClick={() => setLeaderboardCriterion("time")}
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              leaderboardCriterion === "time"
                ? "border-brand text-brand-text font-bold"
                : "border-transparent text-sub hover:text-main font-semibold"
            }`}
          >
            <Clock className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Thời gian học</span>
          </button>

          <button
            type="button"
            aria-pressed={leaderboardCriterion === "xp"}
            onClick={() => setLeaderboardCriterion("xp")}
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              leaderboardCriterion === "xp"
                ? "border-brand text-brand-text font-bold"
                : "border-transparent text-sub hover:text-main font-semibold"
            }`}
          >
            <Award className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Điểm XP</span>
          </button>
        </div>
      </div>

      {/* 3. Leaderboard Rows (Unboxed Hairline List) */}
      <div suppressHydrationWarning className="min-h-[150px]">
        {isLoadingLeaderboard ? (
          <div className="space-y-1.5">
            {/* User Row Shimmer */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-tint/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShimmerBox className="w-4 h-4 rounded" />
                <ShimmerCircle size="w-6 h-6" />
                <ShimmerBox className="h-3.5 w-24 rounded" />
              </div>
              <ShimmerBox className="h-4 w-12 rounded" />
            </div>

            {/* Top 3 Podium Hairline Shimmer Rows */}
            <div className="divide-y divide-[var(--xp-border)]">
              {[
                "bg-amber-400/20",
                "bg-slate-200/60 dark:bg-slate-700/50",
                "bg-amber-600/15",
              ].map((badgeStyle, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2.5 px-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-md ${badgeStyle}`}>
                      <span className="font-mono text-[11px] font-black text-muted-theme">{idx + 1}</span>
                    </span>
                    <ShimmerCircle size="w-6 h-6" />
                    <ShimmerBox className="h-3.5 w-28 rounded" />
                  </div>
                  <ShimmerBox className="h-4 w-12 rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${leaderboardTab}-${leaderboardCriterion}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
              className="space-y-1.5"
            >
              {/* User Row (Live Synced) */}
              <div
                suppressHydrationWarning
                className="flex items-center justify-between p-2.5 rounded-xl bg-brand-tint"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    suppressHydrationWarning
                    className="text-xs font-black text-brand-text font-mono shrink-0"
                  >
                    #{userRankInLeaderboard}
                  </span>
                  <UserAvatar
                    avatar={(user as any)?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                    imageUrl={user?.imageUrl}
                    emoji={user?.avatarEmoji}
                    name={user?.fullName || user?.username || "Bạn"}
                    size="w-6 h-6"
                  />
                  <span className="text-xs font-bold text-main truncate">
                    Bạn (Hiện tại)
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-brand text-white shrink-0 tabular-nums">
                  {leaderboardCriterion === "xp"
                    ? `${user?.totalXp || 0} XP`
                    : `${user?.minutesStudied || 0}m`}
                </span>
              </div>

              {/* Top 3 Leaders */}
              <div className="divide-y divide-[var(--xp-border)]">
                {topLeaders.map((leader: LeaderboardLeader, idx: number) => {
                  const displayScore =
                    leaderboardCriterion === "xp"
                      ? `${leader.xp} XP`
                      : `${leader.minutesStudied ?? Math.max(5, Math.round(leader.xp / 10))}m`;

                  return (
                    <div
                      key={leader.id || idx}
                      className="flex items-center justify-between py-2.5 px-1.5 hover:bg-surface/80 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-md text-xs font-mono font-black ${
                            idx === 0
                              ? "bg-amber-400/20 text-amber-700 dark:text-amber-400"
                              : idx === 1
                              ? "bg-slate-200/70 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300"
                              : "bg-amber-600/15 text-amber-700 dark:text-amber-500"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <UserAvatar
                          avatar={leader.avatarUrl || leader.imageUrl || leader.avatar}
                          imageUrl={leader.imageUrl}
                          emoji={leader.avatarEmoji}
                          name={leader.fullName || leader.username || "Học viên"}
                          size="w-6 h-6"
                        />
                        <span className="text-xs font-semibold text-main truncate">
                          {leader.fullName}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-sub shrink-0 tabular-nums">
                        {displayScore}
                      </span>
                    </div>
                  );
                })}
              </div>

              {topLeaders.length < 3 && (
                <Link
                  href="/community"
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-theme-strong text-xs font-semibold text-sub hover:text-brand-text hover:border-brand/50 hover:bg-brand-tint/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <UserPlus className="w-3.5 h-3.5 stroke-[2.2]" />
                  <span>Còn {3 - topLeaders.length} vị trí — mời bạn bè cùng học</span>
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
});
