"use client";

import React, { useState } from "react";
import { Target, Trophy } from "lucide-react";

export interface DashboardFrameProps {
  header: React.ReactNode;
  hero: React.ReactNode;
  mission: React.ReactNode;
  skillChart: React.ReactNode;
  aiTutor: React.ReactNode;
  quickActionsInline: React.ReactNode;
  quickActionsMobile: React.ReactNode;
  streak: React.ReactNode;
  leaderboard: React.ReactNode;
  dailyQuests: React.ReactNode;
}

/**
 * Shared structural frame for both `/dashboard` and `/dashboard/loading`.
 * Outer borders, hairline column dividers, elevated focal mission card border, and responsive
 * mobile switcher mount immediately from frame 0 while inner slots hydrate progressively top-to-bottom.
 */
export function DashboardFrame({
  header,
  hero,
  mission,
  skillChart,
  aiTutor,
  quickActionsInline,
  quickActionsMobile,
  streak,
  leaderboard,
  dailyQuests,
}: DashboardFrameProps) {
  const [mobileSideTab, setMobileSideTab] = useState<"quests" | "leaderboard">("quests");

  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12"
      suppressHydrationWarning
    >
      {header}

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-5 sm:space-y-6">
        {/* 1. Hero Greeting & Light Metric Strip */}
        <section aria-label="Tổng quan học viên">{hero}</section>

        {/* 2. Unboxed Desk Layout (Borders & hairline dividers present from frame 0) */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT COLUMN (7/12) */}
          <div className="lg:col-span-7 flex flex-col divide-y divide-[var(--xp-border)]">
            {/* Elevated Single Focal Sheet: Today's Lesson */}
            <div className="p-4 sm:p-5 bg-canvas">
              <div className="rounded-2xl bg-surface border border-theme-strong p-4 sm:p-6 min-h-[11.25rem]">
                {mission}
              </div>
            </div>

            {/* Weekly Practice Chart */}
            <div className="px-4 sm:px-6 py-6 sm:py-7 bg-canvas">{skillChart}</div>

            {/* AI Quick Ask */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 bg-canvas">{aiTutor}</div>

            {/* Quick Actions — Desktop Inline */}
            <div
              id="dashboard-quick-actions-inline"
              className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 bg-canvas"
            >
              {quickActionsInline}
            </div>
          </div>

          {/* RIGHT COLUMN (5/12) */}
          <div className="lg:col-span-5 flex flex-col lg:border-l border-t lg:border-t-0 border-theme divide-y divide-[var(--xp-border)] bg-canvas">
            {/* Daily Check-in */}
            <div className="px-4 sm:px-6 py-5 sm:py-6">{streak}</div>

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

              {mobileSideTab === "quests" ? dailyQuests : leaderboard}
            </div>

            {/* Desktop Leaderboard */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6">{leaderboard}</div>

            {/* Desktop Daily Quests */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1">
              {dailyQuests}
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Quick Actions */}
        <div className="!mt-0 lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 border-t border-b border-theme bg-canvas">
          {quickActionsMobile}
        </div>
      </div>
    </div>
  );
}
