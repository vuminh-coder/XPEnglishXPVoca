"use client";

import React, { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare } from "lucide-react";
import { Post } from "../../types";
import { FeedCategoryFilter } from "./FeedCategoryFilter";
import { CreatePostBox } from "./CreatePostBox";
import { PostCard } from "./PostCard";
import { CommunitySidebar } from "./CommunitySidebar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";

export interface CommunityFeedViewProps {
  posts: Post[];
  loading: boolean;
  loadError?: string | null;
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

const POST_SKELETONS = [0, 1, 2];

export const CommunityFeedView: React.FC<CommunityFeedViewProps> = ({
  posts,
  loading,
  loadError,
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
          <div className="divide-y divide-[var(--xp-border)]">
            {POST_SKELETONS.map((i) => (
              <div key={i} className="py-5 space-y-3">
                <div className="flex items-center gap-3">
                  <ShimmerCircle className="w-9 h-9" />
                  <div className="space-y-1.5">
                    <ShimmerBox className="h-3.5 w-32 rounded" />
                    <ShimmerBox className="h-2.5 w-24 rounded" />
                  </div>
                </div>
                <div className="space-y-2">
                  <ShimmerBox className="h-3.5 w-full rounded" />
                  <ShimmerBox className="h-3.5 w-4/5 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError && filteredPosts.length === 0 ? (
          <div
            role="alert"
            className="p-4 rounded-xl bg-amber-tint border border-amber-accent/35 text-xs font-medium text-amber-text"
          >
            {loadError}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-12 text-center space-y-2 border-t border-theme">
            <MessageSquare className="w-8 h-8 text-muted-theme mx-auto" />
            <h3 className="font-bold text-sm text-main font-display">
              {selectedCategory === "all"
                ? "Chưa có bài viết nào"
                : `Chưa có bài viết nào thuộc "${selectedCategory}"`}
            </h3>
            <p className="text-xs text-sub max-w-xs mx-auto">
              Hãy là người đầu tiên chia sẻ bài viết hoặc từ vựng mới để nhận ngay +20 XP!
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
              className="divide-y divide-[var(--xp-border)]"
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
      <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7">
        <div className="lg:sticky lg:top-4">
          <CommunitySidebar user={user} />
        </div>
      </div>
    </div>
  );
};
