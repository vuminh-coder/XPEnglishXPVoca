"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { StudyGroup } from "../types";

export function useGroupsData(user: any, _awardXp?: (amt: number) => void) {
  void _awardXp;
  const { addToast } = useNotificationStore();
  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");

  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadGroups = useCallback(() => {
    setLoading(true);
    fetch("/api/groups")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setGroups(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching groups:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleJoinGroup = async (id: string) => {
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để tham gia nhóm học tập.",
      });
      return;
    }

    const prevSnapshot = groups;
    let isNowJoined = false;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          isNowJoined = !g.joined;
          const newCount = isNowJoined ? g.memberCount + 1 : Math.max(0, g.memberCount - 1);
          return { ...g, joined: isNowJoined, memberCount: newCount };
        }
        return g;
      })
    );

    try {
      const res = await fetch(`/api/groups/${id}/join`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        const { joined, memberCount } = data.data;
        setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, memberCount, joined } : g)));
        addToast({
          type: "success",
          title: joined ? "Tham gia thành công" : "Đã rời nhóm",
          message: joined ? "Bạn đã tham gia nhóm học tập!" : "Đã rời nhóm học tập.",
        });
      } else {
        setGroups(prevSnapshot);
        addToast({
          type: "error",
          title: "Không thể cập nhật",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error toggling group member:", err);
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
        message: "Khởi tạo câu lạc bộ mới yêu cầu cấp độ 15 trở lên!",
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
      return groups.filter(
        (g) =>
          g.name?.toLowerCase().includes("toeic") ||
          g.name?.toLowerCase().includes("ielts") ||
          g.tag?.toLowerCase().includes("toeic") ||
          g.tag?.toLowerCase().includes("ielts")
      );
    if (filter === "speaking")
      return groups.filter(
        (g) =>
          g.name?.toLowerCase().includes("giao tiếp") ||
          g.name?.toLowerCase().includes("ipa") ||
          g.name?.toLowerCase().includes("speaking") ||
          g.name?.toLowerCase().includes("chat")
      );
    return groups;
  }, [groups, filter]);

  const myJoinedGroups = useMemo(() => groups.filter((g) => g.joined), [groups]);

  return {
    groups,
    loading,
    filter,
    setFilter,
    handleJoinGroup,
    handleCreateGroup,
    filteredGroups,
    myJoinedGroups,
    refetch: loadGroups,
  };
}
