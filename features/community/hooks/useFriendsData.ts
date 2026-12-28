"use client";

import { useState, useEffect, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { useLeaderboardCatalogStore } from "@/stores/leaderboardCatalogStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import {
  useCommunityCatalogStore,
  buildFriendsSwrKey,
  COMMUNITY_CACHE_VERSION,
  isAuthenticatedCommunityUser,
  type FriendsBundlePayload,
} from "@/stores/communityCatalogStore";
import { FriendUser, FriendRequest, FriendSuggestion, FriendSearchResult } from "../types";

function readInitialFriendsBundle(
  userId: string | undefined,
  isAuthPending: boolean
): FriendsBundlePayload | null {
  if (isAuthPending || !isAuthenticatedCommunityUser(userId)) return null;
  const state = useCommunityCatalogStore.getState();
  if (!state.hasClientHydrated) return null;
  const entry = state.friendsByUser[buildFriendsSwrKey(userId)];
  if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
  return entry.data;
}

export function useFriendsData(user: any, _awardXp?: (amt: number) => void) {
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

  const initialBundle = readInitialFriendsBundle(userId, isAuthPending);

  const [friendName, setFriendName] = useState("");
  const [friends, setFriends] = useState<FriendUser[]>(() => initialBundle?.friends ?? []);
  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>(
    () => initialBundle?.suggestions ?? []
  );
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>(
    () => initialBundle?.pendingRequests ?? []
  );
  const [searchResults, setSearchResults] = useState<FriendSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState<boolean>(
    () => isAuthPending || (isAuthenticatedUser && !initialBundle)
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"friends" | "requests" | "suggestions">(
    "friends"
  );

  const authResetKey = `${userId ?? ""}:${isAuthenticatedUser}:${isAuthPending}`;
  const [prevAuthResetKey, setPrevAuthResetKey] = useState(authResetKey);

  // Isolate state synchronously on account switch or logout (CM-06)
  if (authResetKey !== prevAuthResetKey) {
    setPrevAuthResetKey(authResetKey);
    const nextBundle = readInitialFriendsBundle(userId, isAuthPending);
    setFriends(nextBundle?.friends ?? []);
    setPendingRequests(nextBundle?.pendingRequests ?? []);
    setSuggestions(nextBundle?.suggestions ?? []);
    setSearchResults([]);
    setHasSearched(false);
    setFriendName("");
    setLoadError(null);
    setLoading(isAuthPending || (isAuthenticatedUser && !nextBundle));
  }

  const runFriendsLoad = useCallback(
    async (options: { forceRefresh?: boolean; signal?: AbortSignal } = {}) => {
      const store = useCommunityCatalogStore.getState();
      store.markClientHydrated();
      store.hydrateCommunitySessionCache();

      if (isAuthPending) {
        setLoading(true);
        return;
      }

      if (!isAuthenticatedUser || !userId) {
        setLoading(false);
        return;
      }

      const snapshot = store.getCachedFriendsSnapshot(userId);
      if (snapshot && !options.forceRefresh) {
        setFriends(snapshot.data.friends);
        setPendingRequests(snapshot.data.pendingRequests);
        setSuggestions(snapshot.data.suggestions);
        setLoadError(null);
        setLoading(false);

        if (snapshot.isFresh) {
          return;
        }
      } else if (!snapshot) {
        setLoading(true);
      }

      try {
        const result = await store.fetchFriendsBundle({
          userId,
          forceRefresh: Boolean(options.forceRefresh),
          signal: options.signal,
        });
        if (options.signal?.aborted) return;

        if (result.data) {
          setFriends(result.data.friends);
          setPendingRequests(result.data.pendingRequests);
          setSuggestions(result.data.suggestions);
          setLoadError(null);
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError" || options.signal?.aborted) {
          return;
        }
        console.error("Error loading friends view data:", err);
        const currentSnapshot = useCommunityCatalogStore
          .getState()
          .getCachedFriendsSnapshot(userId);
        if (currentSnapshot?.data) {
          setFriends(currentSnapshot.data.friends);
          setPendingRequests(currentSnapshot.data.pendingRequests);
          setSuggestions(currentSnapshot.data.suggestions);
          setLoadError(null);
          return;
        }
        setLoadError(
          err instanceof Error && err.message
            ? err.message
            : "Không thể tải danh sách bạn học lúc này."
        );
      } finally {
        if (!options.signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [isAuthPending, isAuthenticatedUser, userId]
  );

  const loadData = useCallback(async () => {
    await runFriendsLoad({ forceRefresh: true });
  }, [runFriendsLoad]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        void runFriendsLoad({ signal: controller.signal });
      }
    });
    return () => {
      controller.abort();
    };
  }, [runFriendsLoad]);

  const applyServerProfileSync = useCallback(
    (data: { xpAwarded?: unknown; profile?: { totalXp?: number; level?: number; title?: string | null } }) => {
      const xpAwarded = typeof data?.xpAwarded === "number" ? data.xpAwarded : 0;
      if (data?.profile && typeof data.profile.totalXp === "number") {
        useUserStore.getState().updateUserStats({
          totalXp: data.profile.totalXp,
          level: data.profile.level,
          ...(data.profile.title ? { title: data.profile.title } : {}),
        });
      } else if (xpAwarded > 0) {
        useUserStore.getState().applyLocalReward({ xp: xpAwarded });
      }
      if (xpAwarded > 0 || data?.profile) {
        useLeaderboardCatalogStore.getState().markLeaderboardCachesStale?.();
      }
      return xpAwarded;
    },
    []
  );

  const handleAddFriend = async (receiverId: string, name: string) => {
    if (!isAuthenticatedUser || !userId) {
      addToast({ type: "warning", title: "Cần đăng nhập", message: "Vui lòng đăng nhập để kết bạn." });
      return;
    }

    setSuggestions((prev) => prev.filter((s) => s.id !== receiverId));
    setSearchResults((prev) => prev.filter((s) => s.id !== receiverId));

    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const xpAwarded = applyServerProfileSync(data);
        useProfileCatalogStore.getState().markProfileOverviewStale?.(userId);
        const msg =
          data.message === "Request accepted"
            ? xpAwarded > 0
              ? `Đã kết bạn thành công với ${name}! +${xpAwarded} XP`
              : `Đã kết bạn thành công với ${name}!`
            : data.message === "Already friends"
            ? `Bạn và ${name} đã là bạn bè.`
            : data.message === "Friend request already pending"
            ? `Lời mời kết bạn tới ${name} đang chờ xác nhận.`
            : `Đã gửi lời mời kết bạn tới ${name}.`;
        addToast({
          type: "success",
          title: "Kết nối bạn học",
          message: msg,
        });
        void loadData();
      } else {
        addToast({ type: "error", title: "Lỗi", message: data.error || "Không thể gửi lời mời kết bạn." });
        void loadData();
      }
    } catch (err) {
      console.error("Error adding friend:", err);
      addToast({ type: "error", title: "Lỗi kết nối", message: "Không thể gửi lời mời kết bạn lúc này." });
      void loadData();
    }
  };

  const handleSearchFriends = async () => {
    const trimmed = friendName.trim();
    if (!trimmed) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }
    if (!isAuthenticatedUser) {
      addToast({ type: "warning", title: "Cần đăng nhập", message: "Vui lòng đăng nhập để tìm bạn học." });
      return;
    }

    setSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(trimmed)}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.data)) {
        setSearchResults(data.data);
        if (data.data.length === 0) {
          addToast({
            type: "info",
            title: "Không tìm thấy",
            message: `Không có học viên nào khớp "${trimmed}".`,
          });
        }
      } else {
        setSearchResults([]);
        addToast({
          type: "error",
          title: "Không thể tìm kiếm",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error searching friend:", err);
      setSearchResults([]);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể tìm kiếm bạn học lúc này.",
      });
    } finally {
      setSearching(false);
    }
  };

  const clearSearchResults = useCallback(() => {
    setSearchResults([]);
    setHasSearched(false);
  }, []);

  const handleProcessRequest = async (requestId: string, action: "ACCEPT" | "DECLINE") => {
    try {
      const res = await fetch("/api/friends/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const xpAwarded = action === "ACCEPT" ? applyServerProfileSync(data) : 0;
        if (action === "ACCEPT" && userId) {
          useProfileCatalogStore.getState().markProfileOverviewStale?.(userId);
        }
        addToast({
          type: "success",
          title: action === "ACCEPT" ? "Đã chấp nhận" : "Đã từ chối",
          message:
            action === "ACCEPT"
              ? xpAwarded > 0
                ? `Kết bạn thành công! +${xpAwarded} XP`
                : "Kết bạn thành công!"
              : "Đã từ chối lời mời kết bạn.",
        });
        void loadData();
      } else {
        addToast({
          type: "error",
          title: "Không thể xử lý lời mời",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error processing request:", err);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể xử lý lời mời kết bạn lúc này.",
      });
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      const res = await fetch(`/api/friends?friendId=${encodeURIComponent(friendId)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const nextFriends = friends.filter((f) => f.id !== friendId);
        setFriends(nextFriends);
        if (userId) {
          useCommunityCatalogStore.getState().setFriendsBundleForUser(
            userId,
            (prev) => ({ ...prev, friends: nextFriends }),
            { persistSession: true }
          );
          useProfileCatalogStore.getState().markProfileOverviewStale?.(userId);
        }
        addToast({ type: "success", title: "Đã hủy kết bạn", message: "Hủy kết bạn thành công." });
        void loadData();
      } else {
        addToast({ type: "error", title: "Lỗi", message: data.error || "Không thể hủy kết bạn" });
      }
    } catch (err) {
      console.error("Error removing friend:", err);
      addToast({ type: "error", title: "Lỗi kết nối", message: "Không thể hủy kết bạn lúc này." });
    }
  };

  const cachedFriendsEntry = useCommunityCatalogStore((s) =>
    s.hasClientHydrated && !isAuthPending && isAuthenticatedUser && userId
      ? s.friendsByUser[buildFriendsSwrKey(userId)]
      : undefined
  );
  const hasFreshCache = Boolean(
    cachedFriendsEntry &&
      cachedFriendsEntry.version === COMMUNITY_CACHE_VERSION &&
      cachedFriendsEntry.timestamp > 0
  );

  return {
    isAuthenticatedUser,
    isAuthPending,
    hasClientHydrated,
    hasFreshCache,
    friendName,
    setFriendName,
    friends,
    suggestions,
    pendingRequests,
    searchResults,
    searching,
    hasSearched,
    clearSearchResults,
    loading,
    loadError,
    activeSubTab,
    setActiveSubTab,
    handleAddFriend,
    handleSearchFriends,
    handleProcessRequest,
    handleRemoveFriend,
    refetch: loadData,
  };
}
