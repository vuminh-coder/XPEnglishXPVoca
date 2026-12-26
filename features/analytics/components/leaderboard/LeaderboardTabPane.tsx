"use client";
import React from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { LeaderboardUser } from "../../types";
import { PodiumTop3Card } from "./PodiumTop3Card";
import { LeaderboardListView } from "./LeaderboardListView";
import { AnalyticsLeaderboardSkeleton } from "../skeletons/AnalyticsLeaderboardSkeleton";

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
        <AnalyticsLeaderboardSkeleton withFrameChrome={false} />
      ) : (
        <div className="animate-section-reveal grid grid-cols-1 lg:grid-cols-12 items-stretch">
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
