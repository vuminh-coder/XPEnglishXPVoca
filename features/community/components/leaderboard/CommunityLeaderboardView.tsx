"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { topDown } from "@/shared/lib/topDown";
import { useLeaderboardData } from "../../hooks/useLeaderboardData";
import { LeaderboardPeriodFilter } from "./LeaderboardPeriodFilter";
import { LeaderboardPodiumTop3 } from "./LeaderboardPodiumTop3";
import { LeaderboardRanksTable } from "./LeaderboardRanksTable";
import { LeaderboardUserStatusWidget } from "./LeaderboardUserStatusWidget";
import { LeaderboardWeeklyRewardsWidget } from "./LeaderboardWeeklyRewardsWidget";
import { SeasonRankCard } from "./SeasonRankCard";
import { LeaderboardUserStatusSkeleton } from "../skeletons/LeaderboardAsideSkeleton";

interface CommunityLeaderboardViewProps {
  user: any;
  awardXp?: (amt: number) => void;
}

export const CommunityLeaderboardView: React.FC<CommunityLeaderboardViewProps> = ({ user }) => {
  const {
    totalCount,
    loading,
    isAuthPending,
    hasClientHydrated,
    loadError,
    period,
    setPeriod,
    criterion,
    setCriterion,
    searchQuery,
    setSearchQuery,
    top1,
    top2,
    top3,
    currentUserItem,
    userRankNum,
    ranksFiltered,
    refetch,
  } = useLeaderboardData(user);

  const isAuthenticatedUser = Boolean(user && user.id && user.id !== "local_user");
  const isSearching = searchQuery.trim().length > 0;
  const canShowSection = topDown([!hasClientHydrated || isAuthPending || loading]);
  const showLeaderboardBody = canShowSection(0);
  const showOutageNotice =
    showLeaderboardBody && Boolean(loadError) && !top1 && ranksFiltered.length === 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
      {/* Left 8/12: Editorial Unboxed Leaderboard Stage */}
      <div className="lg:col-span-8 lg:pr-8 space-y-6 min-w-0">
        <LeaderboardPeriodFilter
          period={period}
          setPeriod={setPeriod}
          criterion={criterion}
          setCriterion={setCriterion}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {showOutageNotice ? (
          <div
            role="alert"
            className="border border-amber-accent/40 bg-amber-tint rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-section-reveal"
          >
            <div className="space-y-1 min-w-0">
              <p className="text-sm font-bold text-main">
                Không thể tải bảng xếp hạng lúc này
              </p>
              <p className="text-xs text-sub">{loadError}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                void refetch({ forceRefresh: true });
              }}
              className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/40 text-xs font-semibold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : (
          <>
            {!isSearching && (
              <LeaderboardPodiumTop3
                top1={top1}
                top2={top2}
                top3={top3}
                criterion={criterion}
                loading={!showLeaderboardBody}
              />
            )}

            <LeaderboardRanksTable
              ranks={ranksFiltered}
              totalCount={totalCount}
              criterion={criterion}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery("")}
              loading={!showLeaderboardBody}
            />
          </>
        )}
      </div>

      {/* Right 4/12: Hairline-Split Podium Mist Context Sidebar */}
      <aside className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 pb-16 lg:pb-20 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
        {!showLeaderboardBody ? (
          <LeaderboardUserStatusSkeleton />
        ) : (
          <LeaderboardUserStatusWidget
            currentUserItem={currentUserItem}
            userRankNum={userRankNum}
            period={period}
            criterion={criterion}
            isAuthenticatedUser={isAuthenticatedUser}
          />
        )}

        <SeasonRankCard
          paused={!showLeaderboardBody}
          userId={isAuthenticatedUser ? user?.id : null}
        />

        <LeaderboardWeeklyRewardsWidget />
      </aside>
    </div>
  );
};
