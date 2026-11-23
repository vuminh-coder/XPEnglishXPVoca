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
      className="pb-4 border-b border-slate-200/80 dark:border-slate-800/80 space-y-2.5"
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          avatar={currentUserAvatar}
          avatarUrl={currentUserAvatar}
          emoji={user?.avatarEmoji}
          name={currentUserName}
          size="w-9 h-9"
          className="shrink-0 mt-1 ring-1 ring-slate-200 dark:ring-slate-700"
        />

        <div className="flex-1 min-w-0 space-y-1.5">
          <label
            htmlFor="post-textarea"
            className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 resize-y min-h-[70px] transition-colors"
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
              className="text-xs font-semibold text-slate-500 hover:text-[#0059bb] dark:text-slate-400 dark:hover:text-sky-400 cursor-pointer transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {!isAuthenticatedUser ? (
          <Link
            href="/login"
            className="h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 text-xs font-semibold inline-flex items-center transition-colors"
          >
            Đăng nhập để đăng bài
          </Link>
        ) : (
          <button
            type="button"
            onClick={onCreatePost}
            disabled={!canSubmit}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
              canSubmit
                ? "bg-[#0059bb] hover:bg-[#004696] text-white"
                : "bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-400 dark:text-slate-500"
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
