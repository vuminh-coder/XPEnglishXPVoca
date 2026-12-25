"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Clock, Award, UserPlus } from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export interface LeaderboardLeader {
  id?: string;
  rank?: number;
  fullName: string;
  username?: string;
  xp: number;
  minutesStudied?: number;
  computedMinutes?: number;
  avatarUrl?: string;
  imageUrl?: string;
  avatar?: string;
  avatarEmoji?: string;
  isCurrentUser?: boolean;
}

interface DashboardLeaderboardCardProps {
  leaderboardTab: "week" | "month";
  setLeaderboardTab: (tab: "week" | "month") => void;
  leaderboardCriterion: "time" | "xp";
  setLeaderboardCriterion: (criterion: "time" | "xp") => void;
  isLoadingLeaderboard: boolean;
  userRankInLeaderboard: number | null;
  user: any;
  topLeaders: LeaderboardLeader[];
  pinnedUser?: LeaderboardLeader | null;
  isUserInTop?: boolean;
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
  pinnedUser,
  isUserInTop,
}: DashboardLeaderboardCardProps) {
  const emptyPeriodMessage =
    leaderboardTab === "month"
      ? "Tháng mới vừa bắt đầu. Học một bài để lên bảng xếp hạng."
      : "Tuần mới vừa bắt đầu. Học một bài để lên bảng xếp hạng.";

  const detectedUserInTop =
    typeof isUserInTop === "boolean"
      ? isUserInTop
      : topLeaders.some(
          (l) => Boolean(l.isCurrentUser || (user?.id && l.id && String(l.id) === String(user.id)))
        );

  const effectivePinnedUser: LeaderboardLeader | null =
    topLeaders.length > 0 && !detectedUserInTop ? (pinnedUser ?? null) : null;
  return (
    <div suppressHydrationWarning className="space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-text min-w-0">
          <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">
            Bảng xếp hạng
          </h3>
        </div>

        <Link
          href="/community/leaderboard"
          className="text-xs font-semibold text-brand-text hover:underline shrink-0 whitespace-nowrap"
        >
          Xem toàn bảng
        </Link>
      </div>

      {/* Period & Criterion Underline Tabs */}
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
                className={`relative pb-2 text-xs transition-colors cursor-pointer border-b-2 -mb-px whitespace-nowrap ${
                  isActive
                    ? "border-brand text-brand-text font-semibold"
                    : "border-transparent text-sub hover:text-main font-medium"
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
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap ${
              leaderboardCriterion === "time"
                ? "border-brand text-brand-text font-semibold"
                : "border-transparent text-sub hover:text-main font-medium"
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thời gian</span>
          </button>

          <button
            type="button"
            aria-pressed={leaderboardCriterion === "xp"}
            onClick={() => setLeaderboardCriterion("xp")}
            className={`relative pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px whitespace-nowrap ${
              leaderboardCriterion === "xp"
                ? "border-brand text-brand-text font-semibold"
                : "border-transparent text-sub hover:text-main font-medium"
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>XP</span>
          </button>
        </div>
      </div>

      {/* Hairline Leaderboard Rows */}
      <div suppressHydrationWarning className="min-h-[9.375rem]">
        {isLoadingLeaderboard ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-brand-tint/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShimmerBox className="w-4 h-4 rounded" />
                <ShimmerCircle size="w-6 h-6" />
                <ShimmerBox className="h-3.5 w-24 rounded" />
              </div>
              <ShimmerBox className="h-4 w-12 rounded" />
            </div>

            <div className="divide-y divide-[var(--xp-border)]">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2.5 px-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0 flex items-center justify-center w-5 h-5 rounded-md bg-canvas-subtle">
                      <span className="text-xs font-semibold tabular-nums text-muted-theme">{idx + 1}</span>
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
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="space-y-1.5"
            >
              {topLeaders.length === 0 ? (
                <div
                  data-testid="leaderboard-empty-state"
                  className="py-6 px-3 text-center space-y-2 rounded-lg bg-canvas-subtle/60 border border-dashed border-theme"
                >
                  <p className="text-xs sm:text-sm text-sub leading-relaxed">
                    {emptyPeriodMessage}
                  </p>
                  <Link
                    href="/study/listening-speaking"
                    className="inline-block text-xs font-semibold text-brand-text hover:underline"
                  >
                    Bắt đầu một bài học
                  </Link>
                </div>
              ) : (
                <>
                  {/* Pinned User Row ONLY when user is outside displayed Top rows */}
                  {effectivePinnedUser && (
                    <div
                      suppressHydrationWarning
                      data-testid="leaderboard-pinned-user"
                      className="flex items-center justify-between p-2.5 rounded-lg bg-brand-tint"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          suppressHydrationWarning
                          className="text-xs font-bold text-brand-text tabular-nums shrink-0"
                        >
                          #{effectivePinnedUser.rank ?? userRankInLeaderboard ?? "-"}
                        </span>
                        <UserAvatar
                          avatar={
                            effectivePinnedUser.avatarUrl ||
                            effectivePinnedUser.imageUrl ||
                            effectivePinnedUser.avatar ||
                            (user as any)?.avatarUrl ||
                            user?.imageUrl ||
                            (user as any)?.avatar
                          }
                          imageUrl={effectivePinnedUser.imageUrl || user?.imageUrl}
                          emoji={effectivePinnedUser.avatarEmoji || user?.avatarEmoji}
                          name={user?.fullName || user?.username || "Bạn"}
                          size="w-6 h-6"
                        />
                        <span className="text-xs font-semibold text-main truncate">
                          Bạn
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand text-[var(--color-primary-contrast)] shrink-0 tabular-nums">
                        {leaderboardCriterion === "xp"
                          ? `${effectivePinnedUser.xp ?? 0} XP`
                          : `${effectivePinnedUser.computedMinutes ?? effectivePinnedUser.minutesStudied ?? 0}m`}
                      </span>
                    </div>
                  )}

                  {/* Top Leaders List */}
                  <div className="divide-y divide-[var(--xp-border)]">
                    {topLeaders.map((leader: LeaderboardLeader, idx: number) => {
                      const rowRank = leader.rank ?? idx + 1;
                      const isRowCurrentUser = Boolean(
                        leader.isCurrentUser ||
                          (user?.id && leader.id && String(leader.id) === String(user.id))
                      );
                      const rowMinutes =
                        leader.computedMinutes ?? leader.minutesStudied ?? 0;
                      const displayScore =
                        leaderboardCriterion === "xp"
                          ? `${leader.xp ?? 0} XP`
                          : `${rowMinutes}m`;

                      return (
                        <div
                          key={leader.id || idx}
                          data-testid={
                            isRowCurrentUser ? "leaderboard-highlighted-user" : undefined
                          }
                          className={`flex items-center justify-between py-2.5 px-2 rounded-lg transition-colors ${
                            isRowCurrentUser
                              ? "bg-brand-tint"
                              : "hover:bg-surface-hover"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-md text-xs font-semibold tabular-nums ${
                                isRowCurrentUser
                                  ? "text-brand-text font-bold"
                                  : rowRank === 1
                                  ? "bg-amber-tint text-amber-text"
                                  : "bg-canvas-subtle text-sub"
                              }`}
                            >
                              {isRowCurrentUser ? `#${rowRank}` : rowRank}
                            </span>
                            <UserAvatar
                              avatar={leader.avatarUrl || leader.imageUrl || leader.avatar}
                              imageUrl={leader.imageUrl}
                              emoji={leader.avatarEmoji}
                              name={leader.fullName || leader.username || "Học viên"}
                              size="w-6 h-6"
                            />
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`text-xs truncate ${
                                  isRowCurrentUser
                                    ? "font-semibold text-main"
                                    : "font-medium text-main"
                                }`}
                              >
                                {leader.fullName}
                              </span>
                              {isRowCurrentUser && (
                                <span className="text-[0.6875rem] font-semibold text-brand-text shrink-0">
                                  (Bạn)
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-xs font-semibold shrink-0 tabular-nums ${
                              isRowCurrentUser
                                ? "px-2.5 py-0.5 rounded-full bg-brand text-[var(--color-primary-contrast)]"
                                : "text-sub"
                            }`}
                          >
                            {displayScore}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {topLeaders.length < 3 && (
                    <Link
                      href="/community/friends"
                      className="flex items-center justify-center gap-2 p-2.5 rounded-full border border-dashed border-theme-strong text-xs font-medium text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Còn {3 - topLeaders.length} vị trí, mời bạn bè cùng học</span>
                    </Link>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
});
