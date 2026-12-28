"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ArrowUpRight, PenSquare } from "lucide-react";
import {
  CommunityFeedView,
  CommunityLeaderboardView,
  CommunityFriendsView,
  CommunityGroupsView,
} from "@/features/community";
import { useFeedData } from "../hooks/useFeedData";
import { CommunityWorkspaceHeader } from "./shared/CommunityWorkspaceHeader";
import { CommunityHeaderSkeleton } from "./CommunitySkeletonParts";
import {
  LeaderboardHeaderSkeleton,
  LeaderboardFilterSkeleton,
  LeaderboardPodiumSkeleton,
  LeaderboardRanksSkeleton,
  LeaderboardAsideSkeleton,
} from "./skeletons";
import { CommunityTab } from "../types";

interface CommunityHubProps {
  initialTab?: CommunityTab;
}

const TAB_PATH_MAP: Record<CommunityTab, string> = {
  FEED: "/community",
  LEADERBOARD: "/community/leaderboard",
  FRIENDS: "/community/friends",
  GROUPS: "/community/groups",
};

function CommunityHubContent({ initialTab }: CommunityHubProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, awardXp } = useAuthStore();

  const resolvedInitialTab = (): CommunityTab => {
    if (initialTab) return initialTab;
    const tabParam = searchParams.get("tab")?.toUpperCase();
    if (tabParam === "LEADERBOARD" || tabParam === "RANK" || tabParam === "XEP-HANG") return "LEADERBOARD";
    if (tabParam === "FRIENDS" || tabParam === "BAN-BE") return "FRIENDS";
    if (tabParam === "GROUPS" || tabParam === "NHOM-HOC") return "GROUPS";
    return "FEED";
  };

  const [activeTab, setActiveTab] = useState<CommunityTab>(resolvedInitialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);

  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }

  const currentUserAvatar = (user as any)?.avatar || (user as any)?.avatarUrl || user?.imageUrl;
  const currentUserName = formatCleanName(user?.fullName || user?.username || user?.email);

  const {
    posts,
    loading: feedLoading,
    loadError: feedLoadError,
    postText,
    setPostText,
    commentText,
    setCommentText,
    activeCommentId,
    setActiveCommentId,
    getVisibleCount,
    handleShowMoreComments,
    handleCreatePost,
    handleLikePost,
    handleAddComment,
    refetch: refetchFeed,
  } = useFeedData(
    user,
    currentUserName,
    currentUserAvatar,
    awardXp,
    activeTab === "FEED"
  );

  // Navigate between Community sub-routes via Next Router to preserve history, <title>, and Sidebar state (CM-06)
  const handleTabChange = (tab: CommunityTab) => {
    setActiveTab(tab);
    const nextUrl = TAB_PATH_MAP[tab] || "/community";
    router.push(nextUrl, { scroll: false });
  };

  const handleFocusPostComposer = () => {
    const focusBox = () => {
      const textarea = document.getElementById("post-textarea") || document.querySelector("textarea");
      if (textarea) {
        textarea.focus();
        textarea.scrollIntoView({ behavior: "smooth", block: "center" });
        return true;
      }
      return false;
    };

    if (activeTab !== "FEED") {
      handleTabChange("FEED");
      let attempts = 0;
      const timer = setInterval(() => {
        attempts++;
        if (focusBox() || attempts >= 15) {
          clearInterval(timer);
        }
      }, 50);
    } else {
      focusBox();
    }
  };

  const handleFocusFriendSearch = () => {
    const input = document.getElementById("friend-search-input") as HTMLInputElement | null;
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleFocusGroupCreate = () => {
    window.dispatchEvent(new CustomEvent("xp-community-open-group-create"));
  };

  return (
    <PageEntranceWrapper
      className="min-h-screen bg-canvas pb-24 md:pb-12 px-0 relative select-none font-sans"
      suppressHydrationWarning
    >
      {/* Mobile Top Header (lg:hidden matching Analytics & Dashboard) */}
      <AppTopHeader
        className="lg:hidden"
        customMobileSearchReplacement={
          activeTab === "LEADERBOARD" ? (
            <Link
              href="/vocabulary"
              className="sm:hidden h-9 px-3 rounded-full bg-surface-input hover:bg-surface border border-theme text-main text-xs font-semibold inline-flex items-center gap-1 transition-colors active:scale-95 shrink-0 whitespace-nowrap"
              title="Vào luyện tập"
            >
              <span>Luyện tập</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleFocusPostComposer}
              className="sm:hidden w-9 h-9 rounded-full bg-transparent text-main flex items-center justify-center transition-colors cursor-pointer active:scale-90 shrink-0"
              title="Viết bài mới"
              aria-label="Viết bài mới"
            >
              <PenSquare className="w-5 h-5 stroke-[2]" />
            </button>
          )
        }
      />

      {/* Editorial Workspace Canvas */}
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <CommunityWorkspaceHeader
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          isAuthenticatedUser={Boolean(user?.id && user.id !== "local_user")}
          onFocusPostComposer={handleFocusPostComposer}
          onFocusFriendSearch={handleFocusFriendSearch}
          onFocusGroupCreate={handleFocusGroupCreate}
        />

        <AnimatePresence mode="wait">
          {activeTab === "FEED" && (
            <motion.div
              key="feed-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
            >
              <CommunityFeedView
                posts={posts}
                loading={feedLoading}
                loadError={feedLoadError}
                onRetryFeed={() => void refetchFeed({ forceRefresh: true })}
                user={user}
                currentUserName={currentUserName}
                currentUserAvatar={currentUserAvatar}
                postText={postText}
                setPostText={setPostText}
                commentText={commentText}
                setCommentText={setCommentText}
                activeCommentId={activeCommentId}
                setActiveCommentId={setActiveCommentId}
                getVisibleCount={getVisibleCount}
                handleShowMoreComments={handleShowMoreComments}
                handleCreatePost={handleCreatePost}
                handleLikePost={handleLikePost}
                handleAddComment={handleAddComment}
              />
            </motion.div>
          )}

          {activeTab === "LEADERBOARD" && (
            <motion.div
              key="leaderboard-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
            >
              <CommunityLeaderboardView user={user} awardXp={awardXp} />
            </motion.div>
          )}

          {activeTab === "FRIENDS" && (
            <motion.div
              key="friends-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
            >
              <CommunityFriendsView user={user} awardXp={awardXp} />
            </motion.div>
          )}

          {activeTab === "GROUPS" && (
            <motion.div
              key="groups-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
            >
              <CommunityGroupsView user={user} awardXp={awardXp} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageEntranceWrapper>
  );
}

export function CommunityHub(props: CommunityHubProps) {
  return (
    <Suspense
      fallback={
        props.initialTab === "LEADERBOARD" ? (
          <div className="min-h-screen bg-canvas pb-20 sm:pb-12 px-0 font-sans select-none">
            <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
              <LeaderboardHeaderSkeleton />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
                <div className="lg:col-span-8 lg:pr-8 space-y-6 min-w-0">
                  <LeaderboardFilterSkeleton />
                  <LeaderboardPodiumSkeleton />
                  <LeaderboardRanksSkeleton />
                </div>
                <LeaderboardAsideSkeleton />
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-screen bg-canvas w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
            <CommunityHeaderSkeleton />
          </div>
        )
      }
    >
      <CommunityHubContent {...props} />
    </Suspense>
  );
}
