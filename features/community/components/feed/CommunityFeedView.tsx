"use client";

import React, { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, MessageSquare, RotateCcw } from "lucide-react";
import { Post } from "../../types";
import { FeedCategoryFilter } from "./FeedCategoryFilter";
import { CreatePostBox } from "./CreatePostBox";
import { PostCard } from "./PostCard";
import { CommunitySidebar } from "./CommunitySidebar";
import { CommunityFeedPostsSkeleton } from "../skeletons";

export interface CommunityFeedViewProps {
  posts: Post[];
  loading: boolean;
  loadError?: string | null;
  onRetryFeed?: () => void;
  user: any;
  currentUserName: string;
  currentUserAvatar?: string;
  postText: string;
  setPostText: (val: string) => void;
  commentText: Record<string, string>;
  setCommentText: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  activeCommentId: string | null;
  setActiveCommentId: (id: string | null) => void;
  getVisibleCount: (postId: string) => number;
  handleShowMoreComments: (postId: string) => void;
  handleCreatePost: () => void;
  handleLikePost: (postId: string) => void;
  handleAddComment: (postId: string) => void;
}

export const CommunityFeedView: React.FC<CommunityFeedViewProps> = ({
  posts,
  loading,
  loadError,
  onRetryFeed,
  user,
  currentUserName,
  currentUserAvatar,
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
}) => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const shouldReduceMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "all") return posts;
    const searchKey = selectedCategory.replace("#", "").toLowerCase();
    return posts.filter((post) => {
      const contentMatch = post.content?.toLowerCase().includes(searchKey);
      const tagMatch = post.vocabTags?.some((tag) =>
        tag.replace("#", "").toLowerCase().includes(searchKey)
      );
      return Boolean(contentMatch || tagMatch);
    });
  }, [posts, selectedCategory]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
      {/* Left 8/12: Editorial Unboxed Feed Column */}
      <div className="lg:col-span-8 lg:pr-8 space-y-5 min-w-0">
        <CreatePostBox
          user={user}
          currentUserName={currentUserName}
          currentUserAvatar={currentUserAvatar}
          postText={postText}
          setPostText={setPostText}
          onCreatePost={handleCreatePost}
        />

        <FeedCategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {loading ? (
          <CommunityFeedPostsSkeleton />
        ) : loadError && posts.length === 0 ? (
          <div
            role="alert"
            data-testid="community-feed-error"
            className="p-4 rounded-xl bg-amber-tint border border-amber-accent/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-xs font-medium text-amber-text">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{loadError}</span>
            </div>
            {onRetryFeed && (
              <button
                type="button"
                onClick={onRetryFeed}
                className="h-8 px-3 rounded-lg bg-surface hover:bg-surface-hover border border-theme text-main text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            )}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-12 text-center space-y-2 border-t border-theme">
            <MessageSquare className="w-8 h-8 text-muted-theme mx-auto" />
            <h3 className="font-bold text-sm text-main font-display">
              {selectedCategory === "all"
                ? "Chưa có bài viết nào"
                : `Chưa có bài viết nào thuộc "${selectedCategory}"`}
            </h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Hãy là người đầu tiên chia sẻ bài viết hoặc từ vựng mới để nhận ngay +20 XP!
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.2, 0, 0, 1] }}
              className="divide-y divide-slate-200/70 dark:divide-slate-800/70"
            >
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  user={user}
                  currentUserName={currentUserName}
                  currentUserAvatar={currentUserAvatar}
                  activeCommentId={activeCommentId}
                  setActiveCommentId={setActiveCommentId}
                  commentText={commentText[post.id] || ""}
                  setCommentText={(val) =>
                    setCommentText((prev) => ({ ...prev, [post.id]: val }))
                  }
                  visibleCount={getVisibleCount(post.id)}
                  onShowMoreComments={() => handleShowMoreComments(post.id)}
                  onLikePost={() => handleLikePost(post.id)}
                  onAddComment={() => handleAddComment(post.id)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Right 4/12: Hairline-Split Context Sidebar */}
      <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7">
        <div className="lg:sticky lg:top-4">
          <CommunitySidebar user={user} />
        </div>
      </div>
    </div>
  );
};
