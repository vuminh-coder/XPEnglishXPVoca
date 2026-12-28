"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { useLeaderboardCatalogStore } from "@/stores/leaderboardCatalogStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import {
  useCommunityCatalogStore,
  buildFeedSwrKey,
  COMMUNITY_CACHE_VERSION,
  isAuthenticatedCommunityUser,
} from "@/stores/communityCatalogStore";
import { Post } from "../types";

const INITIAL_COMMENTS = 3;
const LOAD_MORE_COMMENTS = 5;

function readInitialCachedFeed(userId: string | undefined, isAuthPending: boolean): Post[] | null {
  if (isAuthPending) return null;
  const state = useCommunityCatalogStore.getState();
  if (!state.hasClientHydrated) return null;
  const key = buildFeedSwrKey(userId);
  const entry = state.feedByScope[key];
  if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
  return entry.data;
}

export function useFeedData(
  user: any,
  currentUserName: string,
  currentUserAvatar: string | undefined,
  _awardXp?: (amt: number) => void,
  enabled: boolean = true
) {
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

  const initialPosts = enabled ? readInitialCachedFeed(userId, isAuthPending) : null;

  const [posts, setPosts] = useState<Post[]>(() => initialPosts ?? []);
  const [loading, setLoading] = useState<boolean>(() =>
    enabled ? (isAuthPending ? true : !initialPosts) : false
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [postText, setPostText] = useState("");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [visibleComments, setVisibleComments] = useState<Record<string, number>>({});

  const scopeResetKey = `${userId ?? ""}:${isAuthPending}:${enabled}`;
  const [prevScopeResetKey, setPrevScopeResetKey] = useState(scopeResetKey);
  const postsRef = useRef<Post[]>(posts);

  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  // Isolate feed interaction flags (`liked`) and draft state synchronously across account switch / logout (CM-06)
  if (scopeResetKey !== prevScopeResetKey) {
    setPrevScopeResetKey(scopeResetKey);
    const nextCached = enabled ? readInitialCachedFeed(userId, isAuthPending) : null;
    setPosts(nextCached ?? []);
    setLoading(enabled ? (isAuthPending ? true : !nextCached) : false);
    setLoadError(null);
    setPostText("");
    setCommentText({});
    setActiveCommentId(null);
    setVisibleComments({});
  }

  const runFeedLoad = useCallback(
    async (options: { forceRefresh?: boolean; signal?: AbortSignal } = {}) => {
      if (!enabled || isAuthPending) {
        if (!enabled) setLoading(false);
        return;
      }

      const store = useCommunityCatalogStore.getState();
      store.markClientHydrated();
      store.hydrateCommunitySessionCache();

      const snapshot = store.getCachedFeedSnapshot(userId);
      if (snapshot && !options.forceRefresh) {
        setPosts(snapshot.data);
        setLoadError(null);
        setLoading(false);

        if (snapshot.isFresh) {
          return;
        }
      } else if (!snapshot) {
        setLoading(true);
      }

      try {
        const result = await store.fetchFeedPosts({
          userId,
          forceRefresh: Boolean(options.forceRefresh),
          signal: options.signal,
        });
        if (options.signal?.aborted) return;

        setPosts(result.data);
        setLoadError(null);
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError" || options.signal?.aborted) {
          return;
        }
        console.warn("Error fetching posts:", err);
        const currentSnapshot = useCommunityCatalogStore.getState().getCachedFeedSnapshot(userId);
        if (currentSnapshot?.data) {
          setPosts(currentSnapshot.data);
          setLoadError(null);
          return;
        }
        const message =
          err instanceof Error ? err.message : "Không thể tải bảng tin cộng đồng lúc này.";
        setLoadError(message);
        useNotificationStore.getState?.()?.addToast?.({
          type: "warning",
          title: "Lỗi tải bảng tin",
          message,
        });
      } finally {
        if (!options.signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [enabled, isAuthPending, userId]
  );

  useEffect(() => {
    if (!enabled) {
      const id = queueMicrotask(() => setLoading(false));
      void id;
      return;
    }

    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        void runFeedLoad({ signal: controller.signal });
      }
    });

    return () => {
      controller.abort();
    };
  }, [enabled, runFeedLoad]);

  const refetch = useCallback(
    async (options: { forceRefresh?: boolean } = { forceRefresh: true }) => {
      await runFeedLoad({ forceRefresh: options.forceRefresh ?? true });
    },
    [runFeedLoad]
  );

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

      const targetPost = postsRef.current.find((p) => p.id === postId);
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
            const updater = (prev: Post[]) =>
              prev.map((p) => {
                if (p.id !== postId) return p;
                const existingIds = new Set((p.comments || []).map((c) => c.id));
                const appended = data.data.filter((c: { id: string }) => !existingIds.has(c.id));
                return {
                  ...p,
                  comments: [...(p.comments || []), ...appended],
                };
              });
            const nextPosts = updater(postsRef.current);
            postsRef.current = nextPosts;
            setPosts(nextPosts);
            useCommunityCatalogStore
              .getState()
              .setFeedPostsForScope(userId, nextPosts, { persistSession: true });
          }
        } catch (err) {
          console.error("Error loading additional comments:", err);
        }
      }
    },
    [userId, visibleComments]
  );

  const handleCreatePost = async () => {
    if (!postText.trim()) return;
    if (!isAuthenticatedUser) {
      addToast({
        type: "warning",
        title: "Cần đăng nhập",
        message: "Đăng nhập để đăng bài & nhận +20 XP.",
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

    const optimisticList = [tempPost, ...postsRef.current];
    postsRef.current = optimisticList;
    setPosts(optimisticList);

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
        if (xpEarned > 0 || data.data.profile) {
          useLeaderboardCatalogStore.getState().markLeaderboardCachesStale?.();
          useProfileCatalogStore.getState().markProfileOverviewStale?.(userId);
        }
        addToast({
          type: "success",
          title: "Thành công",
          message: xpEarned > 0 ? `Đã đăng bài viết! +${xpEarned} XP` : "Đã đăng bài viết!",
        });
        const confirmedPosts = postsRef.current.map((p) =>
          p.id === tempId
            ? {
                ...data.data,
                author: currentUserName,
                avatar: currentUserAvatar,
                authorAvatar: currentUserAvatar,
              }
            : p
        );
        postsRef.current = confirmedPosts;
        setPosts(confirmedPosts);
        useCommunityCatalogStore.getState().setFeedPostsForScope(userId, confirmedPosts, {
          persistSession: true,
          touchTimestamp: true,
        });
      } else {
        const rolledBack = postsRef.current.filter((p) => p.id !== tempId);
        postsRef.current = rolledBack;
        setPosts(rolledBack);
        setPostText(currentContent);
        addToast({
          type: "error",
          title: "Không thể đăng bài",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error creating post:", err);
      const rolledBack = postsRef.current.filter((p) => p.id !== tempId);
      postsRef.current = rolledBack;
      setPosts(rolledBack);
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

    const prevSnapshot = postsRef.current;
    const optimisticPosts = prevSnapshot.map((p) => {
      if (p.id === id) {
        const nextLiked = !p.liked;
        const nextLikes = nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1);
        return { ...p, liked: nextLiked, likes: nextLikes };
      }
      return p;
    });
    postsRef.current = optimisticPosts;
    setPosts(optimisticPosts);

    try {
      const res = await fetch(`/api/posts/${id}/like`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        const { liked, likesCount } = data.data;
        const confirmedPosts = postsRef.current.map((p) =>
          p.id === id ? { ...p, likes: likesCount, liked } : p
        );
        postsRef.current = confirmedPosts;
        setPosts(confirmedPosts);
        useCommunityCatalogStore.getState().setFeedPostsForScope(userId, confirmedPosts, {
          persistSession: true,
        });
      } else {
        postsRef.current = prevSnapshot;
        setPosts(prevSnapshot);
        addToast({
          type: "error",
          title: "Không thể tương tác",
          message: data.error || "Vui lòng thử lại sau.",
        });
      }
    } catch (err) {
      console.error("Error liking post:", err);
      postsRef.current = prevSnapshot;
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
      const rolledBack = postsRef.current.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: Math.max(0, (p.commentsCount || 1) - 1),
              comments: (p.comments || []).filter((c) => c.id !== optimisticId),
            }
          : p
      );
      postsRef.current = rolledBack;
      setPosts(rolledBack);
      setCommentText((prev) => ({
        ...prev,
        [postId]: prev[postId] || trimmedText,
      }));
    };

    const targetBefore = postsRef.current.find((p) => p.id === postId);
    const optimisticPosts = postsRef.current.map((p) =>
      p.id === postId
        ? {
            ...p,
            commentsCount: (p.commentsCount || 0) + 1,
            comments: [...(p.comments || []), optimisticComment],
          }
        : p
    );
    postsRef.current = optimisticPosts;
    setPosts(optimisticPosts);
    setVisibleComments((prev) => ({
      ...prev,
      [postId]: Math.max(
        prev[postId] || INITIAL_COMMENTS,
        (targetBefore?.comments.length || 0) + 1
      ),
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
        const confirmedPosts = postsRef.current.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: (p.comments || []).map((c) =>
                  c.id === optimisticId ? { ...data.data, timeAgo: "Vừa xong" } : c
                ),
              }
            : p
        );
        postsRef.current = confirmedPosts;
        setPosts(confirmedPosts);
        useCommunityCatalogStore.getState().setFeedPostsForScope(userId, confirmedPosts, {
          persistSession: true,
        });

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
        if (xpEarned > 0 || data.profile) {
          useLeaderboardCatalogStore.getState().markLeaderboardCachesStale?.();
          useProfileCatalogStore.getState().markProfileOverviewStale?.(userId);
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

  const cachedFeedEntry = useCommunityCatalogStore((s) =>
    s.hasClientHydrated && !isAuthPending ? s.feedByScope[buildFeedSwrKey(userId)] : undefined
  );
  const hasFreshCache = Boolean(
    cachedFeedEntry &&
      cachedFeedEntry.version === COMMUNITY_CACHE_VERSION &&
      cachedFeedEntry.timestamp > 0
  );

  return {
    posts,
    loading,
    loadError,
    isAuthPending,
    hasClientHydrated,
    hasFreshCache,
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
    refetch,
  };
}
