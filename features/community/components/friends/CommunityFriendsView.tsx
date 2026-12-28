"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, LogIn, RotateCcw, UserPlus } from "lucide-react";
import { useFriendsData } from "../../hooks/useFriendsData";
import { FriendSearchBar } from "./FriendSearchBar";
import { FriendsSubTabNav } from "./FriendsSubTabNav";
import { ActiveFriendsList } from "./ActiveFriendsList";
import { PendingRequestsList } from "./PendingRequestsList";
import { FriendSuggestionsList } from "./FriendSuggestionsList";
import { StudyBuddyCardWidget } from "./StudyBuddyCardWidget";
import { CommunityFriendsListSkeleton } from "../skeletons";

interface CommunityFriendsViewProps {
  user: any;
  awardXp?: (amt: number) => void;
}

export const CommunityFriendsView: React.FC<CommunityFriendsViewProps> = ({ user, awardXp }) => {
  const {
    isAuthenticatedUser,
    isAuthPending,
    friendName,
    setFriendName,
    friends,
    suggestions,
    pendingRequests,
    searchResults,
    searching,
    hasSearched,
    clearSearchResults,
    loading,
    loadError,
    activeSubTab,
    setActiveSubTab,
    handleAddFriend,
    handleSearchFriends,
    handleProcessRequest,
    handleRemoveFriend,
    refetch,
  } = useFriendsData(user, awardXp);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
      {/* Left 8/12: Editorial Unboxed Friends Directory */}
      <div className="lg:col-span-8 lg:pr-8 space-y-5 min-w-0">
        <FriendSearchBar
          friendName={friendName}
          setFriendName={setFriendName}
          onSearch={handleSearchFriends}
          onClear={clearSearchResults}
          onSelectAddFriend={handleAddFriend}
          searchResults={searchResults}
          searching={searching}
          hasSearched={hasSearched}
          isAuthenticatedUser={isAuthenticatedUser}
        />

        {isAuthPending ? (
          <>
            <FriendsSubTabNav
              activeSubTab={activeSubTab}
              setActiveSubTab={setActiveSubTab}
              friendsCount={friends.length}
              requestsCount={pendingRequests.length}
              suggestionsCount={suggestions.length}
            />
            <CommunityFriendsListSkeleton variant={activeSubTab} />
          </>
        ) : !isAuthenticatedUser ? (
          <section
            aria-label="Yêu cầu đăng nhập để kết bạn"
            className="border-t border-theme py-10 text-center space-y-3"
          >
            <div className="w-11 h-11 rounded-full bg-brand-tint text-brand-text flex items-center justify-center mx-auto">
              <UserPlus className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-main font-display">
              Đăng nhập để kết nối bạn đồng hành
            </h2>
            <p className="text-xs text-sub max-w-md mx-auto leading-relaxed">
              Tài khoản Khách chưa thể đồng bộ danh sách bạn bè hoặc gửi lời mời kết bạn. Hãy đăng nhập để kết nối và giữ streak đôi!
            </p>
            <div className="pt-1">
              <Link
                href="/login"
                className="h-8 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập ngay</span>
              </Link>
            </div>
          </section>
        ) : (
          <>
            <FriendsSubTabNav
              activeSubTab={activeSubTab}
              setActiveSubTab={setActiveSubTab}
              friendsCount={friends.length}
              requestsCount={pendingRequests.length}
              suggestionsCount={suggestions.length}
            />

            {loadError &&
            friends.length === 0 &&
            pendingRequests.length === 0 &&
            suggestions.length === 0 &&
            !loading ? (
              <div
                role="alert"
                data-testid="community-friends-error"
                className="p-4 rounded-xl bg-amber-tint border border-amber-accent/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 text-xs font-medium text-amber-text">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{loadError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="h-8 px-3 rounded-lg bg-surface hover:bg-surface-hover border border-theme text-main text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : (
              <>
                {activeSubTab === "friends" && (
                  <ActiveFriendsList
                    friends={friends}
                    loading={loading}
                    onRemoveFriend={handleRemoveFriend}
                  />
                )}

                {activeSubTab === "requests" && (
                  <PendingRequestsList
                    requests={pendingRequests}
                    loading={loading}
                    onProcessRequest={handleProcessRequest}
                  />
                )}

                {activeSubTab === "suggestions" && (
                  <FriendSuggestionsList
                    suggestions={suggestions}
                    loading={loading}
                    onAddFriend={handleAddFriend}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Right 4/12: Hairline-Split Buddy Guide Sidebar */}
      <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7">
        <StudyBuddyCardWidget />
      </div>
    </div>
  );
};
