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
  const remainingComments = Math.max(0, (post.comments?.length || 0) - visibleCount);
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
          className="shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700"
        />
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {authorName}
          </h3>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {post.meta}
          </p>
        </div>
      </div>

      {/* Post Body */}
      <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
        {post.content}
      </div>

      {/* Topic Tags */}
      {post.vocabTags && post.vocabTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {post.vocabTags.map((tag, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-[#0059bb] dark:text-sky-300 text-xs font-semibold"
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
          className={`inline-flex items-center gap-1.5 text-xs font-bold py-1 px-2 -ml-2 rounded-lg transition-colors cursor-pointer ${
            post.liked
              ? "text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/30"
              : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
          <span className="tabular-nums">{post.likes || 0}</span>
          <span>Thích</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCommentId(isCommentsOpen ? null : post.id)}
          className={`inline-flex items-center gap-1.5 text-xs font-bold py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            isCommentsOpen
              ? "text-[#0059bb] dark:text-sky-400 bg-sky-50/80 dark:bg-sky-950/30"
              : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span className="tabular-nums">{post.commentsCount || post.comments?.length || 0}</span>
          <span>Bình luận</span>
        </button>
      </div>

      {/* Indented Hairline Comment Thread (Unboxed) */}
      {(isCommentsOpen || (post.comments && post.comments.length > 0)) && (
        <div className="mt-2 ml-2 sm:ml-4 pl-3.5 border-l-2 border-slate-200/80 dark:border-slate-800 space-y-3">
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
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {cmtName}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      {cmt.timeAgo || "Gần đây"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-0.5">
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
              className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer"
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
                className="flex-1 h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400"
              />
              <button
                type="button"
                onClick={onAddComment}
                disabled={!canSendComment}
                aria-label="Gửi bình luận"
                className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                  canSendComment
                    ? "bg-[#0059bb] hover:bg-[#004696] text-white"
                    : "bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-400"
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
