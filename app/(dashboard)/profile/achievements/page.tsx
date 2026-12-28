"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Lock, RefreshCw } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProfileSuiteNavTabs";
import { topDown } from "@/shared/lib/topDown";
import {
  AchievementIcon,
  AchievementsLedgerSkeletonSection,
  ProfileWorkspaceHeader,
  useProfileManager,
} from "@/features/profile";
import type { AchievementItem } from "@/features/profile/types";

type StatusTab = "all" | "unlocked" | "locked";

const ACTION_LINK_BY_ACHIEVEMENT: Record<string, { label: string; href: string }> = {
  first_steps: { label: "Học từ vựng", href: "/vocabulary" },
  streak_master: { label: "Điểm danh hôm nay", href: "/dashboard" },
  bookworm: { label: "Ôn tập từ vựng", href: "/vocabulary" },
  arena_champion: { label: "Vào đấu trường PvP", href: "/study/pvp" },
  essay_pro: { label: "Làm đề thi thử", href: "/study/exam-prep" },
  perfect_score: { label: "Luyện nghe video", href: "/myvideo" },
  big_spender: { label: "Mở XP Shop", href: "/shop" },
  legend: { label: "Xem thống kê XP", href: "/analytics" },
};

function AchievementCell({
  ach,
  index,
  total,
}: {
  ach: AchievementItem;
  index: number;
  total: number;
}) {
  const actionLink = ACTION_LINK_BY_ACHIEVEMENT[ach.id];
  const isEvenColsLastRow = total % 2 === 0 ? index >= total - 2 : index === total - 1;
  const borderBottomClass =
    index === total - 1
      ? "border-b-0"
      : isEvenColsLastRow
      ? "border-b md:border-b-0 border-theme"
      : "border-b border-theme";

  return (
    <article
      className={`px-4 sm:px-6 py-5 ${borderBottomClass} md:odd:border-r flex items-start gap-3.5 bg-canvas`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          ach.unlocked ? "bg-emerald-tint" : "bg-canvas-subtle"
        }`}
      >
        <AchievementIcon
          iconKey={ach.iconKey}
          unlocked={ach.unlocked}
          className="w-5 h-5"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-main leading-snug">
              {ach.title}
            </h2>
            <p className="text-xs text-sub mt-0.5 leading-relaxed">
              {ach.description}
            </p>
          </div>

          {ach.unlocked ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-text shrink-0 tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              +{ach.xpReward} XP
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-sub shrink-0 tabular-nums">
              <Lock className="w-3 h-3 text-muted-theme" aria-hidden="true" />
              +{ach.xpReward} XP
            </span>
          )}
        </div>

        {!ach.unlocked && (
          <div className="space-y-1.5 pt-0.5">
            <div className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-300"
                style={{ width: `${ach.progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-medium text-sub">{ach.progress}</span>
              {actionLink && (
                <Link
                  href={actionLink.href}
                  className="inline-flex items-center gap-0.5 font-semibold text-brand-text hover:underline"
                >
                  {actionLink.label}
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function AchievementsPage() {
  const {
    user,
    hasClientHydrated,
    isAuthPending,
    isAuthenticatedUser,
    isMounted,
    overview,
    overviewError,
    isLoadingOverview,
    achievements,
    unlockedCount,
    retryOverview,
  } = useProfileManager();

  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const tabRefs = useRef<Partial<Record<StatusTab, HTMLButtonElement | null>>>({});

  const earnedBonusXp = useMemo(
    () =>
      achievements
        .filter((a) => a.unlocked)
        .reduce((sum, a) => sum + a.xpReward, 0),
    [achievements]
  );

  const visibleAchievements = useMemo(() => {
    if (statusTab === "unlocked") return achievements.filter((a) => a.unlocked);
    if (statusTab === "locked") return achievements.filter((a) => !a.unlocked);
    return achievements;
  }, [achievements, statusTab]);

  const isWaitingOverview =
    !isMounted ||
    !hasClientHydrated ||
    isAuthPending ||
    !user ||
    (isAuthenticatedUser && isLoadingOverview && !overview && !overviewError);

  const canShowSection = topDown([isWaitingOverview]);
  const showAchievementsContent = canShowSection(0);

  const tabs: Array<{ id: StatusTab; label: string }> = [
    { id: "all", label: `Tất cả (${achievements.length})` },
    { id: "unlocked", label: `Đã đạt (${unlockedCount})` },
    { id: "locked", label: `Chưa đạt (${achievements.length - unlockedCount})` },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(idx + dir + tabs.length) % tabs.length];
    setStatusTab(next.id);
    tabRefs.current[next.id]?.focus();
  };

  const completionPct =
    achievements.length > 0
      ? Math.round((unlockedCount / achievements.length) * 100)
      : 0;

  return (
    <div className="w-full min-h-screen bg-canvas text-main font-sans antialiased">
      <AppTopHeader className="lg:hidden" hideMobileSearch={true} />

      <PageEntranceWrapper>
        <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-14 space-y-4 sm:space-y-5">
          {showAchievementsContent ? (
            <ProfileWorkspaceHeader title="Thành tích" />
          ) : (
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
              <div
                aria-hidden="true"
                className="font-display text-xl sm:text-2xl font-black text-main leading-tight tracking-tight pb-1 sm:pb-3"
              >
                Thành tích
              </div>
              <div className="-mb-px shrink-0 overflow-x-auto no-scrollbar">
                <ProfileSuiteNavTabs />
              </div>
            </header>
          )}

          {showAchievementsContent && overviewError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-accent/40 bg-amber-tint px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-section-reveal"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-main">
                  {overview
                    ? "Đang hiển thị danh sách huy hiệu từ bản lưu tạm gần nhất"
                    : "Chưa tải được dữ liệu thành tích từ máy chủ"}
                </p>
                <p className="text-xs text-sub">{overviewError}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  void retryOverview();
                }}
                className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/40 text-xs font-semibold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          {showAchievementsContent ? (
            <div className="space-y-4 sm:space-y-5 animate-section-reveal">
              {/* Flat Underline Filter & Summary Bar (Exact Analytics parity) */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
                <div
                  role="tablist"
                  aria-label="Lọc theo trạng thái huy hiệu"
                  className="flex items-center gap-5 sm:gap-6 -mb-px overflow-x-auto max-w-full scrollbar-none"
                >
                  {tabs.map((tab, idx) => {
                    const active = statusTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[tab.id] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setStatusTab(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`min-h-[44px] sm:min-h-0 pb-2.5 pt-1 text-xs sm:text-sm border-b-2 transition-colors whitespace-nowrap shrink-0 inline-flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                          active
                            ? "border-brand text-brand-text font-bold"
                            : "border-transparent text-sub hover:text-main font-medium"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 pb-2.5 tabular-nums text-xs sm:text-sm shrink-0">
                  <span className="font-semibold text-main">
                    {unlockedCount}/{achievements.length}{" "}
                    <span className="text-brand-text">({completionPct}%)</span>
                  </span>
                  <span className="h-4 w-px bg-[var(--xp-border)]" aria-hidden="true" />
                  <span className="font-semibold text-emerald-text">
                    +{earnedBonusXp.toLocaleString()} XP
                  </span>
                </div>
              </div>

              {/* Unboxed Full-Bleed Hairline 2-Column Ledger */}
              {visibleAchievements.length === 0 ? (
                <div className="border-b border-theme py-12 px-4 text-center space-y-2 bg-canvas">
                  <p className="text-sm font-medium text-sub">
                    {statusTab === "unlocked"
                      ? "Bạn chưa mở khóa huy hiệu nào. Hãy bắt đầu bài học đầu tiên để nhận huy hiệu!"
                      : "Chúc mừng! Bạn đã mở khóa toàn bộ huy hiệu hiện có."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatusTab("all")}
                    className="min-h-10 px-4 rounded-full bg-brand-tint text-brand-text text-xs font-semibold hover:bg-brand hover:text-[var(--color-primary-contrast)] transition-colors cursor-pointer"
                  >
                    Xem tất cả huy hiệu
                  </button>
                </div>
              ) : (
                <div className="-mx-3 sm:-mx-6 lg:mx-0 border-b border-theme grid grid-cols-1 md:grid-cols-2 bg-canvas">
                  {visibleAchievements.map((ach, index) => (
                    <AchievementCell
                      key={ach.id}
                      ach={ach}
                      index={index}
                      total={visibleAchievements.length}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <AchievementsLedgerSkeletonSection />
          )}
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
