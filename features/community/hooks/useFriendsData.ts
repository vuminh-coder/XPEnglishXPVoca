"use client";

import { useState, useEffect, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { FriendUser, FriendRequest, FriendSuggestion } from "../types";

export function useFriendsData(user: any, awardXp?: (amt: number) => void) {
  const { addToast } = useNotificationStore();
  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");

  const [friendName, setFriendName] = useState("");
  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(isAuthenticatedUser);
  const [activeSubTab, setActiveSubTab] = useState<"friends" | "requests" | "suggestions">("friends");

  const loadData = useCallback(async () => {
    if (!isAuthenticatedUser) {
      setFriends([]);
      setPendingRequests([]);
      setSuggestions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [resFriends, resReqs, resSuggs] = await Promise.all([
        fetch("/api/friends"),
        fetch("/api/friends/requests"),
        fetch("/api/friends/suggestions"),
      ]);

      if (resFriends.ok) {
        const dataFriends = await resFriends.json();
        if (dataFriends.success) setFriends(dataFriends.data || []);
      }

      if (resReqs.ok) {
        const dataReqs = await resReqs.json();
        if (dataReqs.success) setPendingRequests(dataReqs.data?.incoming || []);
      }

      if (resSuggs.ok) {
        const dataSuggs = await resSuggs.json();
        if (dataSuggs.success) setSuggestions(dataSuggs.data || []);
      }
    } catch (err) {
      console.error("Error loading friends view data:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticatedUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddFriend = async (receiverId: string, name: string) => {
    if (!isAuthenticatedUser) {
      addToast({ type: "warning", title: "Cần đăng nhập", message: "Vui lòng đăng nhập để kết bạn." });
      return;
    }

    setSuggestions((prev) => prev.filter((s) => s.id !== receiverId));

    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (awardXp) awardXp(10);
        addToast({
          type: "success",
          title: "Thành công",
          message: `Đã gửi lời mời kết bạn tới ${name}. +10 XP`,
        });
        loadData();
      } else {
        addToast({ type: "error", title: "Lỗi", message: data.error || "Không thể gửi lời mời" });
        loadData();
      }
    } catch (err) {
      console.error("Error adding friend:", err);
      loadData();
    }
  };

  const handleSearchAndAddFriend = async () => {
    if (!friendName.trim()) return;
    if (!isAuthenticatedUser) {
      addToast({ type: "warning", title: "Cần đăng nhập", message: "Vui lòng đăng nhập để tìm bạn học." });
      return;
    }

    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(friendName.trim())}`);
      const data = await res.json();
      if (res.ok && data.success && data.data && data.data.length > 0) {
        const firstMatch = data.data[0];
        await handleAddFriend(firstMatch.id, firstMatch.fullName || firstMatch.username);
        setFriendName("");
      } else {
        addToast({
          type: "warning",
          title: "Không tìm thấy",
          message: `Không tìm thấy người dùng "${friendName.trim()}"`,
        });
      }
    } catch (err) {
      console.error("Error searching friend:", err);
    }
  };

  const handleProcessRequest = async (requestId: string, action: "ACCEPT" | "DECLINE") => {
    try {
      const res = await fetch("/api/friends/requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          type: "success",
          title: action === "ACCEPT" ? "Đã chấp nhận" : "Đã từ chối",
          message:
            action === "ACCEPT"
              ? "Kết bạn thành công! +10 XP"
              : "Đã từ chối lời mời kết bạn.",
        });
        if (action === "ACCEPT" && awardXp) awardXp(10);
        loadData();
      }
    } catch (err) {
      console.error("Error processing request:", err);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      const res = await fetch(`/api/friends?friendId=${encodeURIComponent(friendId)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFriends((prev) => prev.filter((f) => f.id !== friendId));
        addToast({ type: "success", title: "Đã hủy kết bạn", message: "Hủy kết bạn thành công." });
        loadData();
      } else {
        addToast({ type: "error", title: "Lỗi", message: data.error || "Không thể hủy kết bạn" });
      }
    } catch (err) {
      console.error("Error removing friend:", err);
    }
  };

  return {
    isAuthenticatedUser,
    friendName,
    setFriendName,
    friends,
    suggestions,
    pendingRequests,
    loading,
    activeSubTab,
    setActiveSubTab,
    handleAddFriend,
    handleSearchAndAddFriend,
    handleProcessRequest,
    handleRemoveFriend,
    refetch: loadData,
  };
}
