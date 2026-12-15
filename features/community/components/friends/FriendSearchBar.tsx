"use client";

import React from "react";
import { Search, UserPlus, X } from "lucide-react";
import { FriendSearchResult } from "../../types";

interface FriendSearchBarProps {
  friendName: string;
  setFriendName: (val: string) => void;
  onSearch: () => void;
  onClear?: () => void;
  onSelectAddFriend?: (receiverId: string, name: string) => void;
  searchResults?: FriendSearchResult[];
  searching?: boolean;
  hasSearched?: boolean;
  isAuthenticatedUser: boolean;
}

export const FriendSearchBar: React.FC<FriendSearchBarProps> = ({
  friendName,
  setFriendName,
  onSearch,
  onClear,
  onSelectAddFriend,
  searchResults = [],
  searching = false,
  hasSearched = false,
  isAuthenticatedUser,
}) => {
  const canSearch = isAuthenticatedUser && friendName.trim().length > 0 && !searching;

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSearch) onSearch();
        }}
        className="space-y-1.5"
      >
        <label
          htmlFor="friend-search-input"
          className="block text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme"
        >
          Tìm kiếm bạn học để kết bạn
        </label>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="friend-search-input"
              type="text"
              value={friendName}
              disabled={!isAuthenticatedUser}
              onChange={(e) => {
                setFriendName(e.target.value);
                if (!e.target.value.trim()) onClear?.();
              }}
              placeholder={
                isAuthenticatedUser
                  ? "Nhập tên học viên để tìm kiếm..."
                  : "Đăng nhập để tìm kiếm bạn đồng hành..."
              }
              className="w-full h-11 sm:h-9 pl-9 pr-11 sm:pr-8 rounded-xl border border-theme bg-surface-input text-base sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand disabled:opacity-60 transition-colors"
            />
            {friendName.trim().length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFriendName("");
                  onClear?.();
                }}
                aria-label="Xóa từ khóa tìm bạn"
                className="w-11 h-11 sm:w-6 sm:h-6 rounded-full hover:bg-surface-hover text-muted-theme hover:text-main flex items-center justify-center absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSearch}
            className={`min-h-[2.75rem] sm:min-h-0 sm:h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
              canSearch
                ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
                : "bg-canvas-subtle border border-theme text-muted-theme"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>{searching ? "Đang tìm..." : "Tìm bạn"}</span>
          </button>
        </div>
      </form>

      {hasSearched && isAuthenticatedUser && (
        <div
          aria-live="polite"
          className="rounded-xl border border-theme bg-canvas-subtle/60 divide-y divide-[var(--xp-border)]"
        >
          {searchResults.length === 0 ? (
            <p className="px-3.5 py-3 text-xs text-sub">
              {searching
                ? "Đang tìm kiếm học viên..."
                : "Không tìm thấy học viên phù hợp với từ khóa này."}
            </p>
          ) : (
            searchResults.map((profile) => (
              <div
                key={profile.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center text-sm shrink-0">
                    {profile.avatarEmoji || "🦉"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-main truncate">{profile.fullName}</p>
                    <p className="text-xs text-sub truncate">
                      Cấp {profile.level || 1}
                      {profile.title ? ` · ${profile.title}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectAddFriend?.(profile.id, profile.fullName)}
                  className="min-h-[2.75rem] sm:min-h-0 sm:h-8 px-3 rounded-lg bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Kết bạn</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
