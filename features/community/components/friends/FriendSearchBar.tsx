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
        className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
      >
        Tìm và kết bạn qua tên hoặc email
      </label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 disabled:opacity-60 transition-colors"
          />
          {friendName.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setFriendName("")}
              aria-label="Xóa từ khóa tìm bạn"
              className="w-6 h-6 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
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
              ? "bg-[#0059bb] hover:bg-[#004696] text-white"
              : "bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-400 dark:text-slate-500"
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Tìm &amp; Kết bạn</span>
        </button>
      </div>
    </form>
  );
};
