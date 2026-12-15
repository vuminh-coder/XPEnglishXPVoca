"use client";

import React from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";

interface CreatePostBoxProps {
  user: any;
  currentUserName: string;
  currentUserAvatar?: string;
  postText: string;
  setPostText: (val: string) => void;
  onCreatePost: () => void;
}

const SUGGESTED_TAGS = ["#hoidap", "#chiase", "#ielts", "#thaoluan"];

export const CreatePostBox: React.FC<CreatePostBoxProps> = ({
  user,
  currentUserName,
  currentUserAvatar,
  postText,
  setPostText,
  onCreatePost,
}) => {
  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");
  const canSubmit = postText.trim().length > 0;

  const handleAppendTag = (tag: string) => {
    if (postText.includes(tag)) return;
    const prefix = postText.trim().length > 0 && !postText.endsWith(" ") ? " " : "";
    setPostText(`${postText}${prefix}${tag} `);
  };

  return (
    <section
      aria-label="Soạn bài viết chia sẻ cộng đồng"
      className="pb-4 border-b border-theme space-y-2.5"
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          avatar={currentUserAvatar}
          avatarUrl={currentUserAvatar}
          emoji={user?.avatarEmoji}
          name={currentUserName}
          size="w-9 h-9"
          className="shrink-0 mt-1 ring-1 ring-[var(--xp-border)]"
        />

        <div className="flex-1 min-w-0 space-y-1.5">
          <label
            htmlFor="post-textarea"
            className="block text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme"
          >
            Chia sẻ kinh nghiệm học tập
          </label>
          <textarea
            id="post-textarea"
            rows={2}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder={
              isAuthenticatedUser
                ? "Bạn vừa học được từ vựng hay mẹo nhớ nào hôm nay? (Thêm #hashtag để phân loại)"
                : "Đăng nhập để chia sẻ bài viết và nhận +20 XP..."
            }
            className="w-full rounded-xl border border-theme bg-surface-input px-3 py-2 text-base sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand resize-y min-h-[4.375rem] transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-12">
        <div className="flex flex-wrap items-center gap-3">
          {SUGGESTED_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleAppendTag(tag)}
              className="py-1 text-xs font-semibold text-sub hover:text-brand-text cursor-pointer transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {!isAuthenticatedUser ? (
          <Link
            href="/login"
            className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3.5 sm:px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main hover:text-brand-text text-xs font-semibold inline-flex items-center transition-colors"
          >
            Đăng nhập để đăng bài
          </Link>
        ) : (
          <button
            type="button"
            onClick={onCreatePost}
            disabled={!canSubmit}
            className={`min-h-[2.75rem] sm:min-h-0 sm:h-8 px-4 sm:px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
              canSubmit
                ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
                : "bg-canvas-subtle border border-theme text-muted-theme"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Đăng bài</span>
          </button>
        )}
      </div>
    </section>
  );
};
