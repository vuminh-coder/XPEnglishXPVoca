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
  visibleLeaderboardCount: number;
  setVisibleLeaderboardCount: React.Dispatch<React.SetStateAction<number>>;
}

export const LeaderboardTabPane: React.FC<LeaderboardTabPaneProps> = ({
  isLoadingLeaderboard,
  leaderboardData,
  processedLeaderboard,
  visibleLeaderboardCount,
  setVisibleLeaderboardCount,
}) => {
  return (
    <motion.div
      key="leaderboard-container"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
      className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/80 dark:divide-slate-800/80"
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-4 bg-[#f3f6fc]/80 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            Bảng Xếp Hạng Thành Tích XP
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Xếp hạng dựa trên tổng điểm kinh nghiệm kiếm được qua các hoạt động học tập
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-blue-200/70 dark:border-blue-800/50 text-[#0059bb] dark:text-sky-300 font-bold text-xs shrink-0 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Cập nhật thời gian thực</span>
        </div>
      </div>

      {isLoadingLeaderboard && leaderboardData.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Podium Skeleton (Warm Amber Wash) */}
          <div className="lg:col-span-5 flex flex-col justify-center gap-5 px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[#fff5e6] via-[#fffaf0] to-[#fff3df] dark:from-amber-950/25 dark:via-orange-950/15 dark:to-slate-950/65">
            <ShimmerBox className="h-4 w-36 mx-auto rounded" />
            <div className="flex items-end justify-center gap-2.5 pt-2">
              {/* Top 2 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-2.5 rounded-xl bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 gap-2">
                <ShimmerBox className="h-4 w-10 rounded-full" />
                <ShimmerCircle size="w-10 h-10 sm:w-12 sm:h-12" />
                <ShimmerBox className="h-3.5 w-16 rounded" />
                <ShimmerBox className="h-6 w-full rounded-lg" />
              </div>
              {/* Top 1 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-3 rounded-xl bg-gradient-to-b from-amber-50 to-white dark:from-amber-950/40 dark:to-slate-800 border-2 border-amber-300/80 dark:border-amber-700/60 gap-2 relative -top-2">
                <ShimmerBox className="h-4 w-14 rounded-full bg-amber-200 dark:bg-amber-800" />
                <ShimmerCircle size="w-12 h-12 sm:w-14 sm:h-14" className="ring-2 ring-amber-300" />
                <ShimmerBox className="h-3.5 w-20 rounded bg-amber-200 dark:bg-amber-800" />
                <ShimmerBox className="h-7 w-full rounded-lg bg-amber-400/50" />
              </div>
              {/* Top 3 Skeleton */}
              <div className="flex-1 basis-0 min-w-0 max-w-[33.333%] flex flex-col items-center text-center p-2.5 rounded-xl bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 gap-2">
                <ShimmerBox className="h-4 w-10 rounded-full" />
                <ShimmerCircle size="w-10 h-10 sm:w-12 sm:h-12" />
                <ShimmerBox className="h-3.5 w-16 rounded" />
                <ShimmerBox className="h-6 w-full rounded-lg" />
              </div>
            </div>
          </div>

          {/* Right Column: Hairline List Skeleton */}
          <div className="lg:col-span-7 lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 flex flex-col min-w-0 px-4 sm:px-6 py-5 sm:py-6 bg-[#fffefb] dark:bg-slate-950/75">
            <ShimmerBox className="h-3.5 w-32 rounded mb-3" />
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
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
            onLoadMore={() =>
              setVisibleLeaderboardCount((prev) => Math.min(leaderboardData.length, prev + 8))
            }
          />
        </div>
      )}
    </motion.div>
  );
};
