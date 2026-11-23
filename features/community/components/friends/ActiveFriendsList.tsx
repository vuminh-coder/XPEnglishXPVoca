"use client";

import React, { useState } from "react";
import { Users, UserMinus } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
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
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {SKELETON_ROWS.map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-2.5 w-24 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
            </div>
            <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          Bạn chưa kết nối với học viên nào
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Hãy tìm kiếm theo tên hoặc xem danh sách gợi ý để bắt đầu kết bạn +10 XP!
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {friends.map((friend) => {
        const cleanName = formatCleanName(friend.fullName || friend.username || "Học viên XP");
        const isConfirming = confirmingId === friend.id;

        return (
          <li key={friend.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                avatar={friend.avatar}
                avatarUrl={friend.avatarUrl}
                imageUrl={friend.imageUrl}
                emoji={friend.avatarEmoji}
                name={cleanName}
                size="w-10 h-10"
                className="shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {cleanName}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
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
                    className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    className="h-8 px-2.5 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Hủy
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingId(friend.id)}
                  aria-label={`Hủy kết bạn với ${cleanName}`}
                  className="h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/40 border border-slate-200/90 hover:border-rose-200 dark:border-slate-700/80 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
