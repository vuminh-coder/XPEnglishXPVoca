"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Lock } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AchievementsPageSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { AchievementIcon, useProfileManager } from "@/features/profile";
import type { AchievementCategory } from "@/features/profile/types";

type StatusTab = "all" | "unlocked" | "locked";
type CategoryFilter = "all" | AchievementCategory;

const CATEGORY_LABELS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "Tất cả danh mục" },
  { id: "milestone", label: "Cột mốc" },
  { id: "streak", label: "Chuỗi Streak" },
  { id: "mastery", label: "Thành thạo" },
  { id: "arena", label: "Đấu trường PvP" },
  { id: "special", label: "Đặc biệt" },
];

const ACTION_LINK_BY_ACHIEVEMENT: Record<string, { label: string; href: string }> = {
  first_steps: { label: "Bắt đầu học từ vựng", href: "/vocabulary" },
  streak_master: { label: "Điểm danh hôm nay", href: "/dashboard" },
  bookworm: { label: "Ôn tập từ vựng", href: "/vocabulary" },
  arena_champion: { label: "Vào đấu trường PvP", href: "/study/pvp" },
  essay_pro: { label: "Làm đề thi thử", href: "/study/exam-prep" },
  perfect_score: { label: "Luyện nghe video", href: "/myvideo" },
  big_spender: { label: "Ghé cửa hàng XP Shop", href: "/shop" },
  legend: { label: "Xem phân tích XP", href: "/analytics" },
};

export default function AchievementsPage() {
  const {
    user,
    isMounted,
    achievements,
    unlockedCount,
    level,
    userTitle,
  } = useProfileManager();

  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  const earnedBonusXp = useMemo(
    () =>
      achievements
        .filter((a) => a.unlocked)
        .reduce((sum, a) => sum + a.xpReward, 0),
    [achievements]
  );

  const visibleAchievements = useMemo(() => {
    return achievements.filter((ach) => {
      if (statusTab === "unlocked" && !ach.unlocked) return false;
      if (statusTab === "locked" && ach.unlocked) return false;
      if (categoryFilter !== "all" && ach.category !== categoryFilter) return false;
      return true;
    });
  }, [achievements, statusTab, categoryFilter]);

  const completionPct =
    achievements.length > 0
      ? Math.round((unlockedCount / achievements.length) * 100)
      : 0;

  if (!isMounted || !user) {
    return <AchievementsPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-canvas text-main font-sans antialiased">
      <AppTopHeader
        hideMobileSearch={true}
        mobileSubNav={
          <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto scrollbar-none">
            <Link
              href="/profile"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Hồ sơ
            </Link>
            <span className="h-9 px-3 rounded-lg bg-brand-tint text-brand-text border border-brand-subtle text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap">
              Thành tích
            </span>
            <Link
              href="/settings"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Cài đặt
            </Link>
          </div>
        }
      >
        <ProfileSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper>
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-20 space-y-7">
          {/* Editorial Header */}
          <section className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub hover:text-brand-text transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quay lại Hồ sơ
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-main">
                Bộ sưu tập Thành tích
              </h1>
              <p className="text-sm text-sub max-w-2xl">
                Toàn bộ huy hiệu được tính trực tiếp từ dữ liệu học tập thực tế của{" "}
                <strong className="text-main">{user.fullName}</strong> (Cấp{" "}
                {level} · {userTitle}).
              </p>
            </div>

            {/* Compact Summary Metrics Strip */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-8 tabular-nums">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-sub">
                  Đã mở khóa
                </p>
                <p className="text-2xl font-bold text-main">
                  {unlockedCount}{" "}
                  <span className="text-sm font-medium text-muted-theme">
                    / {achievements.length}
                  </span>
                </p>
              </div>
              <div className="h-9 w-px bg-[var(--xp-border)] hidden sm:block" />
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-sub">
                  Hoàn thành
                </p>
                <p className="text-2xl font-bold text-brand-text">
                  {completionPct}%
                </p>
              </div>
              <div className="h-9 w-px bg-[var(--xp-border)] hidden sm:block" />
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-sub">
                  XP huy hiệu
                </p>
                <p className="text-2xl font-bold text-[#10b981] dark:text-emerald-400">
                  +{earnedBonusXp.toLocaleString()}
                </p>
              </div>
            </div>
          </section>

          {/* Underline Status Tabs + Category Chips */}
          <div className="space-y-4">
            <div
              role="tablist"
              aria-label="Lọc theo trạng thái huy hiệu"
              className="flex items-center gap-4 sm:gap-6 border-b border-theme overflow-x-auto scrollbar-none min-w-0"
            >
              {[
                { id: "all" as const, label: `Tất cả (${achievements.length})` },
                { id: "unlocked" as const, label: `Đã đạt (${unlockedCount})` },
                {
                  id: "locked" as const,
                  label: `Đang tiến hành (${achievements.length - unlockedCount})`,
                },
              ].map((tab) => {
                const active = statusTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusTab(tab.id)}
                    className={`min-h-[2.25rem] sm:min-h-0 pt-1 pb-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "border-brand text-brand-text"
                        : "border-transparent text-sub hover:text-main"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_LABELS.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? "border-brand bg-brand-tint text-brand-text"
                        : "border-theme text-sub hover:border-theme-strong"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unboxed Editorial Achievement Grid */}
          {visibleAchievements.length === 0 ? (
            <div className="py-10 text-center space-y-2 border-b border-theme">
              <p className="text-sm font-semibold text-sub">
                Chưa có huy hiệu nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusTab("all");
                  setCategoryFilter("all");
                }}
                className="text-xs font-semibold text-brand-text hover:underline"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10">
              {visibleAchievements.map((ach) => {
                const actionLink = ACTION_LINK_BY_ACHIEVEMENT[ach.id];
                return (
                  <article
                    key={ach.id}
                    className="py-5 border-b border-theme flex flex-col justify-between gap-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5 shrink-0">
                        <AchievementIcon iconKey={ach.iconKey} unlocked={ach.unlocked} />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-bold text-main">
                            {ach.title}
                          </h2>
                          {ach.unlocked ? (
                            <CheckCircle2
                              className="w-4 h-4 text-[#10b981] shrink-0"
                              aria-label="Đã mở khóa"
                            />
                          ) : (
                            <Lock
                              className="w-3.5 h-3.5 text-muted-theme shrink-0"
                              aria-label="Chưa mở khóa"
                            />
                          )}
                        </div>
                        <p className="text-xs text-sub leading-relaxed">
                          {ach.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            ach.unlocked ? "bg-[#10b981]" : "bg-brand"
                          }`}
                          style={{ width: `${ach.progressPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                        <span className="font-medium text-sub">
                          {ach.progress}
                        </span>
                        {ach.unlocked ? (
                          <span className="font-semibold text-[#10b981] dark:text-emerald-400">
                            Đã nhận +{ach.xpReward} XP
                          </span>
                        ) : actionLink ? (
                          <Link
                            href={actionLink.href}
                            className="inline-flex items-center gap-0.5 font-semibold text-brand-text hover:underline"
                          >
                            {actionLink.label}
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="font-semibold text-sub">+{ach.xpReward} XP</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
