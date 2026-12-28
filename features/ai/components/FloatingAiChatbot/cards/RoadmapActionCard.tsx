"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import {
  Target,
  Gift,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export default function RoadmapActionCard({ data }: { data?: any }) {
  const storeDbData = useAiChatbotStore((state) => state.dbData);
  const isDbLoading = useAiChatbotStore((state) => state.isDbLoading);
  const fetchDbRecommendations = useAiChatbotStore((state) => state.fetchDbRecommendations);
  const claimDailyChest = useAiChatbotStore((state) => state.claimDailyChest);
  const setIsOpen = useAiChatbotStore((state) => state.setIsOpen);

  const activeData = data || storeDbData;
  const [isClaiming, setIsClaiming] = useState(false);

  if (!activeData) {
    if (isDbLoading) {
      return (
        <div className="pt-2.5 mt-1 border-t border-theme divide-y divide-theme">
          {[1, 2].map((i) => (
            <div key={i} className="py-2 space-y-1.5">
              <ShimmerText className="h-3 w-3/4" />
              <ShimmerText className="h-2.5 w-1/2" />
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="pt-2.5 mt-1 border-t border-theme space-y-2 text-xs">
        <p className="font-semibold text-main">
          Chưa có dữ liệu lộ trình hôm nay
        </p>
        <p className="text-sub leading-relaxed">
          Hãy thử tải lại hoặc mở trang Lộ trình AI để xem mục tiêu và nhiệm vụ học tập của bạn.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-0.5">
          <button
            type="button"
            onClick={() => fetchDbRecommendations(undefined, true)}
            className="text-xs font-semibold text-brand-text hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Thử tải lại</span>
          </button>
          <Link
            href="/roadmap"
            onClick={() => setIsOpen(false)}
            className="text-xs font-semibold text-brand-text hover:underline inline-flex items-center gap-0.5"
          >
            <span>Mở Lộ trình AI</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    );
  }

  const targetGoal = activeData.targetGoal;
  const dailyQuests = Array.isArray(activeData.dailyQuests) ? activeData.dailyQuests : [];
  const rewardChest = activeData.rewardChest;

  const handleClaim = async () => {
    if (!rewardChest || rewardChest.isClaimed || !rewardChest.canClaim || isClaiming) return;
    setIsClaiming(true);
    await claimDailyChest();
    setIsClaiming(false);
  };

  const completedCount = dailyQuests.filter((q: any) => q.isCompleted).length;

  return (
    <div className="pt-2.5 mt-1 border-t border-theme space-y-2.5 text-xs">
      {/* 1. Target Goal & Progress Header */}
      {targetGoal && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Target className="w-3.5 h-3.5 text-brand-text shrink-0" />
            <span className="font-bold text-xs text-main">
              {targetGoal.exam} {targetGoal.score}+
            </span>
            <span className="text-[0.6875rem] text-sub">
              · {targetGoal.currentLevel}
              {dailyQuests.length > 0 ? ` · ${completedCount}/${dailyQuests.length} xong` : ""}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-12 h-1.5 bg-canvas-subtle rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500"
                style={{ width: `${targetGoal.completionPercentage}%` }}
              />
            </div>
            <span className="text-[0.6875rem] font-bold text-brand-text tabular-nums">
              {targetGoal.completionPercentage}%
            </span>
          </div>
        </div>
      )}

      {/* 2. Pure Unboxed Hairline Quest Rows (Full-Row Clickable Link >= 44px, Straight Dividers) */}
      {dailyQuests.length > 0 ? (
        <div className="divide-y divide-theme border-y border-theme">
          {dailyQuests.map((quest: any) => (
            <div key={quest.id}>
              <Link
                href={quest.link || "/roadmap"}
                onClick={() => setIsOpen(false)}
                className="group min-h-[44px] py-2 px-1.5 -mx-1.5 rounded-lg flex items-center justify-between gap-3 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-[-2px]"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className="w-3.5 flex items-center justify-center shrink-0 pointer-events-none select-none"
                  >
                    {quest.isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-theme-strong" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 leading-snug">
                    <span
                      className={`text-xs ${
                        quest.isCompleted
                          ? "line-through text-muted-theme"
                          : "font-semibold text-main"
                      }`}
                    >
                      {quest.title}
                    </span>
                    <span
                      className={`ml-1.5 text-[0.6875rem] font-semibold tabular-nums ${
                        quest.isCompleted
                          ? "text-muted-theme"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      +{quest.xpReward} XP
                    </span>
                  </div>
                </div>

                {quest.isCompleted ? (
                  <span className="text-[0.6875rem] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    Xong
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-brand-text group-hover:underline inline-flex items-center gap-0.5 shrink-0">
                    <span>Luyện</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-sub leading-relaxed">
          Hôm nay chưa có nhiệm vụ nào. Ghé{" "}
          <Link
            href="/roadmap"
            onClick={() => setIsOpen(false)}
            className="font-semibold text-brand-text hover:underline"
          >
            Lộ trình AI
          </Link>{" "}
          để bắt đầu bài học tiếp theo.
        </p>
      )}

      {/* 3. Unboxed Reward Chest Line */}
      {rewardChest && (
        <div className="flex items-center justify-between gap-2 text-[0.6875rem]">
          <div className="flex items-center gap-1.5 text-sub">
            <Gift
              className={`w-3.5 h-3.5 shrink-0 ${
                rewardChest.isClaimed
                  ? "text-emerald-600 dark:text-emerald-400"
                  : rewardChest.canClaim
                  ? "text-amber-500"
                  : "text-muted-theme"
              }`}
            />
            <span>
              {rewardChest.isClaimed
                ? "Đã nhận rương thưởng hôm nay"
                : `Hoàn thành 2/3 để nhận +${rewardChest.xpReward} XP & +${rewardChest.coinReward} Vàng`}
            </span>
          </div>

          {rewardChest.canClaim && !rewardChest.isClaimed && (
            <button
              type="button"
              onClick={handleClaim}
              disabled={isClaiming}
              className="h-7 px-2.5 rounded-lg bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-semibold text-[0.6875rem] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              <Sparkles className="w-3 h-3" />
              <span>{isClaiming ? "..." : "Nhận thưởng"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
