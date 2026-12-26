"use client";

import { useState, useEffect, useCallback } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { Post } from "../types";

const INITIAL_COMMENTS = 3;
const LOAD_MORE_COMMENTS = 5;

export function useFeedData(
  user: any,
  currentUserName: string,
  currentUserAvatar: string | undefined,
  _awardXp?: (amt: number) => void,
  enabled: boolean = true
) {
  void _awardXp;
  const { addToast } = useNotificationStore();
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const isAuthenticatedUser = Boolean(userId && userId !== "local_user");

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [postText, setPostText] = useState("");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [visibleComments, setVisibleComments] = useState<Record<string, number>>({});
  const [prevUserId, setPrevUserId] = useState(userId);

  // Isolate feed interaction flags (`liked`) and draft state synchronously across account switch / logout (CM-06)
  if (userId !== prevUserId) {
    setPrevUserId(userId);
    setLoading(true);
    setLoadError(null);
    setPosts([]);
    setPostText("");
    setCommentText({});
    setActiveCommentId(null);
    setVisibleComments({});
  }

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);

    fetch("/api/posts")
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || "Không thể tải bảng tin cộng đồng.");
        }
        return json;
      })
      .then((res) => {
        if (active && res.success && res.data) {
          setLoadError(null);
          setPosts(res.data);
        }
      })
      .catch((err) => {
        console.warn("Error fetching posts:", err);
        if (active) {
          const message =
            err instanceof Error ? err.message : "Không thể tải bảng tin cộng đồng lúc này.";
          setLoadError(message);
          useNotificationStore.getState?.()?.addToast?.({
            type: "warning",
            title: "Lỗi tải bảng tin",
            message,
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, enabled]);

  const getVisibleCount = useCallback(
    (postId: string) => visibleComments[postId] || INITIAL_COMMENTS,
    [visibleComments]
  );

  const handleShowMoreComments = useCallback(
    async (postId: string) => {
      const currentVisible = visibleComments[postId] || INITIAL_COMMENTS;
      const nextVisible = currentVisible + LOAD_MORE_COMMENTS;
      setVisibleComments((prev) => ({
        ...prev,
        [postId]: nextVisible,
      }));

      const targetPost = posts.find((p) => p.id === postId);
      if (!targetPost) return;

      const loadedCount = targetPost.comments?.length || 0;
      const totalCount = targetPost.commentsCount || loadedCount;
      if (loadedCount < totalCount && nextVisible > loadedCount) {
        try {
          const res = await fetch(
            `/api/posts/${encodeURIComponent(postId)}/comments?skip=${loadedCount}&limit=10`
          );
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success && Array.isArray(data.data) && data.data.length > 0) {
            setPosts((prev) =>
              prev.map((p) => {
                if (p.id !== postId) return p;
                const existingIds = new Set((p.comments || []).map((c) => c.id));
                const appended = data.data.filter((c: { id: string }) => !existingIds.has(c.id));
                return {
                  ...p,
                  comments: [...(p.comments || []), ...appended],
                };
              })
            );
          }
        } catch (err) {
          console.error("Error loading additional comments:", err);
        }
      }
    },
    [posts, visibleComments]
  );

  const handleCreatePost = async () => {
    if (!postText.trim()) return;
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để đăng bài chia sẻ và nhận +20 XP.",
      });
      return;
    }

    const currentContent = postText.trim();
    setPostText("");

    const tempId = `temp-${Date.now()}`;
    const hashtagRegex = /#[\wÀ-ỹ]+/g;
    const tags = currentContent.match(hashtagRegex) || [];

    const tempPost: Post = {
      id: tempId,
      author: currentUserName,
      avatar: currentUserAvatar,
      authorAvatar: currentUserAvatar,
      avatarEmoji: user?.avatarEmoji || "",
      meta: "Vừa xong · " + (user?.title || "Thành viên"),
      content: currentContent,
      vocabTags: Array.from(new Set(tags)),
      likes: 0,
      commentsCount: 0,
      liked: false,
      comments: [],
    };

    setPosts((prev) => [tempPost, ...prev]);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: currentContent }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        const xpEarned = typeof data.data.xpAwarded === "number" ? data.data.xpAwarded : 0;
        if (data.data.profile) {
          useUserStore.getState().updateUserStats({
            totalXp: data.data.profile.totalXp,
            level: data.data.profile.level,
            ...(data.data.profile.title ? { title: data.data.profile.title } : {}),
          });
        }
        addToast({
          type: "success",
          title: "Thành công",
          message: xpEarned > 0 ? `Đã đăng bài viết! +${xpEarned} XP` : "Đã đăng bài viết!",
        });
        setPosts((prev) =>
          prev.map((p) =>
            p.id === tempId
              ? {
                  ...data.data,
                  author: currentUserName,
                  avatar: currentUserAvatar,
                  authorAvatar: currentUserAvatar,
                }
              : p
          )
        );
      } else {
        setPosts((prev) => prev.filter((p) => p.id !== tempId));
        setPostText(currentContent);
        addToast({
          type: "error",
          title: "Không thể đăng bài",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error creating post:", err);
      setPosts((prev) => prev.filter((p) => p.id !== tempId));
      setPostText(currentContent);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể đăng bài viết lúc này.",
      });
    }
  };

  const handleLikePost = async (id: string) => {
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để thả tim bài viết.",
      });
      return;
    }

    const prevSnapshot = posts;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextLiked = !p.liked;
          const nextLikes = nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1);
          return { ...p, liked: nextLiked, likes: nextLikes };
        }
        return p;
      })
    );

    try {
      const res = await fetch(`/api/posts/${id}/like`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        const { liked, likesCount } = data.data;
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: likesCount, liked } : p)));
      } else {
        setPosts(prevSnapshot);
        addToast({
          type: "error",
          title: "Không thể tương tác",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error liking post:", err);
      setPosts(prevSnapshot);
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = commentText[postId] || "";
    if (!text.trim()) return;
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để gửi bình luận.",
      });
      return;
    }

    const trimmedText = text.trim();
    const optimisticId = `temp-cmt-${Date.now()}`;
    const optimisticComment = {
      id: optimisticId,
      author: currentUserName,
      avatar: currentUserAvatar,
      avatarEmoji: user?.avatarEmoji || "",
      content: trimmedText,
      timeAgo: "Vừa xong",
    };

    const rollbackOptimisticComment = () => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                commentsCount: Math.max(0, (p.commentsCount || 1) - 1),
                comments: (p.comments || []).filter((c) => c.id !== optimisticId),
              }
            : p
        )
      );
      setCommentText((prev) => ({
        ...prev,
        [postId]: prev[postId] || trimmedText,
      }));
    };

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: (p.commentsCount || 0) + 1,
              comments: [...(p.comments || []), optimisticComment],
            }
          : p
      )
    );
    setVisibleComments((prev) => ({
      ...prev,
      [postId]: Math.max(prev[postId] || INITIAL_COMMENTS, (posts.find((p) => p.id === postId)?.comments.length || 0) + 1),
    }));
    setCommentText((prev) => ({ ...prev, [postId]: "" }));

    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmedText }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  comments: (p.comments || []).map((c) =>
                    c.id === optimisticId ? { ...data.data, timeAgo: "Vừa xong" } : c
                  ),
                }
              : p
          )
        );

        const xpEarned = typeof data.xpAwarded === "number" ? data.xpAwarded : 0;
        if (data.profile && typeof data.profile.totalXp === "number") {
          useUserStore.getState().updateUserStats({
            totalXp: data.profile.totalXp,
            level: data.profile.level,
            ...(data.profile.title ? { title: data.profile.title } : {}),
          });
        } else if (xpEarned > 0) {
          useUserStore.getState().applyLocalReward({ xp: xpEarned });
        }

        addToast({
          type: "success",
          title: "Bình luận",
          message: xpEarned > 0 ? `Đã gửi bình luận! +${xpEarned} XP` : "Đã gửi bình luận!",
        });
      } else {
        rollbackOptimisticComment();
        addToast({
          type: "error",
          title: "Không thể bình luận",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      rollbackOptimisticComment();
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể gửi bình luận lúc này.",
      });
    }
  };

  return {
    posts,
    loading,
    loadError,
    postText,
    setPostText,
    commentText,
    setCommentText,
    activeCommentId,
    setActiveCommentId,
    getVisibleCount,
    handleShowMoreComments,
    handleCreatePost,
    handleLikePost,
    handleAddComment,
  };
}
