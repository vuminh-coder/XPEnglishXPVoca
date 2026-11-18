"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Target,
  PenLine,
  RotateCcw,
  BookOpen,
  Mic,
  Swords,
  Sparkles,
  Check,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface ChallengeItem {
  id: string;
  title: string;
  progress: number;
  target: number;
  xpReward: number;
  coinReward: number;
  isCompleted?: boolean;
  isClaimed?: boolean;
}

interface DashboardDailyQuestsCardProps {
  displayChallenges: ChallengeItem[];
  isLoadingChallenges: boolean;
  claimingChallengeId: string | null;
  handleClaimChallenge: (id: string, xp: number, coins: number) => Promise<void>;
}

interface QuestMeta {
  href: string;
  actionLabel: string;
  barGradient: string;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
}

const QUEST_CONFIG: Record<string, QuestMeta> = {
  learn_words: {
    href: "/vocabulary",
    actionLabel: "Học từ mới",
    barGradient: "bg-emerald-500",
    iconBg: "bg-emerald-500 dark:bg-emerald-600/90 shadow-xs",
    iconColor: "text-white",
    icon: <BookOpen className="w-4 h-4 stroke-[2.2]" />,
  },
  review_cards: {
    href: "/review",
    actionLabel: "Ôn tập ngay",
    barGradient: "bg-[#0059bb]",
    iconBg: "bg-[#0059bb] dark:bg-blue-600/90 shadow-xs",
    iconColor: "text-white",
    icon: <RotateCcw className="w-4 h-4 stroke-[2.2]" />,
  },
  win_pvp: {
    href: "/study/pvp",
    actionLabel: "Vào đấu trường",
    barGradient: "bg-rose-500",
    iconBg: "bg-rose-500 dark:bg-rose-600/90 shadow-xs",
    iconColor: "text-white",
    icon: <Swords className="w-4 h-4 stroke-[2.2]" />,
  },
  write_essay: {
    href: "/study/dictation",
    actionLabel: "Luyện chính tả",
    barGradient: "bg-amber-500",
    iconBg: "bg-amber-500 dark:bg-amber-600/90 shadow-xs",
    iconColor: "text-white",
    icon: <PenLine className="w-4 h-4 stroke-[2.2]" />,
  },
  speak_practice: {
    href: "/study/shadowing",
    actionLabel: "Luyện phát âm",
    barGradient: "bg-purple-600",
    iconBg: "bg-purple-600 dark:bg-purple-600/85 shadow-xs",
    iconColor: "text-white",
    icon: <Mic className="w-4 h-4 stroke-[2.2]" />,
  },
};

const DEFAULT_QUEST_META: QuestMeta = {
  href: "/study/practice",
  actionLabel: "Luyện tập ngay",
  barGradient: "bg-[#0059bb]",
  iconBg: "bg-[#0059bb] dark:bg-blue-600/90 shadow-xs",
  iconColor: "text-white",
  icon: <Sparkles className="w-4 h-4 stroke-[2.2]" />,
};

export const DashboardDailyQuestsCard = React.memo(function DashboardDailyQuestsCard({
  displayChallenges,
  isLoadingChallenges,
  claimingChallengeId,
  handleClaimChallenge,
}: DashboardDailyQuestsCardProps) {
  // 1. Quests ready to claim (reached goal, not claimed)
  const unclaimedCount = useMemo(() => {
    return displayChallenges.filter(
      (c) => (c.progress >= c.target || c.isCompleted) && !c.isClaimed
    ).length;
  }, [displayChallenges]);

  // 2. Completed quests in order (used to light up the 5 segments from left to right with each quest's semantic color)
  const completedQuests = useMemo(() => {
    return displayChallenges.filter(
      (c) => c.progress >= c.target || Boolean(c.isCompleted)
    );
  }, [displayChallenges]);

  const achievedCount = completedQuests.length;
  const totalCount = displayChallenges.length;
  const segmentCount = Math.max(totalCount, 5);

  // Smart Priority Sorting:
  // - Ready to claim first (subtle emerald highlight)
  // - In-progress quests second (with mini progress bar and "Làm ngay ↗")
  // - Completed/claimed quests last (muted)
  const sortedChallenges = useMemo(() => {
    return [...displayChallenges].sort((a, b) => {
      const aDone = Boolean(a.isClaimed);
      const bDone = Boolean(b.isClaimed);
      const aReady = (a.progress >= a.target || a.isCompleted) && !aDone;
      const bReady = (b.progress >= b.target || b.isCompleted) && !bDone;

      if (aReady && !bReady) return -1;
      if (!aReady && bReady) return 1;
      if (aDone && !bDone) return 1;
      if (!aDone && bDone) return -1;
      return 0;
    });
  }, [displayChallenges]);

  return (
    <div
      id="dashboard-daily-quests-card"
      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-black/40 flex flex-col justify-between gap-3.5 h-full"
    >
      {/* 1. Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <Target className="w-4.5 h-4.5 stroke-[2.2] text-[#0059bb] dark:text-sky-400 shrink-0" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
            Nhiệm Vụ Hôm Nay
          </h3>
        </div>

        {unclaimedCount > 0 && (
          <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{unclaimedCount} chờ nhận thưởng</span>
          </span>
        )}
      </div>

      {/* 2. Quest Rows (balanced distribution across full card height) */}
      <div className="flex-1 flex flex-col justify-center">
        {isLoadingChallenges ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1 flex flex-col justify-between">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ShimmerBox className="w-9 h-9 rounded-lg shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBox className="h-3.5 w-32 sm:w-44 rounded" />
                    <ShimmerBox className="h-1.5 w-24 rounded-full" />
                  </div>
                </div>
                <ShimmerBox className="h-4 w-16 rounded" />
              </div>
            ))}
          </div>
        ) : sortedChallenges.length === 0 ? (
          <div className="py-6 text-center text-slate-400 dark:text-slate-500 text-xs">
            <CheckCircle2 className="w-7 h-7 mx-auto mb-1.5 opacity-40 text-emerald-500" />
            <p className="font-semibold">Hôm nay không có nhiệm vụ mới</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1 flex flex-col justify-between">
            {sortedChallenges.map((ch) => {
              const hasReachedGoal =
                ch.progress >= ch.target || Boolean(ch.isCompleted);
              const isClaimed = Boolean(ch.isClaimed);
              const isTaskFullyCompleted = hasReachedGoal && isClaimed;
              const isReadyToClaim = hasReachedGoal && !isClaimed;
              const isClaiming = claimingChallengeId === ch.id;

              const meta = QUEST_CONFIG[ch.id] || DEFAULT_QUEST_META;
              const progressPercent = Math.min(
                100,
                Math.max(
                  0,
                  Math.round((ch.progress / (ch.target || 1)) * 100)
                )
              );

              const rowBody = (
                <>
                  {/* Left: Solid Semantic Icon & Title + Mini Progress Bar */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform ${
                        !isTaskFullyCompleted ? "group-hover:scale-105" : ""
                      } ${
                        isTaskFullyCompleted
                          ? "bg-slate-200/80 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                          : `${meta.iconBg} ${meta.iconColor}`
                      }`}
                    >
                      {meta.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h4
                        className={`text-xs sm:text-[13px] font-bold truncate leading-snug transition-colors ${
                          isTaskFullyCompleted
                            ? "text-slate-400 dark:text-slate-500 line-through decoration-slate-300 dark:decoration-slate-700"
                            : "text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-sky-400"
                        }`}
                      >
                        {ch.title}
                      </h4>

                      {/* Mini Progress Bar for in-progress tasks */}
                      {!hasReachedGoal && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <div
                            role="progressbar"
                            aria-valuenow={ch.progress}
                            aria-valuemin={0}
                            aria-valuemax={ch.target}
                            aria-label={`Tiến độ ${ch.title}`}
                            className="h-1.5 w-20 sm:w-24 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
                          >
                            <div
                              className={`h-full ${meta.barGradient} rounded-full transition-all duration-300`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 font-semibold tabular-nums">
                            {ch.progress}/{ch.target}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Action: Claim Primary CTA, Done Text, or Borderless Action Link */}
                  <div className="shrink-0 flex items-center pl-2">
                    {isTaskFullyCompleted ? (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                        <span>Đã nhận</span>
                      </span>
                    ) : isReadyToClaim ? (
                      <button
                        type="button"
                        disabled={isClaiming}
                        aria-label={`Nhận thưởng nhiệm vụ: ${ch.title}`}
                        onClick={() =>
                          handleClaimChallenge(
                            ch.id,
                            ch.xpReward,
                            ch.coinReward
                          )
                        }
                        className="px-3 py-1.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-lg shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        {isClaiming ? "Đang nhận..." : "Nhận thưởng"}
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-[#0059bb] dark:text-sky-400 flex items-center gap-0.5 whitespace-nowrap">
                        <span className="hidden sm:inline">Làm ngay</span>
                        <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    )}
                  </div>
                </>
              );

              if (!hasReachedGoal) {
                return (
                  <div key={ch.id} className="py-2 first:pt-0.5 last:pb-0.5">
                    <Link
                      href={meta.href}
                      className="group flex items-center justify-between gap-2.5 py-1.5 px-2 -mx-2 rounded-xl hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
                    >
                      {rowBody}
                    </Link>
                  </div>
                );
              }

              return (
                <div key={ch.id} className="py-2 first:pt-0.5 last:pb-0.5">
                  <div
                    className={`flex items-center justify-between gap-2.5 py-1.5 px-2 -mx-2 rounded-xl transition-colors ${
                      isReadyToClaim
                        ? "bg-emerald-50/50 dark:bg-emerald-950/20"
                        : "opacity-75"
                    }`}
                  >
                    {rowBody}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Progress Label + 5-Segment Semantic Progress Bar (lights up completed quest colors from left to right) */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-400">
            Tiến độ nhiệm vụ ngày
          </span>
          <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {achievedCount}/{segmentCount} hoàn thành
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={achievedCount}
          aria-valuemin={0}
          aria-valuemax={segmentCount}
          aria-label="Tiến độ hoàn thành 5 nhiệm vụ hôm nay"
          className="grid grid-cols-5 gap-1.5"
        >
          {Array.from({ length: segmentCount }).map((_, idx) => {
            const completedQuest = completedQuests[idx];
            const segmentColorClass = completedQuest
              ? (QUEST_CONFIG[completedQuest.id] || DEFAULT_QUEST_META).barGradient
              : "bg-slate-100 dark:bg-slate-800";

            return (
              <div
                key={idx}
                title={
                  completedQuest
                    ? `Đã hoàn thành: ${completedQuest.title}`
                    : `Nhiệm vụ ${idx + 1}/${segmentCount} chưa hoàn thành`
                }
                className={`h-2.5 rounded-full transition-all duration-500 ${segmentColorClass}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
});
