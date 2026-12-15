"use client";

import React from "react";
import { UserPlus, Sparkles } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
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
      <div className="divide-y divide-[var(--xp-border)]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShimmerCircle className="w-10 h-10" />
              <div className="space-y-1.5">
                <ShimmerBox className="h-3.5 w-32 rounded" />
                <ShimmerBox className="h-2.5 w-20 rounded" />
              </div>
            </div>
            <ShimmerBox className="h-8 w-24 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Sparkles className="w-8 h-8 text-muted-theme mx-auto" />
        <p className="text-sm font-bold text-main">
          Chưa có gợi ý bạn học mới
        </p>
        <p className="text-xs text-sub">
          Dùng thanh tìm kiếm ở trên để tìm trực tiếp theo tên học viên.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[var(--xp-border)]">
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
                className="shrink-0 ring-1 ring-[var(--xp-border)]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-main truncate">
                  {cleanName}
                </p>
                <p className="text-xs font-medium text-sub truncate">
                  Cấp {sug.level || 1} · {sug.title || "Thành viên XP"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAddFriend(sug.id, cleanName)}
              className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3.5 sm:px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main hover:text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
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
