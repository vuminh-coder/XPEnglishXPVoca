"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Gem,
  Headphones,
  Lock,
  Sparkles,
  Swords,
} from "lucide-react";
import type { AchievementIconKey, AchievementItem } from "../../types";

export function AchievementIcon({
  iconKey,
  unlocked,
  className = "w-4.5 h-4.5",
}: {
  iconKey: AchievementIconKey;
  unlocked: boolean;
  className?: string;
}) {
  const colorClass = unlocked
    ? "text-[#10b981] dark:text-emerald-400"
    : "text-slate-400 dark:text-slate-500";

  switch (iconKey) {
    case "sparkles":
      return <Sparkles className={`${className} ${colorClass}`} />;
    case "flame":
      return <Flame className={`${className} ${colorClass}`} />;
    case "book":
      return <BookOpen className={`${className} ${colorClass}`} />;
    case "swords":
      return <Swords className={`${className} ${colorClass}`} />;
    case "award":
      return <Award className={`${className} ${colorClass}`} />;
    case "headphones":
      return <Headphones className={`${className} ${colorClass}`} />;
    case "gem":
      return <Gem className={`${className} ${colorClass}`} />;
    case "crown":
      return <Crown className={`${className} ${colorClass}`} />;
    default:
      return <Award className={`${className} ${colorClass}`} />;
  }
}

interface ProfileAchievementsSectionProps {
  achievements: AchievementItem[];
  filteredAchievements: AchievementItem[];
  unlockedCount: number;
  achievementFilter: "all" | "unlocked" | "locked";
  setAchievementFilter: (filter: "all" | "unlocked" | "locked") => void;
}

const FILTER_TABS: Array<{ id: "all" | "unlocked" | "locked"; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "unlocked", label: "Đã mở" },
  { id: "locked", label: "Chưa mở" },
];

export function ProfileAchievementsSection({
  achievements,
  filteredAchievements,
  unlockedCount,
  achievementFilter,
  setAchievementFilter,
}: ProfileAchievementsSectionProps) {
  return (
    <section aria-label="Thành tích và Huy hiệu" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Thành tích & Huy hiệu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Đã mở khóa{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {unlockedCount} / {achievements.length}
            </strong>{" "}
            cột mốc
          </p>
        </div>

        <Link
          href="/profile/achievements"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
        >
          Xem bộ sưu tập đầy đủ
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Underline Filter Tabs */}
      <div
        role="tablist"
        aria-label="Lọc danh sách thành tích"
        className="flex items-center gap-6 border-b border-slate-200/80 dark:border-slate-800"
      >
        {FILTER_TABS.map((tab) => {
          const active = achievementFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAchievementFilter(tab.id)}
              className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                active
                  ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredAchievements.length === 0 ? (
        <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
          Không có thành tích nào trong bộ lọc này.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
          {filteredAchievements.map((ach) => (
            <div
              key={ach.id}
              className="py-4 border-b border-slate-200/75 dark:border-slate-800 flex items-start gap-3"
            >
              <div className="pt-0.5 shrink-0">
                <AchievementIcon iconKey={ach.iconKey} unlocked={ach.unlocked} />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {ach.title}
                  </h3>
                  {ach.unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" aria-label="Đã mở khóa" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-label="Chưa mở khóa" />
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {ach.description}
                </p>

                <div className="space-y-1.5 pt-0.5">
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ach.unlocked ? "bg-[#10b981]" : "bg-[#0059bb]/80 dark:bg-sky-500/80"
                      }`}
                      style={{ width: `${ach.progressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{ach.progress}</span>
                    <span
                      className={
                        ach.unlocked
                          ? "text-[#10b981] dark:text-emerald-400 font-semibold"
                          : "text-[#0059bb] dark:text-sky-400 font-semibold"
                      }
                    >
                      +{ach.xpReward} XP
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
