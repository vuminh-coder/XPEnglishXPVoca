"use client";

import React, { useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Headphones,
  Home,
  Compass,
  CheckCircle2,
  Loader2,
  CalendarCheck,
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
import { DashboardAiTutorWidget } from "@/features/dashboard/components/DashboardAiTutorWidget";
import { DashboardFrame } from "@/features/dashboard/components/DashboardFrame";
import { topDown } from "@/shared/lib/topDown";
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

export default function DashboardPage() {
  const { learned } = useVocabularyStore();

  const storeFilters = useDashboardStore((s) => s.filters);

  const {
    user,
    isMounted,
    currentDateKey,
    currentTask,
    isLoadingHero,
    isLoadingPlan,
    wordsPracticedTodayServer,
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

  const canLoadLeaderboard =
    isMounted && !isLoadingHero && !isLoadingPlan && !isLoadingCheckin && !isLoadingChart;

  const {
    isLoadingLeaderboard,
    userRankInLeaderboard,
    topLeaders,
    pinnedUser,
    isUserInTop,
  } = useDashboardLeaderboard(
    leaderboardTab,
    leaderboardCriterion,
    user,
    canLoadLeaderboard
  );

  const { activeRoadmapMission, effectiveCustomTask, studyPlanTargetUrl } =
    useActiveRoadmapMission(
      user?.id,
      isMounted,
      chartDataVersion,
      currentTask,
      !isLoadingHero
    );

  const wordsPracticedToday = useMemo(() => {
    if (!isMounted || !user) return 0;
    const localCount = learned.filter((item) => {
      return (
        item.userId === user.id &&
        item.lastPracticed &&
        getLocalDateString(new Date(item.lastPracticed)) === currentDateKey
      );
    }).length;
    return Math.max(localCount, wordsPracticedTodayServer);
  }, [isMounted, learned, user, currentDateKey, wordsPracticedTodayServer]);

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

  // Strict top-to-bottom render gate: lower boxes stay in skeleton until every box above settles
  const show = topDown([
    !isMounted || isLoadingHero, // 0: Hero Greeting
    !isMounted || isLoadingPlan, // 1: Today's Mission
    !isMounted || isLoadingChart, // 2: Skill Chart & AI Tutor
    !isMounted || isLoadingCheckin, // 3: Streak Studio
    !isMounted || isLoadingLeaderboard, // 4: Leaderboard
    !isMounted || isLoadingChallenges, // 5: Daily Quests & Quick Actions
  ]);

  return (
    <DashboardFrame
      header={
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
      }
      hero={
        <DashboardWidgetErrorBoundary widgetName="Hồ sơ học tập">
          <DashboardHeroGreeting
            user={user}
            userTitle={userTitle}
            xpPercent={xpPercent}
            savedWordsCount={savedWordsCount}
            isLoading={!show(0)}
          />
        </DashboardWidgetErrorBoundary>
      }
      mission={
        <DashboardWidgetErrorBoundary widgetName="Lộ trình hôm nay">
          <DashboardMissionDeck
            currentTask={effectiveCustomTask}
            isLoadingPlan={!show(1)}
            remainingWords={remainingWords}
            wordsPracticedToday={wordsPracticedToday}
            studyPlanTargetUrl={studyPlanTargetUrl}
            activeRoadmapMission={activeRoadmapMission}
          />
        </DashboardWidgetErrorBoundary>
      }
      skillChart={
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
            isLoadingChart={!show(2)}
          />
        </DashboardWidgetErrorBoundary>
      }
      aiTutor={
        <DashboardWidgetErrorBoundary widgetName="AI Tutor">
          <DashboardAiTutorWidget
            isLoading={!show(2)}
            onXpAwarded={handleAiXpAwarded}
          />
        </DashboardWidgetErrorBoundary>
      }
      quickActionsInline={
        <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
          <DashboardQuickActionsGrid variant="inline" isLoading={!show(5)} />
        </DashboardWidgetErrorBoundary>
      }
      streak={
        <DashboardWidgetErrorBoundary widgetName="Chuỗi Streak">
          <DashboardStreakStudio
            user={user}
            isLoadingCheckin={!show(3)}
            isCheckedInToday={isCheckedInToday}
            isCheckingIn={isCheckingIn}
            weekDays={weekDays}
            handleCheckIn={handleCheckIn}
          />
        </DashboardWidgetErrorBoundary>
      }
      leaderboard={
        <DashboardWidgetErrorBoundary widgetName="Bảng xếp hạng">
          <DashboardLeaderboardCard
            leaderboardTab={leaderboardTab}
            setLeaderboardTab={setLeaderboardTab}
            leaderboardCriterion={leaderboardCriterion}
            setLeaderboardCriterion={setLeaderboardCriterion}
            isLoadingLeaderboard={!show(4)}
            userRankInLeaderboard={userRankInLeaderboard}
            user={user}
            topLeaders={topLeaders}
            pinnedUser={pinnedUser}
            isUserInTop={isUserInTop}
          />
        </DashboardWidgetErrorBoundary>
      }
      dailyQuests={
        <DashboardWidgetErrorBoundary widgetName="Nhiệm vụ hôm nay">
          <DashboardDailyQuestsCard
            displayChallenges={displayChallenges}
            isLoadingChallenges={!show(5)}
            claimingChallengeId={claimingChallengeId}
            handleClaimChallenge={handleClaimChallenge}
          />
        </DashboardWidgetErrorBoundary>
      }
      quickActionsMobile={
        <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
          <DashboardQuickActionsGrid isLoading={!show(5)} />
        </DashboardWidgetErrorBoundary>
      }
    />
  );
}
