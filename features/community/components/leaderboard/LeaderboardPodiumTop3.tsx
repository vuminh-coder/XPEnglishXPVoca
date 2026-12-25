"use client";

import React from "react";
import { Flame } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../../types";
import type { LeaderboardCriterion } from "../../hooks/useLeaderboardData";

interface LeaderboardPodiumTop3Props {
  top1?: LeaderboardUser;
  top2?: LeaderboardUser;
  top3?: LeaderboardUser;
  criterion: LeaderboardCriterion;
  loading: boolean;
}

const SKELETON_ROWS = [0, 1, 2];

export const LeaderboardPodiumTop3: React.FC<LeaderboardPodiumTop3Props> = ({
  top1,
  top2,
  top3,
  criterion,
  loading,
}) => {
  if (loading) {
    return (
      <section aria-label="Đang tải Top 3 dẫn đầu" className="space-y-2">
        <div className="flex items-center justify-between">
          <ShimmerBox className="h-3.5 w-36 rounded" />
          <ShimmerBox className="h-3 w-24 rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SKELETON_ROWS.map((idx) => (
            <div
              key={idx}
              className="py-4 px-3 border-b sm:border sm:border-theme sm:rounded-xl flex items-center gap-3 bg-surface"
            >
              <ShimmerCircle size="w-10 h-10" />
              <div className="space-y-1.5 flex-1">
                <ShimmerBox className="h-3.5 w-24 rounded" />
                <ShimmerBox className="h-3 w-16 rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const leaders = [
    top1 ? { item: top1, rank: 1, label: "#1 Vô địch" } : null,
    top2 ? { item: top2, rank: 2, label: "#2 Á quân" } : null,
    top3 ? { item: top3, rank: 3, label: "#3 Hạng 3" } : null,
  ].filter(Boolean) as { item: LeaderboardUser; rank: number; label: string }[];

  if (leaders.length === 0) {
    return null;
  }

  const unitLabel = criterion === "xp" ? "XP" : "phút";
  const formatScore = (item: LeaderboardUser) => {
    const val = criterion === "xp" ? Number(item.xp || 0) : Number(item.minutesStudied || 0);
    return val.toLocaleString("vi-VN");
  };

  return (
    <section aria-label="Bục vinh danh Top 3" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Vinh danh dẫn đầu
        </h2>
        <span className="text-[0.6875rem] font-medium text-slate-400 dark:text-slate-500">
          {criterion === "xp" ? "Tính theo tổng XP" : "Tính theo phút luyện tập"}
        </span>
      </div>

      {/* Render only active leaders without empty dashed wireframe boxes */}
      <div
        className={`grid grid-cols-1 gap-3 ${
          leaders.length === 1
            ? "md:grid-cols-1"
            : leaders.length === 2
            ? "sm:grid-cols-2"
            : "md:grid-cols-3"
        }`}
      >
        {leaders.map(({ item, rank, label }) => {
          const cleanName = formatCleanName(item.fullName || item.username || "Học viên XP");
          const streak = Number(item.streak || 0);
          const isSingleLeader = leaders.length === 1;

          return (
            <div
              key={item.id || rank}
              className={`rounded-2xl border px-3.5 py-3 transition-colors ${
                isSingleLeader
                  ? "flex items-center justify-between gap-3"
                  : "flex flex-col justify-between gap-2.5"
              } ${
                rank === 1
                  ? "border-amber-200/90 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/15"
                  : "border-theme bg-canvas-subtle"
              } ${item.isCurrentUser ? "ring-1 ring-[var(--color-primary-ring)]" : ""}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  avatar={item.avatar}
                  avatarUrl={item.avatarUrl}
                  emoji={item.avatarEmoji}
                  name={cleanName}
                  size={isSingleLeader ? "w-11 h-11" : "w-10 h-10"}
                  className={
                    rank === 1
                      ? "shrink-0 ring-2 ring-amber-400/80 dark:ring-amber-500/70"
                      : "shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
                  }
                />

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block text-[0.6875rem] font-extrabold whitespace-nowrap leading-tight ${
                      rank === 1
                        ? "text-amber-700 dark:text-amber-300"
                        : rank === 2
                        ? "text-slate-600 dark:text-slate-300"
                        : "text-orange-700 dark:text-orange-300"
                    }`}
                  >
                    {label}
                  </span>

                  <p className="text-sm font-bold text-main truncate">
                    {cleanName}
                    {item.isCurrentUser && (
                      <span className="ml-1 text-[0.6875rem] font-extrabold text-brand-text">
                        (Bạn)
                      </span>
                    )}
                  </p>

                  {isSingleLeader && (
                    <p className="text-[0.6875rem] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
                      <span>Cấp {item.level || 1}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                        <Flame className="w-3 h-3 fill-current shrink-0" />
                        {streak}d
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {isSingleLeader ? (
                <div className="text-right shrink-0">
                  <div
                    className={`font-black tabular-nums leading-none text-lg sm:text-xl whitespace-nowrap ${
                      rank === 1
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {formatScore(item)}{" "}
                    <span className="text-[0.6875rem] font-bold opacity-75">{unitLabel}</span>
                  </div>
                </div>
              ) : (
                <div className="pt-2 border-t border-theme/60 flex items-center justify-between gap-2">
                  <p className="text-[0.6875rem] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <span>Cấp {item.level || 1}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                      <Flame className="w-3 h-3 fill-current shrink-0" />
                      {streak}d
                    </span>
                  </p>
                  <div
                    className={`text-sm font-black tabular-nums leading-none whitespace-nowrap shrink-0 ${
                      rank === 1
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {formatScore(item)}{" "}
                    <span className="text-[0.6875rem] font-bold opacity-75">{unitLabel}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
