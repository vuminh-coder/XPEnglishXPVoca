"use client";

import React, { useState } from "react";
import { Users, UserMinus } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
import { FriendUser } from "../../types";

interface ActiveFriendsListProps {
  friends: FriendUser[];
  loading: boolean;
  onRemoveFriend: (friendId: string) => void;
}

const SKELETON_ROWS = [0, 1, 2];

export const ActiveFriendsList: React.FC<ActiveFriendsListProps> = ({
  friends,
  loading,
  onRemoveFriend,
}) => {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="divide-y divide-[var(--xp-border)]">
        {SKELETON_ROWS.map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShimmerCircle className="w-10 h-10" />
              <div className="space-y-1.5">
                <ShimmerBox className="h-3.5 w-32 rounded" />
                <ShimmerBox className="h-2.5 w-24 rounded" />
              </div>
            </div>
            <ShimmerBox className="h-8 w-20 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Users className="w-8 h-8 text-muted-theme mx-auto" />
        <p className="text-sm font-bold text-main">
          Bạn chưa kết nối với học viên nào
        </p>
        <p className="text-xs text-sub">
          Hãy tìm kiếm theo tên hoặc xem danh sách gợi ý để bắt đầu kết bạn +10 XP!
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[var(--xp-border)]">
      {friends.map((friend) => {
        const cleanName = formatCleanName(friend.fullName || friend.username || "Học viên XP");
        const isConfirming = confirmingId === friend.id;

        return (
          <li key={friend.id} className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                avatar={friend.avatar}
                avatarUrl={friend.avatarUrl}
                imageUrl={friend.imageUrl}
                emoji={friend.avatarEmoji}
                name={cleanName}
                size="w-10 h-10"
                className="shrink-0 ring-1 ring-[var(--xp-border)]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-main truncate">
                  {cleanName}
                </p>
                <p className="text-xs font-medium text-sub truncate">
                  Cấp {friend.level || 1} · {Number(friend.xp || 0).toLocaleString("vi-VN")} XP
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isConfirming ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingId(null);
                      onRemoveFriend(friend.id);
                    }}
                    className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3.5 sm:px-3 rounded-lg bg-crimson-accent hover:opacity-90 text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3 sm:px-2.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Hủy
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingId(friend.id)}
                  aria-label={`Hủy kết bạn với ${cleanName}`}
                  className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3.5 sm:px-3 rounded-lg bg-canvas-subtle hover:bg-crimson-tint border border-theme hover:border-crimson-accent/40 text-sub hover:text-crimson-text text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UserMinus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Hủy kết bạn</span>
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
