"use client";

import React from "react";
import { Check, X, Inbox } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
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
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {[0, 1].map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-16 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Inbox className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          Không có lời mời kết bạn nào đang chờ
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Các lời mời kết bạn mới từ học viên khác sẽ hiển thị tại đây.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {requests.map((req) => {
        const sender = req.sender;
        const senderName = formatCleanName(sender?.fullName || sender?.username || "Học viên XP");
        return (
          <li key={req.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                avatar={sender?.avatar}
                avatarUrl={sender?.avatarUrl}
                imageUrl={sender?.imageUrl}
                emoji={sender?.avatarEmoji}
                name={senderName}
                size="w-10 h-10"
                className="shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {senderName}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Muốn đồng hành học tập cùng bạn
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onProcessRequest(req.id, "ACCEPT")}
                className="h-8 px-3 rounded-lg bg-emerald-50/80 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 border border-emerald-200/90 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Chấp nhận</span>
              </button>
              <button
                type="button"
                onClick={() => onProcessRequest(req.id, "DECLINE")}
                aria-label={`Từ chối lời mời từ ${senderName}`}
                className="h-8 px-2.5 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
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
