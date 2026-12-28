"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import {
  useCommunityCatalogStore,
  buildGroupsSwrKey,
  COMMUNITY_CACHE_VERSION,
  isAuthenticatedCommunityUser,
} from "@/stores/communityCatalogStore";
import { StudyGroup } from "../types";

function readInitialCachedGroups(
  userId: string | undefined,
  isAuthPending: boolean
): StudyGroup[] | null {
  if (isAuthPending) return null;
  const state = useCommunityCatalogStore.getState();
  if (!state.hasClientHydrated) return null;
  const key = buildGroupsSwrKey(userId);
  const entry = state.groupsByScope[key];
  if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
  return entry.data;
}

export function useGroupsData(user: any, _awardXp?: (amt: number) => void) {
  void _awardXp;
  const { addToast } = useNotificationStore();

  const isCheckingSession = useUserStore((s) => Boolean((s as { isCheckingSession?: boolean })?.isCheckingSession));
  const hasCheckedSessionFlag = useUserStore((s) => (s as { hasCheckedSession?: boolean })?.hasCheckedSession);
  const hasCheckedSession = Boolean(hasCheckedSessionFlag);
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const isAuthenticatedUser = isAuthenticatedCommunityUser(userId);
  const isAuthPending =
    !isAuthenticatedUser &&
    user == null &&
    (hasCheckedSessionFlag === false || (isCheckingSession && !hasCheckedSession));
  const hasClientHydrated = useCommunityCatalogStore((s) => s.hasClientHydrated);

  const initialGroups = readInitialCachedGroups(userId, isAuthPending);

  const [groups, setGroups] = useState<StudyGroup[]>(() => initialGroups ?? []);
  const [loading, setLoading] = useState<boolean>(() => isAuthPending || !initialGroups);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const scopeResetKey = `${userId ?? ""}:${isAuthPending}`;
  const [prevScopeResetKey, setPrevScopeResetKey] = useState(scopeResetKey);
  const groupsRef = useRef<StudyGroup[]>(groups);

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  if (scopeResetKey !== prevScopeResetKey) {
    setPrevScopeResetKey(scopeResetKey);
    const nextCached = readInitialCachedGroups(userId, isAuthPending);
    setGroups(nextCached ?? []);
    setLoadError(null);
    setLoading(isAuthPending || !nextCached);
  }

  const runGroupsLoad = useCallback(
    async (options: { forceRefresh?: boolean; signal?: AbortSignal } = {}) => {
      const store = useCommunityCatalogStore.getState();
      store.markClientHydrated();
      store.hydrateCommunitySessionCache();

      if (isAuthPending) {
        setLoading(true);
        return;
      }

      const snapshot = store.getCachedGroupsSnapshot(userId);
      if (snapshot && !options.forceRefresh) {
        setGroups(snapshot.data);
        setLoadError(null);
        setLoading(false);

        if (snapshot.isFresh) {
          return;
        }
      } else if (!snapshot) {
        setLoading(true);
      }

      try {
        const result = await store.fetchGroupsList({
          userId,
          forceRefresh: Boolean(options.forceRefresh),
          signal: options.signal,
        });
        if (options.signal?.aborted) return;

        setGroups(result.data);
        setLoadError(null);
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError" || options.signal?.aborted) {
          return;
        }
        console.error("Error fetching groups:", err);
        const currentSnapshot = useCommunityCatalogStore
          .getState()
          .getCachedGroupsSnapshot(userId);
        if (currentSnapshot?.data) {
          setGroups(currentSnapshot.data);
          setLoadError(null);
          return;
        }
        setLoadError(
          err instanceof Error ? err.message : "Không thể tải danh sách nhóm học lúc này."
        );
      } finally {
        if (!options.signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [isAuthPending, userId]
  );

  const loadGroups = useCallback(() => {
    setLoadError(null);
    void runGroupsLoad({ forceRefresh: true });
  }, [runGroupsLoad]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        void runGroupsLoad({ signal: controller.signal });
      }
    });
    return () => {
      controller.abort();
    };
  }, [runGroupsLoad]);

  const handleJoinGroup = async (id: string) => {
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để tham gia nhóm học tập.",
      });
      return;
    }

    const prevSnapshot = groupsRef.current;
    const optimisticGroups = prevSnapshot.map((g) => {
      if (g.id === id) {
        const isNowJoined = !g.joined;
        const newCount = isNowJoined ? g.memberCount + 1 : Math.max(0, g.memberCount - 1);
        return { ...g, joined: isNowJoined, memberCount: newCount };
      }
      return g;
    });
    groupsRef.current = optimisticGroups;
    setGroups(optimisticGroups);

    try {
      const res = await fetch(`/api/groups/${id}/join`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        const { joined, memberCount } = data.data;
        const confirmedGroups = groupsRef.current.map((g) =>
          g.id === id ? { ...g, memberCount, joined } : g
        );
        groupsRef.current = confirmedGroups;
        setGroups(confirmedGroups);
        useCommunityCatalogStore.getState().setGroupsForScope(userId, confirmedGroups, {
          persistSession: true,
          touchTimestamp: true,
        });
        addToast({
          type: "success",
          title: joined ? "Tham gia thành công" : "Đã rời nhóm",
          message: joined ? "Bạn đã tham gia nhóm học tập!" : "Đã rời nhóm học tập.",
        });
      } else {
        groupsRef.current = prevSnapshot;
        setGroups(prevSnapshot);
        addToast({
          type: "error",
          title: "Không thể cập nhật",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error toggling group member:", err);
      groupsRef.current = prevSnapshot;
      setGroups(prevSnapshot);
    }
  };

  const handleCreateGroup = async (name: string, description?: string): Promise<boolean> => {
    if (!isAuthenticatedUser) {
      addToast({ type: "warning", title: "Cần đăng nhập", message: "Vui lòng đăng nhập trước." });
      return false;
    }
    if ((user.level || 1) < 15) {
      addToast({
        type: "warning",
        title: "Chưa đủ cấp độ",
        message: "Cần đạt cấp độ 15 trở lên để tạo nhóm.",
      });
      return false;
    }

    const trimmedName = name.trim();
    if (!trimmedName) return false;

    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          description: description?.trim() || "Nhóm học tập mới do cộng đồng khởi tạo",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          type: "success",
          title: "Thành công",
          message: `Đã tạo nhóm "${trimmedName}" thành công!`,
        });
        loadGroups();
        return true;
      } else {
        addToast({ type: "error", title: "Lỗi", message: data.error || "Không thể khởi tạo nhóm" });
        return false;
      }
    } catch (err) {
      console.error("Error creating group:", err);
      return false;
    }
  };

  const filteredGroups = useMemo(() => {
    if (filter === "joined") return groups.filter((g) => g.joined);
    if (filter === "exam")
      return groups.filter((g) => {
        const tag = ((g.tag || (g as StudyGroup & { themeName?: string }).themeName || "")).toLowerCase();
        const name = (g.name || "").toLowerCase();
        return (
          name.includes("toeic") ||
          name.includes("ielts") ||
          tag.includes("toeic") ||
          tag.includes("ielts")
        );
      });
    if (filter === "speaking")
      return groups.filter((g) => {
        const tag = ((g.tag || (g as StudyGroup & { themeName?: string }).themeName || "")).toLowerCase();
        const name = (g.name || "").toLowerCase();
        return (
          name.includes("giao tiếp") ||
          name.includes("ipa") ||
          name.includes("speaking") ||
          name.includes("chat") ||
          tag.includes("giao tiếp") ||
          tag.includes("ipa") ||
          tag.includes("speaking") ||
          tag.includes("conversations")
        );
      });
    return groups;
  }, [groups, filter]);

  const myJoinedGroups = useMemo(() => groups.filter((g) => g.joined), [groups]);

  const cachedGroupsEntry = useCommunityCatalogStore((s) =>
    s.hasClientHydrated && !isAuthPending ? s.groupsByScope[buildGroupsSwrKey(userId)] : undefined
  );
  const hasFreshCache = Boolean(
    cachedGroupsEntry &&
      cachedGroupsEntry.version === COMMUNITY_CACHE_VERSION &&
      cachedGroupsEntry.timestamp > 0
  );

  return {
    groups,
    loading,
    loadError,
    isAuthPending,
    hasClientHydrated,
    hasFreshCache,
    filter,
    setFilter,
    handleJoinGroup,
    handleCreateGroup,
    filteredGroups,
    myJoinedGroups,
    refetch: loadGroups,
  };
}
