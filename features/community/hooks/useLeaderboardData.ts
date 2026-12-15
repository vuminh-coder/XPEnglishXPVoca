"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { useNotificationStore } from "@/stores/notificationStore";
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
  const currentUserXp = Number(activeUser?.totalXp || activeUser?.xp || 0);
  const currentUserMinutes = Number(activeUser?.minutesStudied || 0);
  const allowLifetimeFallback = period === "all";

  let list = [...(leaders || [])];
  let userFound = false;

  list = list.map((l) => {
    // CM-03: Match strictly by unique user ID (never collide on shared fullName / username strings)
    const isCurrentUser = Boolean(
      activeUser && activeUser.id && l.id != null && String(l.id) === String(activeUser.id)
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
        : formatCleanName(l.fullName || l.displayName || "Học viên XP"),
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
      avatar: userAvatar,
      avatarUrl: userAvatar,
      avatarEmoji: activeUser.avatarEmoji || "",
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
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const [leaders, setLeaders] = useState<any[]>([]);
  const [serverCurrentUser, setServerCurrentUser] = useState<any | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const [criterion, setCriterion] = useState<LeaderboardCriterion>("xp");
  const [searchQuery, setSearchQuery] = useState("");
  const resetKey = `${userId ?? ""}:${period}:${criterion}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  const lastToastedErrorRef = useRef<string | null>(null);

  const notifyLoadError = useCallback((message: string) => {
    setLoadError(message);
    if (lastToastedErrorRef.current === message) return;
    lastToastedErrorRef.current = message;
    useNotificationStore.getState?.()?.addToast?.({
      type: "warning",
      title: "Lỗi tải bảng xếp hạng",
      message,
    });
  }, []);

  // Isolate state synchronously on account switch or query change (CM-06)
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setLeaders([]);
    setServerCurrentUser(null);
    setLoadError(null);
    setLoading(true);
  }

  const requestLeaderboardPayload = useCallback(async () => {
    const res = await fetch(`/api/leaderboard?period=${period}&criterion=${criterion}`);
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }, [period, criterion]);

  const fetchLeaderboardData = useCallback(async () => {
    try {
      const { ok, data } = await requestLeaderboardPayload();
      if (!ok) {
        notifyLoadError(
          data?.error ||
            "Không thể tải bảng xếp hạng lúc này do hệ thống dữ liệu đang gián đoạn."
        );
        return;
      }
      if (data.success && Array.isArray(data.data)) {
        lastToastedErrorRef.current = null;
        setLoadError(null);
        setLeaders(data.data);
        setServerCurrentUser(data.currentUser ?? null);
      }
    } catch (err) {
      console.error("Error fetching live leaderboard:", err);
      notifyLoadError("Không thể kết nối máy chủ để tải bảng xếp hạng.");
    } finally {
      setLoading(false);
    }
  }, [requestLeaderboardPayload, notifyLoadError]);

  useEffect(() => {
    let active = true;
    lastToastedErrorRef.current = null;
    const syncOnce = () => {
      requestLeaderboardPayload()
        .then(({ ok, data }) => {
          if (!active) return;
          if (!ok) {
            notifyLoadError(
              data?.error ||
                "Không thể tải bảng xếp hạng lúc này do hệ thống dữ liệu đang gián đoạn."
            );
            return;
          }
          if (data.success && Array.isArray(data.data)) {
            lastToastedErrorRef.current = null;
            setLoadError(null);
            setLeaders(data.data);
            setServerCurrentUser(data.currentUser ?? null);
          }
        })
        .catch((err) => {
          console.error("Error fetching live leaderboard:", err);
          if (active) notifyLoadError("Không thể kết nối máy chủ để tải bảng xếp hạng.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    syncOnce();

    const interval = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        syncOnce();
      }
    }, 30000);
    const onFocus = () => {
      syncOnce();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [requestLeaderboardPayload, userId, notifyLoadError]);

  const processedLeaders = useMemo<LeaderboardUser[]>(() => {
    return processLeaderboardWithUser(leaders, user, criterion, period);
  }, [leaders, user, criterion, period]);

  const top1 = processedLeaders[0];
  const top2 = processedLeaders[1];
  const top3 = processedLeaders[2];

  const currentUserItem = useMemo<LeaderboardUser | undefined>(() => {
    const inList = processedLeaders.find((l) => l.isCurrentUser);
    if (inList) return inList;
    if (!serverCurrentUser) return undefined;

    return {
      id: serverCurrentUser.id ?? userId ?? "current-user",
      fullName: formatCleanName(
        serverCurrentUser.displayName ||
          serverCurrentUser.fullName ||
          user?.fullName ||
          "Bạn"
      ),
      avatar: serverCurrentUser.avatarUrl || user?.imageUrl || user?.avatar,
      avatarUrl: serverCurrentUser.avatarUrl || user?.imageUrl || user?.avatar,
      avatarEmoji: serverCurrentUser.avatarEmoji || user?.avatarEmoji,
      xp: Number(serverCurrentUser.xp || 0),
      minutesStudied: Number(serverCurrentUser.minutesStudied || 0),
      level: Number(serverCurrentUser.level || user?.level || 1),
      streak: Number(serverCurrentUser.streak ?? user?.currentStreak ?? 0),
      rank: typeof serverCurrentUser.rank === "number" ? serverCurrentUser.rank : undefined,
      isCurrentUser: true,
    };
  }, [processedLeaders, serverCurrentUser, user, userId]);

  const userRankNum =
    currentUserItem?.rank && Number(currentUserItem.rank) > 0
      ? currentUserItem.rank
      : "-";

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
    refetch: fetchLeaderboardData,
  };
}
