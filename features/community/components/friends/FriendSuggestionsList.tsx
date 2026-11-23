"use client";

import React from "react";
import { UserPlus, Sparkles } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { FriendSuggestion } from "../../types";

interface FriendSuggestionsListProps {
  suggestions: FriendSuggestion[];
  loading: boolean;
  onAddFriend: (receiverId: string, name: string) => void;
}

export const FriendSuggestionsList: React.FC<FriendSuggestionsListProps> = ({
  suggestions,
  loading,
  onAddFriend,
}) => {
  if (loading) {
    return (
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {[0, 1, 2].map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-2.5 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
            </div>
            <div className="h-8 w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          Chưa có gợi ý bạn học mới
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Dùng thanh tìm kiếm ở trên để tìm trực tiếp theo tên hoặc username.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {suggestions.map((sug) => {
        const cleanName = formatCleanName(sug.fullName || sug.username || "Học viên XP");
        return (
          <li key={sug.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                avatar={sug.avatar}
                avatarUrl={sug.avatarUrl}
                imageUrl={sug.imageUrl}
                emoji={sug.avatarEmoji}
                name={cleanName}
                size="w-10 h-10"
                className="shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {cleanName}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  Cấp {sug.level || 1} · {sug.title || "Thành viên XP"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAddFriend(sug.id, cleanName)}
              className="h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Kết bạn</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
