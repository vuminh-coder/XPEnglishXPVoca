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
  awardXp: (amt: number) => void
) {
  const { addToast } = useNotificationStore();
  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postText, setPostText] = useState("");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [visibleComments, setVisibleComments] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/posts")
      .then((res) => res.json())
      .then((res) => {
        if (active && res.success && res.data) {
          setPosts(res.data);
        }
      })
      .catch((err) => {
        console.error("Error fetching posts:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const getVisibleCount = useCallback(
    (postId: string) => visibleComments[postId] || INITIAL_COMMENTS,
    [visibleComments]
  );

  const handleShowMoreComments = useCallback((postId: string) => {
    setVisibleComments((prev) => ({
      ...prev,
      [postId]: (prev[postId] || INITIAL_COMMENTS) + LOAD_MORE_COMMENTS,
    }));
  }, []);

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
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        const xpEarned = typeof data.data.xpAwarded === "number" ? data.data.xpAwarded : 20;
        if (data.data.profile) {
          useUserStore.getState().updateUserStats({
            totalXp: data.data.profile.totalXp,
            level: data.data.profile.level,
            ...(data.data.profile.title ? { title: data.data.profile.title } : {}),
          });
        } else if (!isAuthenticatedUser && xpEarned > 0) {
          awardXp(xpEarned);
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
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        const { liked, likesCount } = data.data;
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: likesCount, liked } : p)));
      } else {
        setPosts(prevSnapshot);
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
    setCommentText((prev) => ({ ...prev, [postId]: "" }));

    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmedText }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        awardXp(5);
        addToast({ type: "success", title: "Bình luận", message: "Đã gửi bình luận! +5 XP" });
      } else {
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
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  return {
    posts,
    loading,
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
