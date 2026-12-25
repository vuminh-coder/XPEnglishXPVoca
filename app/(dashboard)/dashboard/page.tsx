"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Headphones,
  Home,
  Compass,
  CheckCircle2,
  Loader2,
  CalendarCheck,
  Target,
  Trophy,
} from "lucide-react";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { getXpProgress } from "@/shared/utils/calculateXP";
import { LEVEL_TITLES } from "@/shared/constants";
import {
  getWeeklySkillMinutes,
  getLocalDateString,
  SkillType,
} from "@/stores/skillChartStore";
import {
  AppTopHeader,
  HeaderPillContainer,
  HeaderPillItem,
} from "@/shared/components/layout/AppTopHeader";
import { DashboardHeroGreeting } from "@/features/dashboard/components/DashboardHeroGreeting";
import { DashboardMissionDeck } from "@/features/dashboard/components/DashboardMissionDeck";
import { DashboardSkillChartCard } from "@/features/dashboard/components/DashboardSkillChartCard";
import { DashboardStreakStudio } from "@/features/dashboard/components/DashboardStreakStudio";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import { DashboardDailyQuestsCard } from "@/features/dashboard/components/DashboardDailyQuestsCard";
import { DashboardQuickActionsGrid } from "@/features/dashboard/components/DashboardQuickActionsGrid";
import { DashboardWidgetErrorBoundary } from "@/shared/components/feedback/DashboardWidgetErrorBoundary";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";
import { useDashboardLeaderboard } from "@/features/dashboard/hooks/useDashboardLeaderboard";
import { useActiveRoadmapMission } from "@/features/dashboard/hooks/useActiveRoadmapMission";
import { getWeekDateRange } from "@/shared/utils/dateUtils";
import {
  DASHBOARD_CHART_BASELINE_Y,
  DASHBOARD_CHART_PAD_TOP,
} from "@/features/analytics/utils/chartGeometry";
import type { StreakWeekDayStatus } from "@/features/dashboard/components/DashboardStreakStudio";

const DashboardAiTutorWidget = dynamic(
  () =>
    import("@/features/dashboard/components/DashboardAiTutorWidget").then(
      (m) => m.DashboardAiTutorWidget
    ),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3 select-none" aria-busy="true">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-brand-tint animate-pulse" />
          <div className="h-4 w-28 rounded bg-canvas-subtle animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="h-10 flex-1 rounded-full bg-canvas-subtle border border-theme animate-pulse" />
            <div className="h-10 w-10 rounded-full bg-brand-tint animate-pulse shrink-0" />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="h-7 w-28 rounded-full bg-canvas-subtle animate-pulse" />
            <div className="h-7 w-32 rounded-full bg-canvas-subtle animate-pulse" />
          </div>
        </div>
      </div>
    ),
  }
);

export default function DashboardPage() {
  const { learned } = useVocabularyStore();
  const [mobileSideTab, setMobileSideTab] = useState<"quests" | "leaderboard">(
    "quests"
  );

  const storeFilters = useDashboardStore((s) => s.filters);

  const {
    user,
    isMounted,
    currentDateKey,
    currentTask,
    isLoadingPlan,
    isCheckedInToday,
    activeDaysInWeek,
    checkedInDaysInWeek,
    isLoadingCheckin,
    isCheckingIn,
    displayChallenges,
    isLoadingChallenges,
    claimingChallengeId,
    chartDataVersion,
    isLoadingChart,
    handleClaimChallenge,
    handleCheckIn,
    handleAiXpAwarded,
  } = useDashboardOverview();

  const activeSkillTab: SkillType = isMounted
    ? storeFilters.activeSkillTab
    : "dictation";
  const selectedDayDate: string = isMounted
    ? storeFilters.selectedDayDate
    : currentDateKey;
  const leaderboardTab: "week" | "month" = isMounted
    ? storeFilters.leaderboardTab
    : "week";
  const leaderboardCriterion: "time" | "xp" = isMounted
    ? storeFilters.leaderboardCriterion
    : "time";

  const setActiveSkillTab = useCallback((tab: SkillType) => {
    useDashboardStore.getState().setFilter({ activeSkillTab: tab });
  }, []);

  const setSelectedDayDate = useCallback((isoDate: string) => {
    useDashboardStore.getState().setFilter({ selectedDayDate: isoDate });
  }, []);

  const setLeaderboardTab = useCallback((tab: "week" | "month") => {
    useDashboardStore.getState().setFilter({ leaderboardTab: tab });
  }, []);

  const setLeaderboardCriterion = useCallback((criterion: "time" | "xp") => {
    useDashboardStore.getState().setFilter({ leaderboardCriterion: criterion });
  }, []);

  const {
    isLoadingLeaderboard,
    userRankInLeaderboard,
    topLeaders,
    pinnedUser,
    isUserInTop,
  } = useDashboardLeaderboard(leaderboardTab, leaderboardCriterion, user);

  const { activeRoadmapMission, effectiveCustomTask, studyPlanTargetUrl } =
    useActiveRoadmapMission(
      user?.id,
      isMounted,
      chartDataVersion,
      currentTask
    );

  const wordsPracticedToday = useMemo(() => {
    if (!isMounted || !user) return 0;
    return learned.filter((item) => {
      return (
        item.userId === user.id &&
        item.lastPracticed &&
        getLocalDateString(new Date(item.lastPracticed)) === currentDateKey
      );
    }).length;
  }, [isMounted, learned, user, currentDateKey]);

  const skillWeeklyChartData = useMemo(() => {
    void chartDataVersion;
    void currentDateKey;
    if (!isMounted) {
      return getWeeklySkillMinutes(user?.id, activeSkillTab, {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
        clear: () => {},
        key: () => null,
        length: 0,
      });
    }
    return getWeeklySkillMinutes(user?.id, activeSkillTab);
  }, [isMounted, user, activeSkillTab, chartDataVersion, currentDateKey]);

  const skillTotalMinutes = useMemo(() => {
    return skillWeeklyChartData
      .filter((d) => !d.isFuture)
      .reduce((acc, curr) => acc + curr.minutes, 0);
  }, [skillWeeklyChartData]);

  const maxSkillMinutes = useMemo(() => {
    const rawMax = Math.max(
      ...skillWeeklyChartData.filter((d) => !d.isFuture).map((d) => d.minutes),
      0
    );
    return Math.max(60, Math.ceil(rawMax / 15) * 15);
  }, [skillWeeklyChartData]);

  const targetYPoints = useMemo(() => {
    const plotRange = DASHBOARD_CHART_BASELINE_Y - DASHBOARD_CHART_PAD_TOP;
    return skillWeeklyChartData.map((d) => {
      const val = d.isFuture ? 0 : d.minutes;
      const ratio = Math.min(1, Math.max(0, val) / maxSkillMinutes);
      return DASHBOARD_CHART_BASELINE_Y - ratio * plotRange;
    });
  }, [skillWeeklyChartData, maxSkillMinutes]);

  const weekDays = useMemo(() => {
    void currentDateKey;
    const now = new Date();
    const todayStr = getLocalDateString(now);
    const { weekDates } = getWeekDateRange(now);
    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    return labels.map((label, index) => {
      const dateStr = weekDates[index];
      const isPast = dateStr < todayStr;
      const isToday = dateStr === todayStr;
      const isCheckedIn =
        checkedInDaysInWeek.includes(dateStr) || (isToday && isCheckedInToday);
      const hasLearned = activeDaysInWeek.includes(dateStr);

      let status: StreakWeekDayStatus = "pending";
      if (isCheckedIn) {
        status = "checked_in";
      } else if (hasLearned) {
        status = "learned";
      } else if (isToday) {
        status = "current";
      } else if (isPast) {
        status = "missed";
      }

      return { day: label, status, dateStr };
    });
  }, [activeDaysInWeek, checkedInDaysInWeek, isCheckedInToday, currentDateKey]);

  const savedWordsCount = useMemo(() => {
    if (!isMounted || !user) return user?.wordsLearned || 0;
    const isGuestUser =
      !user.id ||
      user.id === "local_user" ||
      user.id.startsWith("local_user") ||
      user.id.startsWith("guest");
    const count = learned.filter(
      (item) =>
        (item.userId === user.id || (isGuestUser && item.userId === "local_user")) &&
        (item.isFavorite || (item.proficiency && item.proficiency > 0))
    ).length;
    return Math.max(count, user.wordsLearned || 0);
  }, [isMounted, learned, user]);

  const { percent: xpPercent } = getXpProgress(user.level, user.totalXp);
  const remainingWords = Math.max(0, 10 - wordsPracticedToday);
  const userTitle =
    LEVEL_TITLES[user.level] || user.title || "Vocabulary Builder";

  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12"
      suppressHydrationWarning
    >
      {/* Mobile/Tablet Header */}
      <AppTopHeader
        className="lg:hidden"
        rightDesktopContent={
          <div className="flex items-center gap-2">
            <Link
              href="/study/listening-speaking"
              className="h-9 px-4 rounded-full bg-brand-tint hover:bg-surface-hover text-brand-text border border-brand-subtle text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <span>Mở bài luyện mới</span>
            </Link>
          </div>
        }
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={isCheckingIn || isLoadingCheckin || isCheckedInToday}
            aria-disabled={isCheckedInToday}
            className={`sm:hidden relative w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 disabled:opacity-70 text-emerald-text ${
              isCheckedInToday ? "cursor-default" : "cursor-pointer"
            }`}
            title={isCheckedInToday ? "Đã điểm danh hôm nay" : "Điểm danh hôm nay"}
            aria-label={isCheckedInToday ? "Đã điểm danh hôm nay" : "Điểm danh hôm nay"}
          >
            {isCheckingIn ? (
              <Loader2 className="w-5 h-5 animate-spin text-emerald-text" />
            ) : isCheckedInToday ? (
              <CheckCircle2 className="w-5 h-5 stroke-[2.2] text-emerald-text" />
            ) : (
              <CalendarCheck className="w-5 h-5 stroke-[2.1] text-emerald-text" />
            )}
          </button>
        }
      >
        <HeaderPillContainer>
          <HeaderPillItem
            active
            layoutId="dashboardHeaderActiveTab"
            icon={<Home className="w-3.5 h-3.5 text-brand-text" />}
            label="Trang chủ"
          />
          <HeaderPillItem
            href="/roadmap"
            icon={<Compass className="w-3.5 h-3.5 text-sub" />}
            label="Lộ trình"
            hideOnSmall
          />
          <HeaderPillItem
            href="/study/listening-speaking"
            icon={<Headphones className="w-3.5 h-3.5 text-sub" />}
            label="Nghe – Nói"
            hideOnMedium
          />
        </HeaderPillContainer>
      </AppTopHeader>

      {/* Main Content Workspace */}
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-5 sm:space-y-6">
        {/* 1. Hero Greeting & Light Metric Strip */}
        <DashboardWidgetErrorBoundary widgetName="Hồ sơ học tập">
          <DashboardHeroGreeting
            user={user}
            userTitle={userTitle}
            xpPercent={xpPercent}
            savedWordsCount={savedWordsCount}
            isLoadingCheckin={isLoadingCheckin || !isMounted}
          />
        </DashboardWidgetErrorBoundary>

        {/* 2. Unboxed Desk Layout (Only Today's Mission stands out on Paper Surface #FFFFFF) */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT COLUMN (7/12): Focal Today's Mission FIRST on Mobile & Desktop */}
          <div className="lg:col-span-7 flex flex-col divide-y divide-[var(--xp-border)]">
            {/* 2.1. Elevated Single Focal Sheet: Today's Lesson */}
            <div className="p-4 sm:p-5 bg-canvas">
              <div className="rounded-2xl bg-surface border border-theme-strong p-4 sm:p-6">
                <DashboardWidgetErrorBoundary widgetName="Lộ trình hôm nay">
                  <DashboardMissionDeck
                    currentTask={effectiveCustomTask}
                    isLoadingPlan={isLoadingPlan || !isMounted}
                    remainingWords={remainingWords}
                    wordsPracticedToday={wordsPracticedToday}
                    studyPlanTargetUrl={studyPlanTargetUrl}
                    activeRoadmapMission={activeRoadmapMission}
                  />
                </DashboardWidgetErrorBoundary>
              </div>
            </div>

            {/* 2.2. Weekly Practice Chart (Flat on Folio Paper) */}
            <div className="px-4 sm:px-6 py-6 sm:py-7 bg-canvas">
              <DashboardWidgetErrorBoundary widgetName="Biểu đồ kỹ năng">
                <DashboardSkillChartCard
                  activeSkillTab={activeSkillTab}
                  setActiveSkillTab={setActiveSkillTab}
                  selectedDayDate={selectedDayDate}
                  onSelectDayDate={setSelectedDayDate}
                  skillWeeklyChartData={skillWeeklyChartData}
                  skillTotalMinutes={skillTotalMinutes}
                  maxSkillMinutes={maxSkillMinutes}
                  targetYPoints={targetYPoints}
                  isLoadingChart={isLoadingChart}
                />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* 2.3. AI Quick Ask (Flat on Folio Paper) */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-canvas">
              <DashboardWidgetErrorBoundary widgetName="AI Tutor">
                <DashboardAiTutorWidget onXpAwarded={handleAiXpAwarded} />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* 2.4. Quick Actions — Desktop Inline */}
            <div
              id="dashboard-quick-actions-inline"
              className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 bg-canvas"
            >
              <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
                <DashboardQuickActionsGrid variant="inline" />
              </DashboardWidgetErrorBoundary>
            </div>
          </div>

          {/* RIGHT COLUMN (5/12): Quiet Hairline Vertical Column */}
          <div className="lg:col-span-5 flex flex-col lg:border-l border-t lg:border-t-0 border-theme divide-y divide-[var(--xp-border)] bg-canvas">
            {/* 2.5. Lightweight Daily Check-in */}
            <div className="px-4 sm:px-6 py-5 sm:py-6">
              <DashboardWidgetErrorBoundary widgetName="Chuỗi Streak">
                <DashboardStreakStudio
                  user={user}
                  isLoadingCheckin={isLoadingCheckin || !isMounted}
                  isCheckedInToday={isCheckedInToday}
                  isCheckingIn={isCheckingIn}
                  weekDays={weekDays}
                  handleCheckIn={handleCheckIn}
                />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* Mobile Tab Switcher: Quests / Leaderboard */}
            <div className="lg:hidden px-4 sm:px-6 py-5 space-y-4">
              <div
                role="group"
                aria-label="Chuyển đổi Nhiệm vụ và Bảng xếp hạng"
                className="flex items-center p-1 rounded-full bg-canvas-subtle border border-theme gap-1 select-none"
              >
                <button
                  type="button"
                  aria-pressed={mobileSideTab === "quests"}
                  onClick={() => setMobileSideTab("quests")}
                  className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    mobileSideTab === "quests"
                      ? "bg-surface text-main"
                      : "text-sub hover:text-main"
                  }`}
                >
                  <Target className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                  <span>Nhiệm vụ</span>
                </button>
                <button
                  type="button"
                  aria-pressed={mobileSideTab === "leaderboard"}
                  onClick={() => setMobileSideTab("leaderboard")}
                  className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    mobileSideTab === "leaderboard"
                      ? "bg-surface text-main"
                      : "text-sub hover:text-main"
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
                  <span>Xếp hạng</span>
                </button>
              </div>

              {mobileSideTab === "quests" ? (
                <DashboardWidgetErrorBoundary widgetName="Nhiệm vụ hôm nay">
                  <DashboardDailyQuestsCard
                    displayChallenges={displayChallenges}
                    isLoadingChallenges={isLoadingChallenges || !isMounted}
                    claimingChallengeId={claimingChallengeId}
                    handleClaimChallenge={handleClaimChallenge}
                  />
                </DashboardWidgetErrorBoundary>
              ) : (
                <DashboardWidgetErrorBoundary widgetName="Bảng xếp hạng">
                  <DashboardLeaderboardCard
                    leaderboardTab={leaderboardTab}
                    setLeaderboardTab={setLeaderboardTab}
                    leaderboardCriterion={leaderboardCriterion}
                    setLeaderboardCriterion={setLeaderboardCriterion}
                    isLoadingLeaderboard={isLoadingLeaderboard || !isMounted}
                    userRankInLeaderboard={userRankInLeaderboard}
                    user={user}
                    topLeaders={topLeaders}
                    pinnedUser={pinnedUser}
                    isUserInTop={isUserInTop}
                  />
                </DashboardWidgetErrorBoundary>
              )}
            </div>

            {/* Desktop Leaderboard */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6">
              <DashboardWidgetErrorBoundary widgetName="Bảng xếp hạng">
                <DashboardLeaderboardCard
                  leaderboardTab={leaderboardTab}
                  setLeaderboardTab={setLeaderboardTab}
                  leaderboardCriterion={leaderboardCriterion}
                  setLeaderboardCriterion={setLeaderboardCriterion}
                  isLoadingLeaderboard={isLoadingLeaderboard || !isMounted}
                  userRankInLeaderboard={userRankInLeaderboard}
                  user={user}
                  topLeaders={topLeaders}
                  pinnedUser={pinnedUser}
                  isUserInTop={isUserInTop}
                />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* Desktop Daily Quests */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1">
              <DashboardWidgetErrorBoundary widgetName="Nhiệm vụ hôm nay">
                <DashboardDailyQuestsCard
                  displayChallenges={displayChallenges}
                  isLoadingChallenges={isLoadingChallenges || !isMounted}
                  claimingChallengeId={claimingChallengeId}
                  handleClaimChallenge={handleClaimChallenge}
                />
              </DashboardWidgetErrorBoundary>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Quick Actions */}
        <div className="!mt-0 lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 border-t border-b border-theme bg-canvas">
          <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
            <DashboardQuickActionsGrid />
          </DashboardWidgetErrorBoundary>
        </div>
      </div>
    </div>
  );
}
