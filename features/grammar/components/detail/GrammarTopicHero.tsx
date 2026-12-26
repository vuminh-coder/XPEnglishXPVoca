"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { GrammarTopic, GrammarLesson } from "../../types/grammarTypes";
import { getGrammarTopicIcon } from "../GrammarTopicIcon";

export interface GrammarTopicHeroProps {
  topic: GrammarTopic;
  lesson?: GrammarLesson | null;
  activeTab: "lesson" | "practice";
  onTabChange: (tab: "lesson" | "practice") => void;
  onGenerateExercises: () => void;
  loadingExercises: boolean;
  exerciseCount: number;
  topicStatus?: {
    completed: boolean;
    score?: number;
  };
  rightSlot?: React.ReactNode;
}

const LEVEL_META: Record<
  GrammarTopic["level"],
  { label: string; cefr: string }
> = {
  basic: { label: "Nền tảng 500+", cefr: "A1 – A2" },
  intermediate: { label: "Bứt phá 750+", cefr: "B1 – B2" },
  advanced: { label: "Chinh phục 900+", cefr: "C1" },
};

export function GrammarTopicHero({
  topic,
  activeTab,
  onTabChange,
  onGenerateExercises,
  loadingExercises,
  exerciseCount,
  topicStatus,
  rightSlot,
}: GrammarTopicHeroProps) {
  const levelMeta = LEVEL_META[topic.level];

  return (
    <header className="border-b border-theme space-y-4">
      {/* Top Breadcrumb (Desktop) + Ambience Controls */}
      <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/study/grammar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sub hover:text-brand-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kho ngữ pháp</span>
        </Link>

        {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
      </div>

      {/* Main Editorial Title & Optional Practice Regenerate Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            data-testid="grammar-hero-icon"
            className="shrink-0 mt-1"
            aria-hidden="true"
          >
            {getGrammarTopicIcon(topic.id, "w-9 h-9 sm:w-10 sm:h-10")}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs font-semibold text-sub">
              <span className="whitespace-nowrap">{levelMeta.cefr}</span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <span>{levelMeta.label}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true">·</span>
                <span>{topic.focus}</span>
              </span>
              {topicStatus?.completed && (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-emerald-700 dark:text-emerald-300 font-bold tabular-nums">
                  <span aria-hidden="true">·</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Đã thuộc {topicStatus.score ? `(${topicStatus.score}%)` : ""}</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-main font-display tracking-tight leading-tight">
              {topic.name}
            </h1>

            <p className="text-xs sm:text-sm text-sub leading-relaxed max-w-2xl">
              <span className="font-semibold text-main">
                {topic.nameEn}
              </span>
              {topic.desc ? ` — ${topic.desc}` : ""}
            </p>
          </div>
        </div>

        {/* Optional Secondary Action when in Practice mode (Single Primary CTA lives in Right Dock) */}
        {activeTab === "practice" && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onGenerateExercises}
              disabled={loadingExercises}
              className="h-10 sm:h-9 px-4 rounded-full bg-surface-input border border-theme text-main hover:bg-surface-hover hover:border-brand/40 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loadingExercises ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-text" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 text-brand-text" />
              )}
              <span>Tạo bộ đề mới</span>
            </button>
          </div>
        )}
      </div>

      {/* Always-Visible Underline Tabs across Mobile & Desktop */}
      <nav
        role="tablist"
        aria-label="Chế độ học chuyên đề"
        className="flex items-center gap-6 overflow-x-auto no-scrollbar pt-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "lesson"}
          onClick={() => onTabChange("lesson")}
          className={`min-h-[44px] sm:min-h-0 pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none inline-flex items-center border-b-2 -mb-px ${
            activeTab === "lesson"
              ? "border-brand text-main font-bold"
              : "border-transparent text-sub hover:text-main font-semibold"
          }`}
        >
          Lý thuyết trọng tâm
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "practice"}
          onClick={() => onTabChange("practice")}
          className={`min-h-[44px] sm:min-h-0 pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none inline-flex items-center gap-1.5 border-b-2 -mb-px ${
            activeTab === "practice"
              ? "border-brand text-main font-bold"
              : "border-transparent text-sub hover:text-main font-semibold"
          }`}
        >
          <span>Luyện tập trắc nghiệm</span>
          <span
            className={`text-[0.6875rem] tabular-nums ${
              activeTab === "practice"
                ? "text-brand-text font-bold"
                : "text-muted-theme font-medium"
            }`}
          >
            {exerciseCount > 0 ? exerciseCount : 5}
          </span>
        </button>
      </nav>
    </header>
  );
}
