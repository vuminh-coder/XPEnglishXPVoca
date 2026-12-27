"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import {
  useLeaderboardCatalogStore,
  type LeaderboardPeriod,
  type LeaderboardCriterion,
} from "@/stores/leaderboardCatalogStore";
import { LeaderboardUser } from "../types";

export type { LeaderboardPeriod, LeaderboardCriterion };

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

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
  const effectiveCacheUserId = isAuthenticatedUserId(userId) ? userId! : null;

  const isCheckingSession = useUserStore((s) => Boolean((s as any)?.isCheckingSession));
  const hasCheckedSession = useUserStore((s) => Boolean((s as any)?.hasCheckedSession));
  const storeUserId = useUserStore((s) => (s as any)?.user?.id as string | undefined);
  const storeHasAuthUser = Boolean(storeUserId && isAuthenticatedUserId(storeUserId));
  const isAuthPending =
    !effectiveCacheUserId && !storeHasAuthUser && isCheckingSession && !hasCheckedSession;

  const {
    session: storeSession,
    hasClientHydrated,
    setSession: setStoreSession,
  } = useLeaderboardCatalogStore();

  const period = storeSession.period;
  const criterion = storeSession.criterion;
  const searchQuery = storeSession.searchQuery;

  const setPeriod = useCallback(
    (nextPeriod: LeaderboardPeriod) => {
      setStoreSession({ period: nextPeriod });
    },
    [setStoreSession]
  );

  const setCriterion = useCallback(
    (nextCriterion: LeaderboardCriterion) => {
      setStoreSession({ criterion: nextCriterion });
    },
    [setStoreSession]
  );

  const setSearchQuery = useCallback(
    (nextQuery: string) => {
      setStoreSession({ searchQuery: nextQuery });
    },
    [setStoreSession]
  );

  const initialCacheSnapshot = useMemo(() => {
    if (!hasClientHydrated || isAuthPending) return null;
    return useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
      userId: effectiveCacheUserId,
      period,
      criterion,
    });
  }, [hasClientHydrated, isAuthPending, effectiveCacheUserId, period, criterion]);

  const [leaders, setLeaders] = useState<any[]>(() => initialCacheSnapshot?.data.leaders ?? []);
  const [serverCurrentUser, setServerCurrentUser] = useState<any | null>(
    () => initialCacheSnapshot?.data.currentUser ?? null
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !initialCacheSnapshot);

  const resetKey = `${effectiveCacheUserId ?? "guest"}:${period}:${criterion}:${isAuthPending}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  const lastToastedErrorRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestGenRef = useRef(0);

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
  // while surfacing cached SWR items cleanly without skeleton flash
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    const snap =
      hasClientHydrated && !isAuthPending
        ? useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
            userId: effectiveCacheUserId,
            period,
            criterion,
          })
        : null;
    if (snap) {
      setLeaders(snap.data.leaders);
      setServerCurrentUser(snap.data.currentUser);
      setLoadError(null);
      setLoading(false);
    } else {
      setLeaders([]);
      setServerCurrentUser(null);
      setLoadError(null);
      setLoading(true);
    }
  }

  const fetchLeaderboardData = useCallback(
    async (opts?: { forceRefresh?: boolean }) => {
      if (isAuthPending) return;
      const store = useLeaderboardCatalogStore.getState();
      const force = opts?.forceRefresh ?? true;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const { signal } = controller;
      const currentGen = ++requestGenRef.current;

      const existingSnap = store.getCachedLeaderboardSnapshot({
        userId: effectiveCacheUserId,
        period,
        criterion,
      });

      if (!existingSnap) {
        setLoading(true);
      }

      try {
        const res = await store.fetchLeaderboard({
          userId: effectiveCacheUserId,
          period,
          criterion,
          forceRefresh: force,
          signal,
        });
        if (signal.aborted || requestGenRef.current !== currentGen) return;
        lastToastedErrorRef.current = null;
        setLoadError(null);
        setLeaders(res.leaders);
        setServerCurrentUser(res.currentUser);
      } catch (err) {
        if (isAbortError(err) || requestGenRef.current !== currentGen) return;
        console.error("Error fetching live leaderboard:", err);
        if (!existingSnap) {
          notifyLoadError(
            err instanceof Error
              ? err.message
              : "Không thể kết nối máy chủ để tải bảng xếp hạng."
          );
        }
      } finally {
        if (!signal.aborted && requestGenRef.current === currentGen) {
          setLoading(false);
        }
      }
    },
    [isAuthPending, effectiveCacheUserId, period, criterion, notifyLoadError]
  );

  useEffect(() => {
    const store = useLeaderboardCatalogStore.getState();
    store.hydrateLeaderboardSessionCaches();
    store.markClientHydrated();

    if (isAuthPending) {
      return;
    }

    lastToastedErrorRef.current = null;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++requestGenRef.current;

    const snap = store.getCachedLeaderboardSnapshot({
      userId: effectiveCacheUserId,
      period,
      criterion,
    });

    if (snap) {
      setLeaders(snap.data.leaders);
      setServerCurrentUser(snap.data.currentUser);
      setLoadError(null);
      setLoading(false);

      if (snap.isFresh) {
        return () => {
          controller.abort();
        };
      }
    } else {
      setLoading(true);
    }

    const runSync = (forceRefresh: boolean) => {
      void store
        .fetchLeaderboard({
          userId: effectiveCacheUserId,
          period,
          criterion,
          forceRefresh,
          signal,
        })
        .then((res) => {
          if (signal.aborted || requestGenRef.current !== currentGen) return;
          lastToastedErrorRef.current = null;
          setLoadError(null);
          setLeaders(res.leaders);
          setServerCurrentUser(res.currentUser);
        })
        .catch((err) => {
          if (isAbortError(err) || requestGenRef.current !== currentGen) return;
          console.error("Error fetching live leaderboard:", err);
          if (!snap) {
            notifyLoadError(
              err instanceof Error
                ? err.message
                : "Không thể kết nối máy chủ để tải bảng xếp hạng."
            );
          }
        })
        .finally(() => {
          if (!signal.aborted && requestGenRef.current === currentGen) {
            setLoading(false);
          }
        });
    };

    runSync(Boolean(snap?.isStale));

    // Only background-revalidate on interval/focus once the 5-min SWR TTL expires (Rule 3)
    const revalidateIfStale = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      const latestSnap = useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
        userId: effectiveCacheUserId,
        period,
        criterion,
      });
      if (!latestSnap || latestSnap.isStale) {
        runSync(true);
      }
    };

    const interval = setInterval(revalidateIfStale, 60_000);
    window.addEventListener("focus", revalidateIfStale);

    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener("focus", revalidateIfStale);
    };
  }, [effectiveCacheUserId, period, criterion, isAuthPending, notifyLoadError]);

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
    refetch: fetchLeaderboardData,
  };
}
