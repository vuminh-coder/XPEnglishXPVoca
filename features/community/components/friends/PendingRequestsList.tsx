"use client";

import React from "react";
import { Check, X, Inbox } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
import { FriendRequest } from "../../types";

interface PendingRequestsListProps {
  requests: FriendRequest[];
  loading: boolean;
  onProcessRequest: (requestId: string, action: "ACCEPT" | "DECLINE") => void;
}

export const PendingRequestsList: React.FC<PendingRequestsListProps> = ({
  requests,
  loading,
  onProcessRequest,
}) => {
  if (loading) {
    return (
      <div className="divide-y divide-[var(--xp-border)]">
        {[0, 1].map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShimmerCircle className="w-10 h-10" />
              <ShimmerBox className="h-3.5 w-32 rounded" />
            </div>
            <div className="flex gap-2">
              <ShimmerBox className="h-8 w-20 rounded-xl" />
              <ShimmerBox className="h-8 w-16 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Inbox className="w-8 h-8 text-muted-theme mx-auto" />
        <p className="text-sm font-bold text-main">
          Không có lời mời kết bạn nào đang chờ
        </p>
        <p className="text-xs text-sub">
          Các lời mời kết bạn mới từ học viên khác sẽ hiển thị tại đây.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[var(--xp-border)]">
      {requests.map((req) => {
        const sender = req.sender;
        const senderName = formatCleanName(sender?.fullName || sender?.username || "Học viên XP");
        return (
          <li key={req.id} className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                avatar={sender?.avatar}
                avatarUrl={sender?.avatarUrl}
                imageUrl={sender?.imageUrl}
                emoji={sender?.avatarEmoji}
                name={senderName}
                size="w-10 h-10"
                className="shrink-0 ring-1 ring-[var(--xp-border)]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-main truncate">
                  {senderName}
                </p>
                <p className="text-xs font-medium text-sub">
                  Muốn đồng hành học tập cùng bạn
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onProcessRequest(req.id, "ACCEPT")}
                className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3.5 sm:px-3 rounded-lg bg-emerald-tint hover:bg-emerald-accent/15 border border-emerald-accent/35 text-emerald-text text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Chấp nhận</span>
              </button>
              <button
                type="button"
                onClick={() => onProcessRequest(req.id, "DECLINE")}
                aria-label={`Từ chối lời mời từ ${senderName}`}
                className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3 sm:px-2.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Từ chối</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
