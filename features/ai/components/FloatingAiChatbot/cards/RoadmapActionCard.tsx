"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import {
  Target,
  Gift,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function RoadmapActionCard({ data }: { data?: any }) {
  const storeDbData = useAiChatbotStore((state) => state.dbData);
  const claimDailyChest = useAiChatbotStore((state) => state.claimDailyChest);
  const setIsOpen = useAiChatbotStore((state) => state.setIsOpen);

  const activeData = data || storeDbData;

  const targetGoal = activeData?.targetGoal || {
    exam: "TOEIC",
    score: 750,
    currentLevel: "B1",
    weeklyHours: 10,
    completionPercentage: 35,
  };

  const dailyQuests = activeData?.dailyQuests || [];
  const rewardChest = activeData?.rewardChest || {
    canClaim: false,
    isClaimed: false,
    xpReward: 50,
    coinReward: 20,
  };

  const [isClaiming, setIsClaiming] = useState(false);

  const handleClaim = async () => {
    if (rewardChest.isClaimed || !rewardChest.canClaim || isClaiming) return;
    setIsClaiming(true);
    await claimDailyChest();
    setIsClaiming(false);
  };

  const completedCount = dailyQuests.filter((q: any) => q.isCompleted).length;

  return (
    <div className="pt-2.5 mt-1 border-t border-theme space-y-2.5 text-xs">
      {/* 1. Target Goal & Progress Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Target className="w-3.5 h-3.5 text-brand-text shrink-0" />
          <span className="font-bold text-xs text-main">
            {targetGoal.exam} {targetGoal.score}+
          </span>
          <span className="text-[0.6875rem] text-sub">
            · {targetGoal.currentLevel} · {completedCount}/{dailyQuests.length || 3} xong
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

      {/* 2. Pure Unboxed Hairline Quest Rows (Zero Nested Cards or Boxed Buttons) */}
      <div className="divide-y divide-theme border-y border-theme">
        {dailyQuests.map((quest: any) => (
          <div
            key={quest.id}
            className="py-2 flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              {quest.isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-muted-theme shrink-0 mt-0.5" />
              )}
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
              quest.link && (
                <Link
                  href={quest.link}
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-semibold text-brand-text hover:underline inline-flex items-center gap-0.5 shrink-0"
                >
                  <span>Luyện</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )
            )}
          </div>
        ))}
      </div>

      {/* 3. Unboxed Reward Chest Line */}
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
              : "Hoàn thành 2/3 để nhận +50 XP & +20 Vàng"}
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
    </div>
  );
}
