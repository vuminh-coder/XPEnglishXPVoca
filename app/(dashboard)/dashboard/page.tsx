"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Sparkles,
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
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { DashboardWidgetErrorBoundary } from "@/shared/components/feedback/DashboardWidgetErrorBoundary";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";
import { useDashboardLeaderboard } from "@/features/dashboard/hooks/useDashboardLeaderboard";
import { useActiveRoadmapMission } from "@/features/dashboard/hooks/useActiveRoadmapMission";

const DashboardAiTutorWidget = dynamic(
  () =>
    import("@/features/dashboard/components/DashboardAiTutorWidget").then(
      (m) => m.DashboardAiTutorWidget
    ),
  { ssr: false }
);

export default function DashboardPage() {
  const { learned } = useVocabularyStore();
  const [mobileSideTab, setMobileSideTab] = useState<"quests" | "leaderboard">(
    "quests"
  );

  // Single Source of Truth for Dashboard Filters (M06)
  const storeFilters = useDashboardStore((s) => s.filters);

  const {
    user,
    isMounted,
    currentDateKey,
    currentTask,
    isLoadingPlan,
    isCheckedInToday,
    activeDaysInWeek,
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
  const selectedDayIndex: number | null = isMounted
    ? storeFilters.selectedDayIndex
    : 4;
  const leaderboardTab: "week" | "month" = isMounted
    ? storeFilters.leaderboardTab
    : "week";
  const leaderboardCriterion: "time" | "xp" = isMounted
    ? storeFilters.leaderboardCriterion
    : "time";

  const setActiveSkillTab = useCallback((tab: SkillType) => {
    useDashboardStore.getState().setFilter({ activeSkillTab: tab });
  }, []);

  const setSelectedDayIndex: React.Dispatch<
    React.SetStateAction<number | null>
  > = useCallback((action: React.SetStateAction<number | null>) => {
    const prev = useDashboardStore.getState().filters.selectedDayIndex;
    const next = typeof action === "function" ? action(prev) : action;
    useDashboardStore.getState().setFilter({ selectedDayIndex: next });
  }, []);

  const setLeaderboardTab = useCallback((tab: "week" | "month") => {
    useDashboardStore.getState().setFilter({ leaderboardTab: tab });
  }, []);

  const setLeaderboardCriterion = useCallback((criterion: "time" | "xp") => {
    useDashboardStore.getState().setFilter({ leaderboardCriterion: criterion });
  }, []);

  const { isLoadingLeaderboard, userRankInLeaderboard, topLeaders } =
    useDashboardLeaderboard(leaderboardTab, leaderboardCriterion, user);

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
    return skillWeeklyChartData.reduce((acc, curr) => acc + curr.minutes, 0);
  }, [skillWeeklyChartData]);

  const maxSkillMinutes = useMemo(() => {
    const rawMax = Math.max(...skillWeeklyChartData.map((d) => d.minutes), 0);
    return Math.max(60, Math.ceil(rawMax / 15) * 15);
  }, [skillWeeklyChartData]);

  const targetYPoints = useMemo(() => {
    return skillWeeklyChartData.map((d) => {
      const ratio = Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes);
      return 204 - ratio * 164;
    });
  }, [skillWeeklyChartData, maxSkillMinutes]);

  const weekDays = useMemo(() => {
    void currentDateKey;
    const today = new Date();
    const currentDayOfWeek = today.getDay();
    const dayDiff = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + dayDiff);

    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    return labels.map((label, index) => {
      const targetDate = new Date(startOfWeek);
      targetDate.setDate(startOfWeek.getDate() + index);
      const dateStr = getLocalDateString(targetDate);
      const todayStr = getLocalDateString(today);

      let status: "learned" | "missed" | "current" | "pending" = "pending";
      const isPast = dateStr < todayStr;
      const isToday = dateStr === todayStr;
      const hasLearned =
        activeDaysInWeek.includes(dateStr) || (isToday && isCheckedInToday);

      if (hasLearned) {
        status = "learned";
      } else if (isToday) {
        status = "current";
      } else if (isPast) {
        status = "missed";
      } else {
        status = "pending";
      }

      return { day: label, status, dateStr };
    });
  }, [activeDaysInWeek, isCheckedInToday, currentDateKey]);

  const savedWordsCount = useMemo(() => {
    if (!isMounted || !user) return user?.wordsLearned || 0;
    const count = learned.filter(
      (item) =>
        (item.userId === user.id || item.userId === "local_user") &&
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
      className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none pb-24 md:pb-12"
      suppressHydrationWarning
    >
      {/* 0. TOP ACTION & NAVIGATION HEADER BAR — Mobile/Tablet only (Desktop uses the left Sidebar + in-page CTAs) */}
      <AppTopHeader
        className="lg:hidden"
        rightDesktopContent={
          <div className="flex items-center gap-2">
            {/* Tonal Secondary Action per AGENTS.md Rule #18 so BẮT ĐẦU NGAY is the sole Primary CTA (M11); check-in lives solely in DashboardStreakStudio on Tablet to avoid duplicate CTAs */}
            <Link
              href="/study/dictation"
              className="h-9 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0059bb] dark:text-sky-300 border border-blue-200/80 dark:border-slate-700 text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0 font-display focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
              <span>Luyện Bài Mới</span>
            </Link>
          </div>
        }
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={isCheckingIn || isLoadingCheckin}
            className={`sm:hidden relative w-10 h-10 rounded-full bg-transparent hover:bg-transparent border-0 shadow-none flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              isCheckedInToday
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-emerald-700 dark:text-emerald-400"
            }`}
            title={
              isCheckedInToday
                ? "Đã điểm danh hôm nay"
                : "Điểm danh ngay (+15 XP, +20 Vàng)"
            }
            aria-label={
              isCheckedInToday
                ? "Đã điểm danh hôm nay"
                : "Điểm danh ngay (+15 XP, +20 Vàng)"
            }
          >
            {isCheckingIn ? (
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600 dark:text-emerald-400" />
            ) : isCheckedInToday ? (
              <CheckCircle2 className="w-5 h-5 stroke-[2.4] text-emerald-600 dark:text-emerald-400" />
            ) : (
              <>
                <CalendarCheck className="w-5 h-5 stroke-[2.2] text-emerald-700 dark:text-emerald-400" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 animate-pulse motion-reduce:animate-none" />
              </>
            )}
          </button>
        }
      >
        <HeaderPillContainer>
          <HeaderPillItem
            active
            layoutId="dashboardHeaderActiveTab"
            icon={<Home className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />}
            label="Trang chủ"
          />
          <HeaderPillItem
            href="/roadmap"
            icon={<Compass className="w-3.5 h-3.5 text-amber-500" />}
            label="Lộ trình"
            hideOnSmall
          />
          <HeaderPillItem
            href="/study/dictation"
            icon={<Headphones className="w-3.5 h-3.5 text-indigo-500" />}
            label="Dictation"
            hideOnMedium
          />
        </HeaderPillContainer>
      </AppTopHeader>

      {/* MAIN DASHBOARD CANVAS WITH STAGGERED ENTRANCE */}
      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7 pb-24 sm:pb-16 space-y-5 sm:space-y-6">
        {/* 1. HERO PROFILE GREETING & 4 MICRO-METRIC CARDS (Kept intact above fold) */}
        <DashboardWidgetErrorBoundary widgetName="Hồ sơ học tập">
          <DashboardHeroGreeting
            user={user}
            userTitle={userTitle}
            xpPercent={xpPercent}
            savedWordsCount={savedWordsCount}
            isLoadingCheckin={isLoadingCheckin || !isMounted}
          />
        </DashboardWidgetErrorBoundary>

        {/* 2. READING-STYLE 2-COLUMN UNBOXED STUDIO SPLIT (Fixed 7/12 & 5/12 widths, semantic tinted bands + hairline dividers) */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* ─── LEFT COLUMN (7/12): OPEN FLOW TINTED BANDS SEPARATED BY HORIZONTAL LINES ─── */}
          <div className="lg:col-span-7 flex flex-col divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {/* 2.1. Today's Mission (Soft Royal Blue Brand Wash) */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[#eaf2ff] via-[#f4f8ff] to-[#ecf3ff] dark:from-[#0c1e3e]/80 dark:via-[#0e1930]/75 dark:to-[#102247]/70">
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

            {/* 2.2. Per-Skill 5-Tab Practice Chart (Warm Paper Breathable Zone) */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-[#fffefb] dark:bg-slate-950/75">
              <DashboardWidgetErrorBoundary widgetName="Biểu đồ kỹ năng">
                <DashboardSkillChartCard
                  activeSkillTab={activeSkillTab}
                  setActiveSkillTab={setActiveSkillTab}
                  selectedDayIndex={selectedDayIndex}
                  setSelectedDayIndex={setSelectedDayIndex}
                  skillWeeklyChartData={skillWeeklyChartData}
                  skillTotalMinutes={skillTotalMinutes}
                  maxSkillMinutes={maxSkillMinutes}
                  targetYPoints={targetYPoints}
                  isLoadingChart={isLoadingChart}
                />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* 2.3. AI Tutor Workspace (Soft AI Violet/Lavender Wash) */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[#f4effe] via-[#f8f5ff] to-[#f6f1ff] dark:from-violet-950/35 dark:via-purple-950/20 dark:to-slate-950/65">
              <DashboardWidgetErrorBoundary widgetName="AI Tutor">
                <DashboardAiTutorWidget onXpAwarded={handleAiXpAwarded} />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* 2.4. Quick Action Tiles — Desktop inline 2x2 (Warm Paper so Slate Tonal Tiles Pop) */}
            <div
              id="dashboard-quick-actions-inline"
              className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 bg-[#fffefb] dark:bg-slate-950/75"
            >
              <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
                <DashboardQuickActionsGrid variant="inline" />
              </DashboardWidgetErrorBoundary>
            </div>
          </div>

          {/* ─── RIGHT COLUMN (5/12): READING-STYLE VERTICAL DIVIDER + SEMANTIC TINTED BANDS ─── */}
          <div className="lg:col-span-5 flex flex-col lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {/* 2.5. Streak Attendance Studio (Warm Amber / Flame Wash) */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[#fff5e6] via-[#fffaf0] to-[#fff3df] dark:from-amber-950/30 dark:via-orange-950/15 dark:to-slate-950/65">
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

            {/* Mobile Tab Switcher & Pane for Quests & Leaderboard (< lg) */}
            <div
              className={`lg:hidden px-4 sm:px-6 py-5 space-y-4 transition-colors duration-200 ${
                mobileSideTab === "quests"
                  ? "bg-gradient-to-br from-[#edfcf4] via-[#f4fdf8] to-[#ebfbf2] dark:from-emerald-950/25 dark:via-teal-950/15 dark:to-slate-950/65"
                  : "bg-gradient-to-b from-[#f3f6fc] via-[#f7f9fd] to-[#f1f5fb] dark:from-slate-900/75 dark:via-slate-900/55 dark:to-indigo-950/25"
              }`}
            >
              <div
                role="group"
                aria-label="Chuyển đổi Nhiệm vụ và Bảng xếp hạng"
                className="flex items-center p-1 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 gap-1 select-none"
              >
                <button
                  type="button"
                  aria-pressed={mobileSideTab === "quests"}
                  onClick={() => setMobileSideTab("quests")}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                    mobileSideTab === "quests"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-extrabold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Target className="w-3.5 h-3.5 text-[#0059bb]" />
                  <span>Nhiệm vụ hôm nay</span>
                </button>
                <button
                  type="button"
                  aria-pressed={mobileSideTab === "leaderboard"}
                  onClick={() => setMobileSideTab("leaderboard")}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                    mobileSideTab === "leaderboard"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-extrabold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>Bảng xếp hạng</span>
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
                  />
                </DashboardWidgetErrorBoundary>
              )}
            </div>

            {/* Desktop (>= lg): Cool Podium Mist Leaderboard Band */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-b from-[#f3f6fc] via-[#f7f9fd] to-[#f1f5fb] dark:from-slate-900/75 dark:via-slate-900/55 dark:to-indigo-950/25">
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
                />
              </DashboardWidgetErrorBoundary>
            </div>

            {/* Desktop (>= lg): Soft Emerald / Mint Daily Quests Band */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 bg-gradient-to-br from-[#edfcf4] via-[#f4fdf8] to-[#ebfbf2] dark:from-emerald-950/25 dark:via-teal-950/15 dark:to-slate-950/65">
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

        {/* 3. FULL-WIDTH QUICK ACTION TILES — Mobile/Tablet only */}
        <div className="!mt-0 lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 border-t border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fffefb] dark:bg-slate-950/75">
          <DashboardWidgetErrorBoundary widgetName="Truy cập nhanh">
            <DashboardQuickActionsGrid />
          </DashboardWidgetErrorBoundary>
        </div>
      </PageEntranceWrapper>
    </div>
  );
}
