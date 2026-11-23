"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../types";

export type LeaderboardPeriod = "week" | "month" | "all";
export type LeaderboardCriterion = "xp" | "time";

export function processLeaderboardWithUser(
  leaders: any[],
  user: any,
  criterion: LeaderboardCriterion = "xp",
  period: LeaderboardPeriod = "all"
): LeaderboardUser[] {
  const isAuthenticatedUser = Boolean(user && user.id && user.id !== "local_user");
  const activeUser = isAuthenticatedUser ? user : null;

  const userAvatar = activeUser?.imageUrl || activeUser?.avatar || activeUser?.avatarUrl;
  const currentUserName = activeUser
    ? formatCleanName(activeUser.fullName || activeUser.username || activeUser.email)
    : "";
  const currentUserXp = Number(activeUser?.totalXp || activeUser?.xp || 0);
  const currentUserMinutes = Number(activeUser?.minutesStudied || 0);
  const allowLifetimeFallback = period === "all";

  let list = [...(leaders || [])];
  let userFound = false;

  list = list.map((l) => {
    const leaderCleanName = formatCleanName(l.fullName || l.username);
    const isCurrentUser = Boolean(
      activeUser &&
        (l.id === activeUser.id ||
          (activeUser.id && l.id && l.id.toString() === activeUser.id.toString()) ||
          (l.fullName &&
            activeUser.fullName &&
            l.fullName.trim().toLowerCase() === activeUser.fullName.trim().toLowerCase()) ||
          (l.username &&
            activeUser.username &&
            l.username.trim().toLowerCase() === activeUser.username.trim().toLowerCase()) ||
          (leaderCleanName &&
            currentUserName &&
            leaderCleanName.toLowerCase() === currentUserName.toLowerCase()))
    );

    if (isCurrentUser) {
      userFound = true;
    }

    const rowXp = Number(l.xp || 0);
    const rowMinutes = Number(l.minutesStudied || 0);

    return {
      ...l,
      isCurrentUser,
      xp: isCurrentUser && allowLifetimeFallback ? Math.max(rowXp, currentUserXp) : rowXp,
      minutesStudied:
        isCurrentUser && allowLifetimeFallback ? Math.max(rowMinutes, currentUserMinutes) : rowMinutes,
      avatar: isCurrentUser
        ? userAvatar || l.avatar || l.avatarUrl || l.imageUrl
        : l.avatar || l.avatarUrl || l.imageUrl,
      avatarUrl: isCurrentUser
        ? userAvatar || l.avatarUrl || l.avatar || l.imageUrl
        : l.avatarUrl || l.avatar || l.imageUrl,
      avatarEmoji: isCurrentUser ? activeUser?.avatarEmoji || l.avatarEmoji : l.avatarEmoji,
      fullName: isCurrentUser
        ? formatCleanName(activeUser?.fullName || activeUser?.username || l.fullName)
        : formatCleanName(l.fullName || l.username || "Học viên XP"),
      streak: isCurrentUser
        ? Number(activeUser?.currentStreak ?? activeUser?.streak ?? l.streak ?? 0)
        : Number(l.streak ?? 0),
    };
  });

  if (
    activeUser &&
    !userFound &&
    allowLifetimeFallback &&
    (currentUserXp > 0 || currentUserMinutes > 0)
  ) {
    list.push({
      id: activeUser.id || "current-user",
      fullName: formatCleanName(activeUser.fullName || activeUser.username || "Bạn"),
      username: activeUser.username || "user",
      avatar: userAvatar,
      avatarUrl: userAvatar,
      avatarEmoji: activeUser.avatarEmoji || "🦉",
      xp: currentUserXp,
      minutesStudied: currentUserMinutes,
      isCurrentUser: true,
      streak: Number(activeUser.currentStreak ?? activeUser.streak ?? 0),
      level: Number(activeUser.level || 1),
      title: activeUser.title || "Học viên",
    });
  }

  list.sort((a, b) => {
    if (criterion === "time") {
      return (
        Number(b.minutesStudied || 0) - Number(a.minutesStudied || 0) ||
        Number(b.xp || 0) - Number(a.xp || 0)
      );
    }
    return (
      Number(b.xp || 0) - Number(a.xp || 0) ||
      Number(b.minutesStudied || 0) - Number(a.minutesStudied || 0)
    );
  });

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export function useLeaderboardData(user: any) {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const [criterion, setCriterion] = useState<LeaderboardCriterion>("xp");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchLeaderboardData = useCallback(async () => {
    try {
      const res = await fetch(`/api/leaderboard?period=${period}&criterion=${criterion}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setLeaders(data.data);
      }
    } catch (err) {
      console.error("Error fetching live leaderboard:", err);
    } finally {
      setLoading(false);
    }
  }, [period, criterion]);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboardData();
    const interval = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        fetchLeaderboardData();
      }
    }, 30000);
    const onFocus = () => fetchLeaderboardData();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchLeaderboardData]);

  const processedLeaders = useMemo<LeaderboardUser[]>(() => {
    return processLeaderboardWithUser(leaders, user, criterion, period);
  }, [leaders, user, criterion, period]);

  const top1 = processedLeaders[0];
  const top2 = processedLeaders[1];
  const top3 = processedLeaders[2];

  const currentUserItem = processedLeaders.find((l) => l.isCurrentUser);
  const userRankNum = currentUserItem?.rank || "-";

  const ranksFiltered = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    // When searching, match across ALL ranked users (including Top 1–3) so champions are searchable
    if (trimmed) {
      return processedLeaders.filter((item) => {
        const name = (item.fullName || item.username || "").toLowerCase();
        return name.includes(trimmed);
      });
    }
    return processedLeaders.slice(3);
  }, [processedLeaders, searchQuery]);

  return {
    leaders: processedLeaders,
    totalCount: processedLeaders.length,
    loading,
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
    refetch: fetchLeaderboardData,
  };
}
