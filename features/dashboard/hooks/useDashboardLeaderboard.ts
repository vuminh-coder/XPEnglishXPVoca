"use client";

import { useEffect, useMemo, useState } from "react";
import { useDashboardStore } from "@/stores/dashboardStore";
import type { LeaderboardLeader } from "@/features/dashboard/components/DashboardLeaderboardCard";

export interface DashboardLeaderboardEntry extends LeaderboardLeader {
  rank: number;
  computedMinutes: number;
  isCurrentUser?: boolean;
}

export interface ResolvedDashboardLeaderboard {
  topLeaders: DashboardLeaderboardEntry[];
  pinnedUser: DashboardLeaderboardEntry | null;
  userRankInLeaderboard: number | null;
  isUserInTop: boolean;
  isEmptyPeriod: boolean;
}

function isRealAuthenticatedUser(user: any): boolean {
  const id = user?.id;
  if (!id) return false;
  const s = String(id);
  return s !== "local_user" && !s.startsWith("local_user") && !s.startsWith("guest");
}

function getPeriodicMinutes(item: any): number {
  if (typeof item?.minutesStudied === "number" && !Number.isNaN(item.minutesStudied)) {
    return Math.max(0, Math.round(item.minutesStudied));
  }
  return 0;
}

/**
 * Resolves Top 3 leaderboard rows and the pinned "Bạn" row strictly from periodic data.
 * Ensures the same period metric & rank source for both list and pinned row, highlights the user
 * directly inside topLeaders without duplicating when in top, and exposes true rank outside top.
 */
export function resolveDashboardLeaderboardView({
  leaders,
  currentUserSummary,
  user,
  leaderboardCriterion,
  topLimit = 3,
}: {
  leaders: any[];
  currentUserSummary?: any | null;
  user?: any;
  leaderboardCriterion: "time" | "xp";
  topLimit?: number;
}): ResolvedDashboardLeaderboard {
  const normalizedList: Omit<DashboardLeaderboardEntry, "rank">[] = Array.isArray(leaders)
    ? leaders.map((item) => ({
        ...item,
        xp: Math.max(0, Number(item?.xp ?? 0)),
        minutesStudied: getPeriodicMinutes(item),
        computedMinutes: getPeriodicMinutes(item),
      }))
    : [];

  if (normalizedList.length === 0) {
    return {
      topLeaders: [],
      pinnedUser: null,
      userRankInLeaderboard: null,
      isUserInTop: false,
      isEmptyPeriod: true,
    };
  }

  const sortedRaw = [...normalizedList].sort((a, b) => {
    if (leaderboardCriterion === "time") {
      if (b.computedMinutes !== a.computedMinutes) {
        return b.computedMinutes - a.computedMinutes;
      }
      if ((b.xp || 0) !== (a.xp || 0)) {
        return (b.xp || 0) - (a.xp || 0);
      }
    } else {
      if ((b.xp || 0) !== (a.xp || 0)) {
        return (b.xp || 0) - (a.xp || 0);
      }
      if (b.computedMinutes !== a.computedMinutes) {
        return b.computedMinutes - a.computedMinutes;
      }
    }
    return String(a.id ?? "").localeCompare(String(b.id ?? ""));
  });

  const authed = isRealAuthenticatedUser(user);
  const userIdStr = authed ? String(user.id) : null;

  const sortedWithRank: DashboardLeaderboardEntry[] = sortedRaw.map((item, idx) => {
    const isMe = Boolean(
      userIdStr && item.id !== undefined && String(item.id) === userIdStr
    );
    return {
      ...item,
      rank: idx + 1,
      isCurrentUser: isMe,
    };
  });

  const topLeaders = sortedWithRank.slice(0, topLimit);
  const inTopEntry = topLeaders.find((item) => item.isCurrentUser);

  if (inTopEntry) {
    return {
      topLeaders,
      pinnedUser: null,
      userRankInLeaderboard: inTopEntry.rank,
      isUserInTop: true,
      isEmptyPeriod: false,
    };
  }

  if (!authed) {
    return {
      topLeaders,
      pinnedUser: null,
      userRankInLeaderboard: null,
      isUserInTop: false,
      isEmptyPeriod: false,
    };
  }

  const outsideInList = sortedWithRank.find((item) => item.isCurrentUser);
  if (outsideInList) {
    return {
      topLeaders,
      pinnedUser: {
        ...outsideInList,
        fullName: "Bạn",
        isCurrentUser: true,
      },
      userRankInLeaderboard: outsideInList.rank,
      isUserInTop: false,
      isEmptyPeriod: false,
    };
  }

  if (
    currentUserSummary &&
    (!userIdStr || !currentUserSummary.id || String(currentUserSummary.id) === userIdStr)
  ) {
    const summaryRank =
      typeof currentUserSummary.rank === "number" && currentUserSummary.rank > 0
        ? currentUserSummary.rank
        : sortedWithRank.length + 1;
    const summaryMins = getPeriodicMinutes(currentUserSummary);
    const summaryXp = Math.max(0, Number(currentUserSummary.xp ?? 0));

    return {
      topLeaders,
      pinnedUser: {
        id: String(currentUserSummary.id ?? userIdStr),
        rank: summaryRank,
        fullName: "Bạn",
        username: currentUserSummary.username || user?.username,
        xp: summaryXp,
        minutesStudied: summaryMins,
        computedMinutes: summaryMins,
        avatarUrl: currentUserSummary.avatarUrl || user?.avatarUrl || user?.imageUrl,
        imageUrl: currentUserSummary.imageUrl || user?.imageUrl,
        avatar: currentUserSummary.avatar || user?.avatar,
        avatarEmoji: currentUserSummary.avatarEmoji || user?.avatarEmoji,
        isCurrentUser: true,
      },
      userRankInLeaderboard: summaryRank,
      isUserInTop: false,
      isEmptyPeriod: false,
    };
  }

  const zeroRank = sortedWithRank.length + 1;
  return {
    topLeaders,
    pinnedUser: {
      id: userIdStr!,
      rank: zeroRank,
      fullName: "Bạn",
      username: user?.username,
      xp: 0,
      minutesStudied: 0,
      computedMinutes: 0,
      avatarUrl: user?.avatarUrl || user?.imageUrl,
      imageUrl: user?.imageUrl,
      avatar: user?.avatar,
      avatarEmoji: user?.avatarEmoji,
      isCurrentUser: true,
    },
    userRankInLeaderboard: zeroRank,
    isUserInTop: false,
    isEmptyPeriod: false,
  };
}

export function useDashboardLeaderboard(
  leaderboardTab: "week" | "month",
  leaderboardCriterion: "time" | "xp",
  user: any,
  enabled = true
) {
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [serverCurrentUser, setServerCurrentUser] = useState<any | null>(null);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState<boolean>(true);
  const currentUserId = user?.id ? String(user.id) : "guest";

  /* eslint-disable react-hooks/set-state-in-effect -- SWR instant leaderboard cache hydration */
  useEffect(() => {
    if (!enabled) {
      setIsLoadingLeaderboard(true);
      return;
    }

    let isMounted = true;
    const lbKey = `${leaderboardTab}_${leaderboardCriterion}`;
    const lbCacheKey = `xp_voca_lb_${leaderboardTab}_${leaderboardCriterion}_${currentUserId}`;

    const cachedLb = useDashboardStore.getState().leaderboardCache[lbKey];
    if (cachedLb && Array.isArray(cachedLb.data)) {
      setLeaderboardData(cachedLb.data);
      setServerCurrentUser(cachedLb.currentUser ?? null);
      setIsLoadingLeaderboard(false);
    } else if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem(lbCacheKey);
        if (raw) {
          const cached = JSON.parse(raw);
          if (Array.isArray(cached)) {
            setLeaderboardData(cached);
            setIsLoadingLeaderboard(false);
            useDashboardStore.getState().setLeaderboardData(lbKey, cached);
          } else if (cached && Array.isArray(cached.data)) {
            setLeaderboardData(cached.data);
            setServerCurrentUser(cached.currentUser ?? null);
            setIsLoadingLeaderboard(false);
            useDashboardStore
              .getState()
              .setLeaderboardData(lbKey, cached.data, cached.currentUser ?? null);
          }
        }
      } catch {}
    }

    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(
          `/api/leaderboard?period=${leaderboardTab}&criterion=${leaderboardCriterion}`
        );
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && isMounted) {
          const nextCurrentUser = json.currentUser ?? null;
          setLeaderboardData(json.data);
          setServerCurrentUser(nextCurrentUser);
          useDashboardStore
            .getState()
            .setLeaderboardData(lbKey, json.data, nextCurrentUser);
          try {
            sessionStorage.setItem(
              lbCacheKey,
              JSON.stringify({ data: json.data, currentUser: nextCurrentUser })
            );
          } catch {}
        }
      } catch (e) {
        console.error("Error fetching dashboard leaderboard:", e);
      } finally {
        if (isMounted) {
          setIsLoadingLeaderboard(false);
        }
      }
    };
    fetchLeaderboard();

    return () => {
      isMounted = false;
    };
  }, [leaderboardTab, leaderboardCriterion, currentUserId, enabled]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const resolved = useMemo(
    () =>
      resolveDashboardLeaderboardView({
        leaders: leaderboardData,
        currentUserSummary: serverCurrentUser,
        user,
        leaderboardCriterion,
        topLimit: 3,
      }),
    [leaderboardData, serverCurrentUser, user, leaderboardCriterion]
  );

  return {
    isLoadingLeaderboard,
    userRankInLeaderboard: resolved.userRankInLeaderboard,
    topLeaders: resolved.topLeaders,
    pinnedUser: resolved.pinnedUser,
    isUserInTop: resolved.isUserInTop,
    isEmptyPeriod: resolved.isEmptyPeriod,
  };
}
