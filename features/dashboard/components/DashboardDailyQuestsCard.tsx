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
    actionLabel: "Mở từ vựng",
    barGradient: "bg-[var(--color-success)]",
    iconBg: "bg-emerald-tint",
    iconColor: "text-emerald-text",
    icon: <BookOpen className="w-4 h-4 stroke-[2]" />,
  },
  review_cards: {
    href: "/review",
    actionLabel: "Mở bài ôn",
    barGradient: "bg-brand",
    iconBg: "bg-brand-tint",
    iconColor: "text-brand-text",
    icon: <RotateCcw className="w-4 h-4 stroke-[2]" />,
  },
  win_pvp: {
    href: "/study/pvp",
    actionLabel: "Mở đấu trường",
    barGradient: "bg-[var(--color-danger)]",
    iconBg: "bg-crimson-tint",
    iconColor: "text-crimson-text",
    icon: <Swords className="w-4 h-4 stroke-[2]" />,
  },
  write_essay: {
    href: "/study/listening-speaking?mode=dictation",
    actionLabel: "Mở bài nghe",
    barGradient: "bg-[var(--color-warning)]",
    iconBg: "bg-amber-tint",
    iconColor: "text-amber-text",
    icon: <PenLine className="w-4 h-4 stroke-[2]" />,
  },
  speak_practice: {
    href: "/study/listening-speaking?mode=shadowing",
    actionLabel: "Mở bài nói",
    barGradient: "bg-brand",
    iconBg: "bg-brand-tint",
    iconColor: "text-brand-text",
    icon: <Mic className="w-4 h-4 stroke-[2]" />,
  },
};

const DEFAULT_QUEST_META: QuestMeta = {
  href: "/study/practice",
  actionLabel: "Mở bài luyện",
  barGradient: "bg-brand",
  iconBg: "bg-brand-tint",
  iconColor: "text-brand-text",
  icon: <Sparkles className="w-4 h-4 stroke-[2]" />,
};

interface DashboardDailyQuestsCardProps {
  displayChallenges: ChallengeItem[];
  isLoadingChallenges: boolean;
  claimingChallengeId: string | null;
  handleClaimChallenge: (id: string, xp: number, coins: number) => Promise<void>;
}

export const DashboardDailyQuestsCard = React.memo(function DashboardDailyQuestsCard({
  displayChallenges,
  isLoadingChallenges,
  claimingChallengeId,
  handleClaimChallenge,
}: DashboardDailyQuestsCardProps) {
  const unclaimedCount = useMemo(() => {
    return displayChallenges.filter(
      (c) => (c.progress >= c.target || c.isCompleted) && !c.isClaimed
    ).length;
  }, [displayChallenges]);

  const completedQuests = useMemo(() => {
    return displayChallenges.filter(
      (c) => c.progress >= c.target || Boolean(c.isCompleted)
    );
  }, [displayChallenges]);

  const achievedCount = completedQuests.length;
  const totalCount = displayChallenges.length;
  const segmentCount = Math.max(totalCount, 5);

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
      className="flex flex-col justify-between gap-3.5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">
            Nhiệm vụ hôm nay
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs tabular-nums">
          {unclaimedCount > 0 && (
            <span className="font-semibold text-amber-text flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{unclaimedCount} chờ nhận</span>
            </span>
          )}
          <span className="font-semibold text-brand-text">
            {achievedCount}/{segmentCount}
          </span>
        </div>
      </div>

      {/* Quest Rows */}
      <div className="flex-1 flex flex-col justify-center">
        {isLoadingChallenges ? (
          <div className="divide-y divide-[var(--xp-border)] flex-1 flex flex-col justify-between">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBox className="h-3.5 w-32 sm:w-44 rounded" />
                    <ShimmerBox className="h-1.5 w-24 rounded-full" />
                  </div>
                </div>
                <ShimmerBox className="h-4 w-4 rounded shrink-0" />
              </div>
            ))}
          </div>
        ) : sortedChallenges.length === 0 ? (
          <div className="py-6 text-left space-y-2">
            <div className="flex items-center gap-2 text-emerald-text text-sm font-semibold">
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
              <span>Bạn đã xong nhiệm vụ hôm nay.</span>
            </div>
            <p className="text-xs text-sub">
              Chọn một bài nghe ngắn để giữ nhịp phản xạ cho ngày mai.
            </p>
            <Link
              href="/study/listening-speaking"
              className="inline-flex text-xs font-semibold text-brand-text hover:underline"
            >
              Mở bài nghe
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--xp-border)] flex-1 flex flex-col justify-between">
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
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isTaskFullyCompleted
                          ? "bg-surface-hover text-muted-theme"
                          : `${meta.iconBg} ${meta.iconColor}`
                      }`}
                    >
                      {meta.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h4
                        className={`text-xs sm:text-[0.8125rem] font-semibold truncate leading-snug transition-colors ${
                          isTaskFullyCompleted
                            ? "text-muted-theme line-through decoration-[var(--xp-border)]"
                            : "text-main group-hover:text-brand-text"
                        }`}
                      >
                        {ch.title}
                      </h4>

                      {!hasReachedGoal && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <div
                            role="progressbar"
                            aria-valuenow={ch.progress}
                            aria-valuemin={0}
                            aria-valuemax={ch.target}
                            aria-label={`Tiến độ ${ch.title}`}
                            className="h-1.5 w-20 sm:w-24 bg-canvas-subtle rounded-full overflow-hidden"
                          >
                            <div
                              className={`h-full ${meta.barGradient} rounded-full transition-all duration-300`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[0.6875rem] text-sub font-medium tabular-nums">
                            {ch.progress}/{ch.target}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center pl-2">
                    {isTaskFullyCompleted ? (
                      <span className="text-xs font-semibold text-emerald-text flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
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
                        className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-accent hover:bg-[var(--color-success-hover)] text-[var(--color-primary-contrast)] rounded-full transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        {isClaiming ? "Đang nhận..." : "Nhận thưởng"}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-brand-text flex items-center whitespace-nowrap">
                        <span className="sr-only">{meta.actionLabel}</span>
                        <ArrowUpRight className="w-4 h-4 stroke-[2]" aria-hidden="true" />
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
                      className="group flex items-center justify-between gap-2.5 py-1.5 px-2 -mx-2 rounded-lg hover:bg-surface-hover transition-colors cursor-pointer"
                    >
                      {rowBody}
                    </Link>
                  </div>
                );
              }

              return (
                <div key={ch.id} className="py-2 first:pt-0.5 last:pb-0.5">
                  <div
                    className={`flex items-center justify-between gap-2.5 py-1.5 px-2 -mx-2 rounded-lg transition-colors ${
                      isReadyToClaim ? "bg-emerald-tint/60" : "opacity-75"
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

      {/* 5-Segment Progress Bar */}
      <div className="pt-2.5 border-t border-theme shrink-0">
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
              : "bg-canvas-subtle";

            return (
              <div
                key={idx}
                title={
                  completedQuest
                    ? `Đã hoàn thành: ${completedQuest.title}`
                    : `Nhiệm vụ ${idx + 1}/${segmentCount} chưa hoàn thành`
                }
                className={`h-2 rounded-full transition-colors duration-300 ${segmentColorClass}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
});
