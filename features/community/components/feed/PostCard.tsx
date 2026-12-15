"use client";

import React from "react";
import { Heart, MessageCircle, Send } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { Post } from "../../types";

interface PostCardProps {
  post: Post;
  user: any;
  currentUserName: string;
  currentUserAvatar?: string;
  activeCommentId: string | null;
  setActiveCommentId: (id: string | null) => void;
  commentText: string;
  setCommentText: (val: string) => void;
  visibleCount: number;
  onShowMoreComments: () => void;
  onLikePost: () => void;
  onAddComment: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  user,
  currentUserName,
  currentUserAvatar,
  activeCommentId,
  setActiveCommentId,
  commentText,
  setCommentText,
  visibleCount,
  onShowMoreComments,
  onLikePost,
  onAddComment,
}) => {
  const isCommentsOpen = activeCommentId === post.id;
  const authorName = formatCleanName(post.author || "Học viên XP");
  const visibleComments = (post.comments || []).slice(0, visibleCount);
  const totalComments = Math.max(post.commentsCount || 0, post.comments?.length || 0);
  const remainingComments = Math.max(0, totalComments - visibleComments.length);
  const canSendComment = commentText.trim().length > 0;

  return (
    <article className="py-5 first:pt-2 space-y-3">
      {/* Author Header */}
      <div className="flex items-center gap-3">
        <UserAvatar
          avatar={post.authorAvatar || post.avatar}
          avatarUrl={post.authorAvatar || post.avatar}
          emoji={post.avatarEmoji}
          name={authorName}
          size="w-9 h-9"
          className="shrink-0 ring-1 ring-[var(--xp-border)]"
        />
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-main truncate">
            {authorName}
          </h3>
          <p className="text-[0.6875rem] font-medium text-muted-theme truncate">
            {post.meta}
          </p>
        </div>
      </div>

      {/* Post Body */}
      <div className="text-sm text-main leading-relaxed whitespace-pre-line">
        {post.content}
      </div>

      {/* Topic Tags */}
      {post.vocabTags && post.vocabTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {post.vocabTags.map((tag, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text text-xs font-semibold"
            >
              {tag.startsWith("#") ? tag : `#${tag}`}
            </span>
          ))}
        </div>
      )}

      {/* Flat Ghost Actions */}
      <div className="flex items-center gap-4 pt-1">
        <button
          type="button"
          onClick={onLikePost}
          className={`min-h-[2.75rem] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-bold py-1.5 px-2.5 -ml-2 rounded-lg transition-colors cursor-pointer ${
            post.liked
              ? "text-crimson-text bg-crimson-tint"
              : "text-sub hover:bg-surface-hover hover:text-main"
          }`}
        >
          <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
          <span className="tabular-nums">{post.likes || 0}</span>
          <span>Thích</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCommentId(isCommentsOpen ? null : post.id)}
          className={`min-h-[2.75rem] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-bold py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer ${
            isCommentsOpen
              ? "text-brand-text bg-brand-tint"
              : "text-sub hover:bg-surface-hover hover:text-main"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span className="tabular-nums">{post.commentsCount || post.comments?.length || 0}</span>
          <span>Bình luận</span>
        </button>
      </div>

      {/* Indented Hairline Comment Thread (Unboxed) */}
      {(isCommentsOpen || (post.comments && post.comments.length > 0)) && (
        <div className="mt-2 ml-2 sm:ml-4 pl-3.5 border-l-2 border-theme space-y-3">
          {visibleComments.map((cmt) => {
            const cmtName = formatCleanName(cmt.author || "Học viên XP");
            return (
              <div key={cmt.id} className="flex items-start gap-2.5">
                <UserAvatar
                  avatar={cmt.avatar}
                  avatarUrl={cmt.avatar}
                  emoji={cmt.avatarEmoji}
                  name={cmtName}
                  size="w-7 h-7"
                  className="shrink-0 mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-xs font-bold text-main">
                      {cmtName}
                    </span>
                    <span className="text-[0.6875rem] text-muted-theme">
                      {cmt.timeAgo || "Gần đây"}
                    </span>
                  </div>
                  <p className="text-xs text-sub leading-relaxed mt-0.5">
                    {cmt.content}
                  </p>
                </div>
              </div>
            );
          })}

          {remainingComments > 0 && (
            <button
              type="button"
              onClick={onShowMoreComments}
              className="min-h-[2.75rem] sm:min-h-0 inline-flex items-center text-xs font-bold text-brand-text hover:underline cursor-pointer"
            >
              Xem thêm {remainingComments} bình luận
            </button>
          )}

          {isCommentsOpen && (
            <div className="flex items-center gap-2 pt-1">
              <UserAvatar
                avatar={currentUserAvatar}
                avatarUrl={currentUserAvatar}
                emoji={user?.avatarEmoji}
                name={currentUserName}
                size="w-7 h-7"
                className="shrink-0 hidden sm:flex"
              />
              <input
                type="text"
                aria-label={`Viết bình luận cho bài viết của ${authorName}`}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && canSendComment) {
                    e.preventDefault();
                    onAddComment();
                  }
                }}
                placeholder="Viết bình luận góp ý (+5 XP)..."
                className="flex-1 min-w-0 h-9 sm:h-8 px-3 rounded-xl border border-theme bg-surface-input text-base sm:text-xs text-main placeholder:text-muted-theme focus:outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={onAddComment}
                disabled={!canSendComment}
                aria-label="Gửi bình luận"
                className={`min-h-[2.75rem] sm:min-h-0 h-11 sm:h-8 px-3.5 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                  canSendComment
                    ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
                    : "bg-canvas-subtle border border-theme text-muted-theme"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Gửi</span>
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
