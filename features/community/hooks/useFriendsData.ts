"use client";

import { useState, useEffect, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { FriendUser, FriendRequest, FriendSuggestion, FriendSearchResult } from "../types";

export function useFriendsData(user: any, _awardXp?: (amt: number) => void) {
  void _awardXp;
  const { addToast } = useNotificationStore();
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const isAuthenticatedUser = Boolean(userId && userId !== "local_user");

  const [friendName, setFriendName] = useState("");
  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [searchResults, setSearchResults] = useState<FriendSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(isAuthenticatedUser);
  const [activeSubTab, setActiveSubTab] = useState<"friends" | "requests" | "suggestions">("friends");
  const authResetKey = `${userId ?? ""}:${isAuthenticatedUser}`;
  const [prevAuthResetKey, setPrevAuthResetKey] = useState(authResetKey);

  // Isolate state synchronously on account switch or logout (CM-06)
  if (authResetKey !== prevAuthResetKey) {
    setPrevAuthResetKey(authResetKey);
    setFriends([]);
    setPendingRequests([]);
    setSuggestions([]);
    setSearchResults([]);
    setHasSearched(false);
    setFriendName("");
    setLoading(isAuthenticatedUser);
  }

  const fetchFriendBundles = useCallback(async () => {
    const [resFriends, resReqs, resSuggs] = await Promise.all([
      fetch("/api/friends"),
      fetch("/api/friends/requests"),
      fetch("/api/friends/suggestions"),
    ]);
    const [dataFriends, dataReqs, dataSuggs] = await Promise.all([
      resFriends.ok ? resFriends.json() : Promise.resolve(null),
      resReqs.ok ? resReqs.json() : Promise.resolve(null),
      resSuggs.ok ? resSuggs.json() : Promise.resolve(null),
    ]);
    return { dataFriends, dataReqs, dataSuggs };
  }, []);

  const loadData = useCallback(async () => {
    if (!isAuthenticatedUser || !userId) return;
    try {
      setLoading(true);
      const { dataFriends, dataReqs, dataSuggs } = await fetchFriendBundles();
      if (dataFriends?.success) setFriends(dataFriends.data || []);
      if (dataReqs?.success) setPendingRequests(dataReqs.data?.incoming || []);
      if (dataSuggs?.success) setSuggestions(dataSuggs.data || []);
    } catch (err) {
      console.error("Error loading friends view data:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchFriendBundles, isAuthenticatedUser, userId]);

  useEffect(() => {
    if (!isAuthenticatedUser || !userId) return;
    let active = true;
    fetchFriendBundles()
      .then(({ dataFriends, dataReqs, dataSuggs }) => {
        if (!active) return;
        if (dataFriends?.success) setFriends(dataFriends.data || []);
        if (dataReqs?.success) setPendingRequests(dataReqs.data?.incoming || []);
        if (dataSuggs?.success) setSuggestions(dataSuggs.data || []);
      })
      .catch((err) => {
        console.error("Error loading friends view data:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchFriendBundles, isAuthenticatedUser, userId]);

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
      return xpAwarded;
    },
    []
  );

  const handleAddFriend = async (receiverId: string, name: string) => {
    if (!isAuthenticatedUser) {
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
        setFriends((prev) => prev.filter((f) => f.id !== friendId));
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

  return {
    isAuthenticatedUser,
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
    activeSubTab,
    setActiveSubTab,
    handleAddFriend,
    handleSearchFriends,
    handleProcessRequest,
    handleRemoveFriend,
    refetch: loadData,
  };
}
