"use client";

import { useEffect, useMemo, useState } from "react";
import { useDashboardStore } from "@/stores/dashboardStore";
import type { LeaderboardLeader } from "@/features/dashboard/components/DashboardLeaderboardCard";

export function useDashboardLeaderboard(
  leaderboardTab: "week" | "month",
  leaderboardCriterion: "time" | "xp",
  user: any
) {
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState<boolean>(true);

  /* eslint-disable react-hooks/set-state-in-effect -- SWR instant leaderboard cache hydration */
  useEffect(() => {
    let isMounted = true;
    const lbKey = `${leaderboardTab}_${leaderboardCriterion}`;
    const lbCacheKey = `xp_voca_lb_${leaderboardTab}_${leaderboardCriterion}`;

    const cachedLb = useDashboardStore.getState().leaderboardCache[lbKey];
    if (cachedLb && Array.isArray(cachedLb.data) && cachedLb.data.length > 0) {
      setLeaderboardData(cachedLb.data);
      setIsLoadingLeaderboard(false);
    } else if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem(lbCacheKey);
        if (raw) {
          const cached = JSON.parse(raw);
          if (Array.isArray(cached) && cached.length > 0) {
            setLeaderboardData(cached);
            setIsLoadingLeaderboard(false);
            useDashboardStore.getState().setLeaderboardData(lbKey, cached);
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
        if (json.success && json.data && isMounted) {
          setLeaderboardData(json.data);
          useDashboardStore.getState().setLeaderboardData(lbKey, json.data);
          try {
            sessionStorage.setItem(lbCacheKey, JSON.stringify(json.data));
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
  }, [leaderboardTab, leaderboardCriterion]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const sortedLeaderboardData = useMemo(() => {
    if (!leaderboardData || leaderboardData.length === 0) return [];
    const list = [...leaderboardData].map((item) => ({
      ...item,
      computedMinutes:
        typeof item.minutesStudied === "number"
          ? item.minutesStudied
          : Math.max(5, Math.round((item.xp || 0) / 10)),
    }));

    if (leaderboardCriterion === "time") {
      list.sort((a, b) => b.computedMinutes - a.computedMinutes);
    } else {
      list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    }

    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));
  }, [leaderboardData, leaderboardCriterion]);

  const userRankInLeaderboard = useMemo(() => {
    if (!user) return 1;
    if (sortedLeaderboardData.length > 0) {
      const found = sortedLeaderboardData.find((l) => l.id === user.id);
      if (found) return found.rank;

      if (leaderboardCriterion === "time") {
        const userMins = user.minutesStudied || 0;
        const higherCount = sortedLeaderboardData.filter(
          (l) => l.computedMinutes > userMins
        ).length;
        return higherCount + 1;
      } else {
        const higherXpCount = sortedLeaderboardData.filter(
          (l) => (l.xp || 0) > (user.totalXp || 0)
        ).length;
        return higherXpCount + 1;
      }
    }
    return 1;
  }, [user, sortedLeaderboardData, leaderboardCriterion]);

  const topLeaders = useMemo<LeaderboardLeader[]>(() => {
    if (sortedLeaderboardData.length > 0) {
      return sortedLeaderboardData.slice(0, 3);
    }
    return [
      {
        id: "top1",
        fullName: "Nga Nguyễn",
        xp: 1450,
        minutesStudied: 145,
        avatarEmoji: "🦊",
      },
      {
        id: "top2",
        fullName: "Quang Nguyễn Định",
        xp: 1280,
        minutesStudied: 128,
        avatarEmoji: "🦁",
      },
      {
        id: "top3",
        fullName: "Minh Thu",
        xp: 1100,
        minutesStudied: 110,
        avatarEmoji: "🦉",
      },
    ];
  }, [sortedLeaderboardData]);

  return {
    isLoadingLeaderboard,
    userRankInLeaderboard,
    topLeaders,
  };
}
