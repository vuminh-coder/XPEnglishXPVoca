"use client";

import React, { useMemo } from "react";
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
  const colorClass = unlocked ? "text-emerald-text" : "text-muted-theme";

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
  filteredAchievements?: AchievementItem[];
  unlockedCount: number;
  achievementFilter?: "all" | "unlocked" | "locked";
  setAchievementFilter?: (filter: "all" | "unlocked" | "locked") => void;
}

/**
 * Hiển thị tối đa 2 cột mốc nổi bật trên 1 hàng gọn (1 đã đạt + 1 sắp đạt),
 * tránh lặp lại toàn bộ lưới huy hiệu ở /profile/achievements.
 */
export function ProfileAchievementsSection({
  achievements,
  unlockedCount,
}: ProfileAchievementsSectionProps) {
  const featured = useMemo(() => {
    const unlocked = achievements.filter((a) => a.unlocked);
    const inProgress = [...achievements]
      .filter((a) => !a.unlocked)
      .sort((a, b) => b.progressPct - a.progressPct);
    const pair: AchievementItem[] = [];
    if (unlocked[0]) pair.push(unlocked[0]);
    if (inProgress[0]) pair.push(inProgress[0]);
    if (pair.length < 2) {
      for (const item of [...unlocked, ...inProgress]) {
        if (!pair.some((p) => p.id === item.id)) pair.push(item);
        if (pair.length === 2) break;
      }
    }
    return pair;
  }, [achievements]);

  return (
    <section aria-label="Thành tích nổi bật" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-main">
            Thành tích
          </h2>
          <span className="text-xs font-medium text-sub tabular-nums">
            {unlockedCount}/{achievements.length}
          </span>
        </div>

        <Link
          href="/profile/achievements"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline"
        >
          Xem tất cả
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
        {featured.map((ach) => (
          <article
            key={ach.id}
            className="py-3 border-b border-theme sm:border-b-0 flex items-start gap-3"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                ach.unlocked ? "bg-emerald-tint" : "bg-canvas-subtle"
              }`}
            >
              <AchievementIcon iconKey={ach.iconKey} unlocked={ach.unlocked} />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-main truncate">
                  {ach.title}
                </h3>
                {ach.unlocked ? (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-text shrink-0"
                    aria-label="Đã mở khóa"
                  />
                ) : (
                  <Lock
                    className="w-3.5 h-3.5 text-muted-theme shrink-0"
                    aria-label="Chưa mở khóa"
                  />
                )}
              </div>

              {ach.unlocked ? (
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="text-sub">Đã hoàn thành</span>
                  <span className="font-semibold text-emerald-text">
                    +{ach.xpReward} XP
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5 pt-0.5">
                  <div className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${ach.progressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-sub tabular-nums">
                    <span>{ach.progress}</span>
                    <span className="font-semibold text-brand-text">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
