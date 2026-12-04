"use client";

import React from "react";
import { Search, UserPlus, X } from "lucide-react";

interface FriendSearchBarProps {
  friendName: string;
  setFriendName: (val: string) => void;
  onSearchAndAdd: () => void;
  isAuthenticatedUser: boolean;
}

export const FriendSearchBar: React.FC<FriendSearchBarProps> = ({
  friendName,
  setFriendName,
  onSearchAndAdd,
  isAuthenticatedUser,
}) => {
  const canSearch = isAuthenticatedUser && friendName.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSearch) onSearchAndAdd();
      }}
      className="space-y-1.5"
    >
      <label
        htmlFor="friend-search-input"
        className="block text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
      >
        Tìm và kết bạn qua tên hoặc email
      </label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="friend-search-input"
            type="text"
            value={friendName}
            disabled={!isAuthenticatedUser}
            onChange={(e) => setFriendName(e.target.value)}
            placeholder={
              isAuthenticatedUser
                ? "Nhập tên học viên hoặc username để gửi lời mời..."
                : "Đăng nhập để tìm kiếm bạn đồng hành..."
            }
            className="w-full h-9 pl-9 pr-9 sm:pr-8 rounded-xl border border-theme bg-surface-input text-base sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand disabled:opacity-60 transition-colors"
          />
          {friendName.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setFriendName("")}
              aria-label="Xóa từ khóa tìm bạn"
              className="w-9 h-9 sm:w-6 sm:h-6 rounded-full hover:bg-surface-hover text-muted-theme hover:text-main flex items-center justify-center absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSearch}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
            canSearch
              ? "bg-brand hover:bg-brand-hover text-white"
              : "bg-canvas-subtle border border-theme text-muted-theme"
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Tìm &amp; Kết bạn</span>
        </button>
      </div>
    </form>
  );
};
