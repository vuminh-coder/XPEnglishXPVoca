"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { StudyGroup } from "../types";

export function useGroupsData(user: any, _awardXp?: (amt: number) => void) {
  void _awardXp;
  const { addToast } = useNotificationStore();
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const isAuthenticatedUser = Boolean(userId && userId !== "local_user");

  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [prevUserId, setPrevUserId] = useState(userId);

  if (userId !== prevUserId) {
    setPrevUserId(userId);
    setGroups([]);
    setLoadError(null);
    setLoading(true);
  }

  const fetchGroupsList = useCallback(async () => {
    const res = await fetch("/api/groups");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error || "Không thể tải danh sách nhóm học.");
    }
    return json;
  }, []);

  const loadGroups = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    fetchGroupsList()
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setLoadError(null);
          setGroups(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching groups:", err);
        setLoadError(
          err instanceof Error ? err.message : "Không thể tải danh sách nhóm học lúc này."
        );
        setLoading(false);
      });
  }, [fetchGroupsList]);

  useEffect(() => {
    let active = true;
    fetchGroupsList()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setLoadError(null);
          setGroups(res.data);
        }
        if (active) setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching groups:", err);
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Không thể tải danh sách nhóm học lúc này."
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [fetchGroupsList, userId]);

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

  return {
    groups,
    loading,
    loadError,
    filter,
    setFilter,
    handleJoinGroup,
    handleCreateGroup,
    filteredGroups,
    myJoinedGroups,
    refetch: loadGroups,
  };
}
