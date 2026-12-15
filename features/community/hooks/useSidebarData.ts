"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuthStore } from "@/stores/authStore";
import { LeaderboardUser, StudyGroup } from "../types";
import { processLeaderboardWithUser } from "./useLeaderboardData";

export function useSidebarData(userParam?: any) {
  const storeUser = useAuthStore((s) => s.user);
  const user = userParam !== undefined ? userParam : storeUser;
  const userId = typeof user?.id === "string" ? user.id : undefined;

  const [rawLeaders, setRawLeaders] = useState<any[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [prevUserId, setPrevUserId] = useState(userId);

  if (userId !== prevUserId) {
    setPrevUserId(userId);
    setRawLeaders([]);
    setStudyGroups([]);
    setLoading(true);
  }

  const requestSidebarPayload = useCallback(async () => {
    const [resLeaderboard, resGroups] = await Promise.allSettled([
      fetch("/api/leaderboard?period=week&criterion=xp&limit=10"),
      fetch("/api/groups"),
    ]);

    const lbData =
      resLeaderboard.status === "fulfilled" && resLeaderboard.value.ok
        ? await resLeaderboard.value.json().catch(() => null)
        : null;
    const grData =
      resGroups.status === "fulfilled" && resGroups.value.ok
        ? await resGroups.value.json().catch(() => null)
        : null;
    return { lbData, grData };
  }, []);

  const fetchSidebarData = useCallback(async () => {
    try {
      const { lbData, grData } = await requestSidebarPayload();
      if (lbData?.success && Array.isArray(lbData.data)) {
        setRawLeaders(lbData.data);
      }
      if (grData?.success && Array.isArray(grData.data)) {
        const list = grData.data.slice(0, 3).map((g: any) => ({
          id: g.id,
          name: g.name,
          description: g.description,
          memberCount: Number(g.memberCount || 0),
          tag: g.tag || g.themeName || "Cộng đồng",
          joined: Boolean(g.joined),
        }));
        setStudyGroups(list);
      }
    } catch (err) {
      console.error("Error fetching community sidebar data:", err);
    } finally {
      setLoading(false);
    }
  }, [requestSidebarPayload]);

  useEffect(() => {
    let active = true;
    const syncSidebar = () => {
      requestSidebarPayload()
        .then(({ lbData, grData }) => {
          if (!active) return;
          if (lbData?.success && Array.isArray(lbData.data)) {
            setRawLeaders(lbData.data);
          }
          if (grData?.success && Array.isArray(grData.data)) {
            const list = grData.data.slice(0, 3).map((g: any) => ({
              id: g.id,
              name: g.name,
              description: g.description,
              memberCount: Number(g.memberCount || 0),
              tag: g.tag || g.themeName || "Cộng đồng",
              joined: Boolean(g.joined),
            }));
            setStudyGroups(list);
          }
        })
        .catch((err) => {
          console.error("Error fetching community sidebar data:", err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    syncSidebar();

    const interval = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        syncSidebar();
      }
    }, 30000);
    const onFocus = () => {
      syncSidebar();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [requestSidebarPayload, userId]);

  // Dynamic ranking reconciliation matching Weekly Leaderboard 100%
  const topLearners = useMemo<LeaderboardUser[]>(() => {
    const processed = processLeaderboardWithUser(rawLeaders, user, "xp", "week");
    return processed.slice(0, 3);
  }, [rawLeaders, user]);

  return {
    topLearners,
    studyGroups,
    loading,
    refetch: fetchSidebarData,
  };
}
