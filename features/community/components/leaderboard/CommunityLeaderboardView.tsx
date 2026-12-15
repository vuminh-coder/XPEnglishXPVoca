"use client";

import React from "react";
import { useLeaderboardData } from "../../hooks/useLeaderboardData";
import { LeaderboardPeriodFilter } from "./LeaderboardPeriodFilter";
import { LeaderboardPodiumTop3 } from "./LeaderboardPodiumTop3";
import { LeaderboardRanksTable } from "./LeaderboardRanksTable";
import { LeaderboardUserStatusWidget } from "./LeaderboardUserStatusWidget";
import { LeaderboardWeeklyRewardsWidget } from "./LeaderboardWeeklyRewardsWidget";
import { SeasonRankCard } from "./SeasonRankCard";

interface CommunityLeaderboardViewProps {
  user: any;
  awardXp?: (amt: number) => void;
}

export const CommunityLeaderboardView: React.FC<CommunityLeaderboardViewProps> = ({ user }) => {
  const {
    totalCount,
    loading,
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
  } = useLeaderboardData(user);

  const isAuthenticatedUser = Boolean(user && user.id && user.id !== "local_user");
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
      {/* Left 8/12: Editorial Unboxed Leaderboard Stage */}
      <div className="lg:col-span-8 lg:pr-8 space-y-6 min-w-0">
        {loadError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-amber-tint border border-amber-accent/35 text-xs font-medium text-amber-text"
          >
            {loadError}
          </div>
        )}

        <LeaderboardPeriodFilter
          period={period}
          setPeriod={setPeriod}
          criterion={criterion}
          setCriterion={setCriterion}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {!isSearching && (
          <LeaderboardPodiumTop3
            top1={top1}
            top2={top2}
            top3={top3}
            criterion={criterion}
            loading={loading}
          />
        )}

        <LeaderboardRanksTable
          ranks={ranksFiltered}
          totalCount={totalCount}
          criterion={criterion}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery("")}
          loading={loading}
        />
      </div>

      {/* Right 4/12: Hairline-Split Podium Mist Context Sidebar */}
      <aside className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-5 divide-y divide-[var(--xp-border)] [&>*:not(:first-child)]:pt-5">
        <LeaderboardUserStatusWidget
          currentUserItem={currentUserItem}
          userRankNum={userRankNum}
          period={period}
          criterion={criterion}
          isAuthenticatedUser={isAuthenticatedUser}
        />

        <SeasonRankCard />

        <LeaderboardWeeklyRewardsWidget />
      </aside>
    </div>
  );
};
