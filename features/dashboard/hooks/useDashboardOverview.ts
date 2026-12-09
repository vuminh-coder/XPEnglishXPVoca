"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useDailyChallengeStore } from "@/stores/dailyChallengeStore";
import { useNotificationStore } from "@/stores/notificationStore";
import {
  getLocalDateString,
  hydrateSkillMinutesFromBackend,
} from "@/stores/skillChartStore";
import {
  useDashboardStore,
  getInitialDashboardFiltersProbe,
  isOverviewFreshForDate,
} from "@/stores/dashboardStore";
import { getMsUntilNextAppMidnight } from "@/shared/utils/dateUtils";
import type { ChallengeItem } from "@/features/dashboard/components/DashboardDailyQuestsCard";

export function useDashboardOverview() {
  const storeUser = useUserStore((s) => s.user);
  const user = storeUser || DEFAULT_LEARNER_USER;
  const { challenges, initChallenges } = useDailyChallengeStore();
  const { addToast } = useNotificationStore();

  const [claimedList, setClaimedList] = useState<string[]>([]);
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(true);
  const [isCheckedInToday, setIsCheckedInToday] = useState<boolean>(false);
  const [activeDaysInWeek, setActiveDaysInWeek] = useState<string[]>([]);
  const [checkedInDaysInWeek, setCheckedInDaysInWeek] = useState<string[]>([]);
  const [isLoadingCheckin, setIsLoadingCheckin] = useState<boolean>(true);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [serverChallenges, setServerChallenges] = useState<ChallengeItem[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState<boolean>(true);
  const [claimingChallengeId, setClaimingChallengeId] = useState<string | null>(null);
  const [chartDataVersion, setChartDataVersion] = useState(0);
  const [isLoadingChart, setIsLoadingChart] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [currentDateKey, setCurrentDateKey] = useState<string>(() =>
    getLocalDateString(new Date())
  );

  /* eslint-disable react-hooks/set-state-in-effect -- Client mount detection and safe filter hydration */
  useEffect(() => {
    setIsMounted(true);

    const savedFilters = getInitialDashboardFiltersProbe();
    if (savedFilters) {
      useDashboardStore.getState().setFilter(savedFilters);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  /* eslint-disable react-hooks/set-state-in-effect -- SWR instant cache hydration and dashboard overview fetch */
  useEffect(() => {
    if (typeof window !== "undefined") {
      useUserStore.getState().checkSession();
    }

    initChallenges();

    const todayStr = getLocalDateString(new Date());
    const overviewCacheKey = `xp_voca_dashboard_overview_${user?.id || "guest"}`;
    if (typeof window !== "undefined") {
      try {
        const rawCached = localStorage.getItem(overviewCacheKey);
        if (rawCached) {
          const cached = JSON.parse(rawCached);
          if (!isOverviewFreshForDate(cached, todayStr)) {
            // Stale from a previous day: clear yesterday's progress immediately so today starts fresh at 0
            localStorage.removeItem(overviewCacheKey);
            useDashboardStore.setState({ overview: null });
            setClaimedList([]);
            setIsCheckedInToday(false);
            setServerChallenges([]);
          } else {
            if (cached.checkin) {
              setIsCheckedInToday(Boolean(cached.checkin.isCheckedInToday));
              setActiveDaysInWeek(cached.checkin.activeDaysInWeek || []);
              setCheckedInDaysInWeek(cached.checkin.checkedInDaysInWeek || []);
              setIsLoadingCheckin(false);
            }
            if (cached.challenges && cached.challenges.length > 0) {
              setServerChallenges(cached.challenges);
              setIsLoadingChallenges(false);
            }
            if (cached.studyPlan?.todayTask) {
              setCurrentTask(cached.studyPlan.todayTask);
              setIsLoadingPlan(false);
            }
            setIsLoadingChart(false);
          }
        }
      } catch (err) {
        console.warn("Failed to load cached dashboard overview:", err);
      }
    }

    let mounted = true;
    const fetchDashboardOverview = async () => {
      try {
        const res = await fetch("/api/dashboard/overview");
        const json = await res.json();
        if (json.success && json.data && mounted) {
          const data = json.data;

          if (data.checkin) {
            setIsCheckedInToday(Boolean(data.checkin.isCheckedInToday));
            setActiveDaysInWeek(data.checkin.activeDaysInWeek || []);
            setCheckedInDaysInWeek(data.checkin.checkedInDaysInWeek || []);

            const state = useUserStore.getState();
            const currentUser = state.user;
            if (currentUser) {
              state.updateUserStats({
                currentStreak:
                  data.checkin.currentStreak ?? currentUser.currentStreak ?? 0,
                longestStreak: Math.max(
                  currentUser.longestStreak ?? 0,
                  data.checkin.longestStreak ?? 0
                ),
                totalXp: Math.max(
                  currentUser.totalXp ?? 0,
                  data.checkin.totalXp ?? 0
                ),
                coins: data.checkin.coins ?? currentUser.coins ?? 0,
                wordsLearned: Math.max(
                  currentUser.wordsLearned ?? 0,
                  data.checkin.wordsLearned ?? 0
                ),
                minutesStudied: Math.max(
                  currentUser.minutesStudied ?? 0,
                  data.checkin.minutesStudied ?? 0
                ),
              });
            }
          }

          if (data.challenges) {
            setServerChallenges(data.challenges);
          }

          if (data.studyPlan?.todayTask) {
            setCurrentTask(data.studyPlan.todayTask);
          }

          if (data.skillPractice) {
            await hydrateSkillMinutesFromBackend(user?.id, data.skillPractice);
            if (mounted) {
              setChartDataVersion((v) => v + 1);
            }
          }

          try {
            const stamped = {
              ...data,
              todayStr: data.todayStr || data.checkin?.todayStr || todayStr,
            };
            useDashboardStore.getState().setOverview(stamped);
            localStorage.setItem(overviewCacheKey, JSON.stringify(stamped));
          } catch {
            // ignore storage quota error
          }
        }
      } catch (e) {
        console.error("Error fetching dashboard overview:", e);
      } finally {
        if (mounted) {
          setIsLoadingCheckin(false);
          setIsLoadingChallenges(false);
          setIsLoadingPlan(false);
          setIsLoadingChart(false);
        }
      }
    };

    fetchDashboardOverview();

    return () => {
      mounted = false;
    };
  }, [initChallenges, user?.id, currentDateKey]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Automatic midnight rollover & tab resume reset so daily quests never retain yesterday's progress
  useEffect(() => {
    const performRolloverCheck = () => {
      const liveDateKey = getLocalDateString(new Date());
      if (liveDateKey === currentDateKey) return;

      const overviewCacheKey = `xp_voca_dashboard_overview_${user?.id || "guest"}`;
      try {
        localStorage.removeItem(overviewCacheKey);
      } catch {}
      useDashboardStore.setState({ overview: null });
      useDashboardStore.getState().setFilter({
        selectedDayDate: liveDateKey,
        selectedDayContextDate: liveDateKey,
      });

      setClaimedList([]);
      setIsCheckedInToday(false);
      setServerChallenges((prev) =>
        prev.map((c) => ({ ...c, progress: 0, isCompleted: false, isClaimed: false }))
      );
      initChallenges();
      setCurrentDateKey(liveDateKey);
    };

    const msUntilMidnight = getMsUntilNextAppMidnight();
    const midnightTimer = window.setTimeout(performRolloverCheck, msUntilMidnight);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        performRolloverCheck();
      }
    };

    window.addEventListener("focus", performRolloverCheck);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearTimeout(midnightTimer);
      window.removeEventListener("focus", performRolloverCheck);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [currentDateKey, user?.id, initChallenges]);

  const displayChallenges = useMemo<ChallengeItem[]>(() => {
    if (serverChallenges.length > 0) {
      return serverChallenges;
    }
    return challenges.map((c) => ({
      ...c,
      isClaimed: claimedList.includes(c.id),
    }));
  }, [serverChallenges, challenges, claimedList]);

  const handleClaimChallenge = useCallback(
    async (id: string, xp: number, coins: number) => {
      if (claimingChallengeId) return;
      setClaimingChallengeId(id);

      // Snapshot for rollback (M08)
      const prevServerChallenges = [...serverChallenges];
      const prevClaimedList = [...claimedList];
      const prevOverview = useDashboardStore.getState().overview;
      const prevUser = useUserStore.getState().user;
      const prevStats = prevUser
        ? {
            totalXp: prevUser.totalXp ?? 0,
            level: prevUser.level ?? 1,
            title: prevUser.title,
            coins: prevUser.coins ?? 0,
            minutesStudied: prevUser.minutesStudied ?? 0,
          }
        : null;

      // 1. OPTIMISTIC UPDATE (UI state only; server persistence belongs solely to /api/user/challenges/claim — D3)
      useUserStore.getState().applyLocalReward({ xp, coins });
      setServerChallenges((prev) => {
        const updated = prev.map((c) =>
          c.id === id ? { ...c, isClaimed: true } : c
        );
        const currentOverview = useDashboardStore.getState().overview;
        if (currentOverview) {
          useDashboardStore
            .getState()
            .setOverview({ ...currentOverview, challenges: updated });
        }
        return updated;
      });
      setClaimedList((prev) => (prev.includes(id) ? prev : [...prev, id]));

      addToast({
        type: "success",
        title: "Nhận thưởng thành công!",
        message: `+${xp} XP và +${coins} Vàng đã được cộng vào tài khoản!`,
        duration: 3000,
      });

      const rollbackClaim = () => {
        setServerChallenges(prevServerChallenges);
        setClaimedList(prevClaimedList);
        if (prevOverview) {
          useDashboardStore.getState().setOverview(prevOverview);
        }
        if (prevStats) {
          useUserStore.getState().updateUserStats(prevStats);
        }
        addToast({
          type: "error",
          title: "Không thể nhận thưởng",
          message: "Máy chủ phản hồi lỗi. Vui lòng thử lại.",
          duration: 3500,
        });
      };

      // 2. BACKGROUND PERSISTENCE: Sync with server asynchronously
      try {
        const res = await fetch("/api/user/challenges/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ challengeId: id }),
        });
        const json = await res.json();

        if (!res.ok || !json?.success) {
          rollbackClaim();
          return;
        }

        if (json.data?.totalXp !== undefined || json.data?.coins !== undefined) {
          useUserStore.getState().updateUserStats({
            ...(typeof json.data.totalXp === "number" ? { totalXp: json.data.totalXp } : {}),
            ...(typeof json.data.level === "number" ? { level: json.data.level } : {}),
            ...(json.data.title ? { title: json.data.title } : {}),
            ...(typeof json.data.coins === "number" ? { coins: json.data.coins } : {}),
          });
        }
      } catch {
        rollbackClaim();
      } finally {
        setClaimingChallengeId(null);
      }
    },
    [claimingChallengeId, serverChallenges, claimedList, addToast]
  );

  const currentUserId = user?.id;

  const handleCheckIn = useCallback(async () => {
    if (isCheckingIn || isCheckedInToday) {
      addToast({
        type: "info",
        title: "Đã điểm danh hôm nay",
        message:
          "Bạn đã hoàn thành điểm danh hôm nay. Hãy tiếp tục duy trì chuỗi nhé!",
        duration: 3000,
      });
      return;
    }

    setIsCheckingIn(true);

    // Snapshot for rollback (M08)
    const prevCheckedIn = isCheckedInToday;
    const prevActiveDays = [...activeDaysInWeek];
    const prevCheckedInDays = [...checkedInDaysInWeek];
    const prevOverview = useDashboardStore.getState().overview;
    const cacheKey = `xp_voca_dashboard_overview_${currentUserId || "guest"}`;
    let prevRawCache: string | null = null;
    try {
      prevRawCache =
        typeof window !== "undefined" ? localStorage.getItem(cacheKey) : null;
    } catch {}
    const prevUser = useUserStore.getState().user;
    const prevStats = prevUser
      ? {
          currentStreak: prevUser.currentStreak ?? 0,
          longestStreak: prevUser.longestStreak ?? 0,
          totalXp: prevUser.totalXp ?? 0,
          level: prevUser.level ?? 1,
          title: prevUser.title,
          coins: prevUser.coins ?? 0,
          minutesStudied: prevUser.minutesStudied ?? 0,
        }
      : null;

    const isAuthenticatedSession = Boolean(
      currentUserId &&
        currentUserId !== "local_user" &&
        !currentUserId.startsWith("guest")
    );

    // 1. OPTIMISTIC UPDATE (UI state only; single authoritative write is POST /api/user/daily-checkin — D3)
    setIsCheckedInToday(true);
    const todayStr = getLocalDateString(new Date());
    const wasTodayAlreadyActive = prevActiveDays.includes(todayStr);
    setActiveDaysInWeek((prev) => Array.from(new Set([...prev, todayStr])));
    setCheckedInDaysInWeek((prev) => Array.from(new Set([...prev, todayStr])));
    useUserStore.getState().applyLocalReward({ xp: 15, coins: 20, minutes: 5 });

    if (isAuthenticatedSession) {
      addToast({
        type: "success",
        title: "Điểm danh thành công!",
        message:
          "+15 XP, +20 Vàng và +5 phút luyện tập đã được cộng vào tài khoản!",
        duration: 3000,
      });
    }

    try {
      const currentOverview = useDashboardStore.getState().overview;
      if (currentOverview?.checkin) {
        const nextStreak = wasTodayAlreadyActive
          ? Math.max(1, currentOverview.checkin.currentStreak || 1)
          : (currentOverview.checkin.currentStreak || 0) + 1;
        useDashboardStore.getState().setOverview({
          ...currentOverview,
          checkin: {
            ...currentOverview.checkin,
            isCheckedInToday: true,
            activeDaysInWeek: Array.from(
              new Set([
                ...(currentOverview.checkin.activeDaysInWeek || []),
                todayStr,
              ])
            ),
            checkedInDaysInWeek: Array.from(
              new Set([
                ...(currentOverview.checkin.checkedInDaysInWeek || []),
                todayStr,
              ])
            ),
            currentStreak: nextStreak,
          },
        });
      }
      if (prevRawCache) {
        const cached = JSON.parse(prevRawCache);
        if (cached.checkin) {
          cached.checkin.isCheckedInToday = true;
          const curDays = cached.checkin.activeDaysInWeek || [];
          const curCheckedDays = cached.checkin.checkedInDaysInWeek || [];
          if (!curCheckedDays.includes(todayStr)) {
            cached.checkin.checkedInDaysInWeek = [...curCheckedDays, todayStr];
          }
          if (!curDays.includes(todayStr)) {
            cached.checkin.activeDaysInWeek = [...curDays, todayStr];
            cached.checkin.currentStreak =
              (cached.checkin.currentStreak || 0) + 1;
          }
          localStorage.setItem(cacheKey, JSON.stringify(cached));
        }
      }
    } catch {
      // ignore
    }

    const rollbackCheckIn = (toastConfig?: {
      type: "error" | "info" | "warning";
      title: string;
      message: string;
    }) => {
      setIsCheckedInToday(prevCheckedIn);
      setActiveDaysInWeek(prevActiveDays);
      setCheckedInDaysInWeek(prevCheckedInDays);
      if (prevOverview) {
        useDashboardStore.getState().setOverview(prevOverview);
      }
      try {
        if (prevRawCache !== null && typeof window !== "undefined") {
          localStorage.setItem(cacheKey, prevRawCache);
        }
      } catch {}
      if (prevStats) {
        useUserStore.getState().updateUserStats(prevStats);
      }
      addToast({
        type: toastConfig?.type ?? "error",
        title: toastConfig?.title ?? "Điểm danh thất bại",
        message:
          toastConfig?.message ??
          "Không thể đồng bộ điểm danh với máy chủ. Đã hoàn tác trạng thái.",
        duration: 3500,
      });
    };

    // 2. BACKGROUND PERSISTENCE
    try {
      const res = await fetch("/api/user/daily-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();

      if (res.status === 401) {
        rollbackCheckIn({
          type: "info",
          title: "Cần đăng nhập để điểm danh",
          message:
            "Vui lòng đăng nhập tài khoản để lưu chuỗi Streak và nhận +15 XP, +20 Vàng.",
        });
        return;
      }

      if (!res.ok || !json?.success) {
        rollbackCheckIn();
        return;
      }

      if (!isAuthenticatedSession) {
        addToast({
          type: "success",
          title: "Điểm danh thành công!",
          message:
            "+15 XP, +20 Vàng và +5 phút luyện tập đã được cộng vào tài khoản!",
          duration: 3000,
        });
      }

      if (json.data) {
        useUserStore.getState().updateUserStats({
          currentStreak: json.data.currentStreak,
          longestStreak: json.data.longestStreak,
          totalXp: json.data.totalXp,
          coins: json.data.coins,
        });
      }
    } catch {
      rollbackCheckIn();
    } finally {
      setIsCheckingIn(false);
    }
  }, [
    isCheckingIn,
    isCheckedInToday,
    activeDaysInWeek,
    checkedInDaysInWeek,
    currentUserId,
    addToast,
  ]);

  const handleAiXpAwarded = useCallback(
    (
      xpEarned: number,
      serverProfile?: { totalXp?: number; level?: number; title?: string | null; coins?: number }
    ) => {
      if (!xpEarned || xpEarned <= 0) return;
      if (serverProfile && typeof serverProfile.totalXp === "number") {
        useUserStore.getState().updateUserStats({
          totalXp: serverProfile.totalXp,
          ...(typeof serverProfile.level === "number" ? { level: serverProfile.level } : {}),
          ...(serverProfile.title ? { title: serverProfile.title } : {}),
          ...(typeof serverProfile.coins === "number" ? { coins: serverProfile.coins } : {}),
        });
      } else {
        // Guest or local-only reflection without re-triggering /api/user/activity-award (D3)
        useUserStore.getState().applyLocalReward({ xp: xpEarned });
      }
      addToast({
        type: "success",
        title: "AI Tutor đã trả lời",
        message: `+${xpEarned} XP cho tinh thần chủ động học hỏi.`,
      });
    },
    [addToast]
  );

  return {
    user,
    isMounted,
    currentDateKey,
    currentTask,
    isLoadingPlan,
    isCheckedInToday,
    activeDaysInWeek,
    checkedInDaysInWeek,
    isLoadingCheckin,
    isCheckingIn,
    displayChallenges,
    isLoadingChallenges,
    claimingChallengeId,
    chartDataVersion,
    isLoadingChart,
    handleClaimChallenge,
    handleCheckIn,
    handleAiXpAwarded,
  };
}
