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
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display truncate">
            Bảng Xếp Hạng
          </h3>
        </div>

        <Link
          href="/community/leaderboard"
          className="text-[11px] sm:text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline shrink-0 whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
        >
          <span className="sm:hidden">Tất cả →</span>
          <span className="hidden sm:inline">Xem tất cả →</span>
        </Link>
      </div>

      {/* 2. Dual Unboxed Underline Tabs: Period (Left) & Criterion (Right Corner) */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800">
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
                className={`relative pb-2 text-xs transition-colors cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                  isActive
                    ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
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
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              leaderboardCriterion === "time"
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
            }`}
          >
            <Clock className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Thời gian học</span>
          </button>

          <button
            type="button"
            aria-pressed={leaderboardCriterion === "xp"}
            onClick={() => setLeaderboardCriterion("xp")}
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              leaderboardCriterion === "xp"
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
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
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShimmerBox className="w-4 h-4 rounded" />
                <ShimmerCircle size="w-6 h-6" />
                <ShimmerBox className="h-3.5 w-24 rounded" />
              </div>
              <ShimmerBox className="h-4 w-12 rounded" />
            </div>

            {/* Top 3 Podium Hairline Shimmer Rows */}
            <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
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
                      <span className="font-mono text-[11px] font-black text-slate-400/60">{idx + 1}</span>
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
                className="flex items-center justify-between p-2.5 rounded-xl bg-blue-100/70 dark:bg-blue-950/50"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    suppressHydrationWarning
                    className="text-xs font-black text-[#0059bb] dark:text-sky-400 font-mono shrink-0"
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
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Bạn (Hiện tại)
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-[#0059bb] text-white shrink-0 tabular-nums">
                  {leaderboardCriterion === "xp"
                    ? `${user?.totalXp || 0} XP`
                    : `${user?.minutesStudied || 0}m`}
                </span>
              </div>

              {/* Top 3 Leaders */}
              <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {topLeaders.map((leader: LeaderboardLeader, idx: number) => {
                  const displayScore =
                    leaderboardCriterion === "xp"
                      ? `${leader.xp} XP`
                      : `${leader.minutesStudied ?? Math.max(5, Math.round(leader.xp / 10))}m`;

                  return (
                    <div
                      key={leader.id || idx}
                      className="flex items-center justify-between py-2.5 px-1.5 hover:bg-white/75 dark:hover:bg-slate-800/45 rounded-lg transition-colors"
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
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {leader.fullName}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0 tabular-nums">
                        {displayScore}
                      </span>
                    </div>
                  );
                })}
              </div>

              {topLeaders.length < 3 && (
                <Link
                  href="/community"
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 hover:border-[#0059bb]/50 dark:hover:border-sky-500/50 hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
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
