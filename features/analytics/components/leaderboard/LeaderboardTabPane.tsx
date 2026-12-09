"use client";
import React from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { LeaderboardUser } from "../../types";
import { PodiumTop3Card } from "./PodiumTop3Card";
import { LeaderboardListView } from "./LeaderboardListView";

interface LeaderboardTabPaneProps {
  isLoadingLeaderboard: boolean;
  leaderboardData: any[];
  processedLeaderboard: LeaderboardUser[];
  pinnedCurrentUser?: LeaderboardUser | null;
  errorMessage?: string | null;
  onRetry?: () => void;
  visibleLeaderboardCount: number;
  setVisibleLeaderboardCount: React.Dispatch<React.SetStateAction<number>>;
}

export const LeaderboardTabPane: React.FC<LeaderboardTabPaneProps> = ({
  isLoadingLeaderboard,
  leaderboardData,
  processedLeaderboard,
  pinnedCurrentUser = null,
  errorMessage = null,
  onRetry,
  visibleLeaderboardCount,
  setVisibleLeaderboardCount,
}) => {
  return (
    <motion.div
      id="analytics-tabpanel-leaderboard"
      role="tabpanel"
      aria-labelledby="analytics-tab-leaderboard"
      key="leaderboard-container"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
      className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme divide-y divide-[var(--xp-border)]"
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-4 bg-canvas-subtle/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-main font-display flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[var(--color-warning-text)] shrink-0" />
            Bảng xếp hạng thành tích XP
          </h2>
          <p className="text-xs text-sub mt-0.5">
            Xếp hạng dựa trên tổng điểm kinh nghiệm kiếm được qua các hoạt động học tập
          </p>
        </div>
        <span className="text-xs font-medium text-sub shrink-0 self-start sm:self-auto">
          Cập nhật theo tuần
        </span>
      </div>

      {errorMessage && !isLoadingLeaderboard && leaderboardData.length === 0 ? (
        <div
          role="alert"
          className="px-4 sm:px-6 py-8 bg-canvas flex flex-col items-center justify-center text-center gap-3"
        >
          <p className="text-sm font-semibold text-[var(--color-crimson-text)]">
            {errorMessage}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="h-9 px-4 rounded-xl border border-theme bg-surface hover:bg-surface-hover text-xs font-bold text-main cursor-pointer transition-colors"
            >
              Thử lại
            </button>
          )}
        </div>
      ) : isLoadingLeaderboard && leaderboardData.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Podium Skeleton */}
          <div className="lg:col-span-5 flex flex-col justify-center gap-5 px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[var(--color-warning-tint)]/65 via-[var(--color-warning-tint)]/25 to-canvas-subtle">
            <ShimmerBox className="h-4 w-36 mx-auto rounded" />
            <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 pt-2">
              {/* Top 2 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-2 sm:p-3 rounded-xl bg-surface/90 border border-theme gap-2">
                <ShimmerBox className="h-4 w-8 sm:w-10 rounded-full" />
                <ShimmerCircle size="w-9 h-9 sm:w-12 sm:h-12" />
                <ShimmerBox className="h-3.5 w-14 sm:w-16 max-w-full rounded" />
                <ShimmerBox className="h-6 w-full rounded-lg" />
              </div>
              {/* Top 1 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-2.5 sm:p-3.5 rounded-xl bg-surface border-2 border-[var(--color-warning)]/65 gap-2 relative -top-2">
                <ShimmerBox className="h-4 w-10 sm:w-14 rounded-full" />
                <ShimmerCircle size="w-11 h-11 sm:w-14 sm:h-14" />
                <ShimmerBox className="h-3.5 w-16 sm:w-20 max-w-full rounded" />
                <ShimmerBox className="h-7 w-full rounded-lg" />
              </div>
              {/* Top 3 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-2 sm:p-3 rounded-xl bg-surface/90 border border-[var(--color-warning)]/35 gap-2">
                <ShimmerBox className="h-4 w-8 sm:w-10 rounded-full" />
                <ShimmerCircle size="w-9 h-9 sm:w-12 sm:h-12" />
                <ShimmerBox className="h-3.5 w-14 sm:w-16 max-w-full rounded" />
                <ShimmerBox className="h-6 w-full rounded-lg" />
              </div>
            </div>
          </div>

          {/* Right Column: Hairline List Skeleton */}
          <div className="lg:col-span-7 lg:border-l border-t lg:border-t-0 border-theme flex flex-col min-w-0 px-4 sm:px-6 py-5 sm:py-6 bg-canvas">
            <ShimmerBox className="h-3.5 w-32 rounded mb-3" />
            <div className="divide-y divide-[var(--xp-border)]">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 px-1"
                >
                  <div className="flex items-center gap-3">
                    <ShimmerBox className="h-4 w-6 rounded" />
                    <ShimmerCircle size="w-8 h-8" />
                    <div className="space-y-1">
                      <ShimmerBox className="h-3.5 w-28 rounded" />
                      <ShimmerBox className="h-2.5 w-20 rounded" />
                    </div>
                  </div>
                  <ShimmerBox className="h-4 w-16 rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <PodiumTop3Card
            top1={processedLeaderboard[0]}
            top2={processedLeaderboard[1]}
            top3={processedLeaderboard[2]}
          />

          <LeaderboardListView
            processedLeaderboard={processedLeaderboard}
            visibleLeaderboardCount={visibleLeaderboardCount}
            totalCount={leaderboardData.length}
            pinnedCurrentUser={pinnedCurrentUser}
            onLoadMore={() =>
              setVisibleLeaderboardCount((prev) => Math.min(leaderboardData.length, prev + 8))
            }
          />
        </div>
      )}
    </motion.div>
  );
};
