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
    <header className="border-b border-slate-200/80 dark:border-slate-800 space-y-4">
      {/* Top Breadcrumb (Desktop) + Ambience Controls */}
      <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/study/grammar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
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
            <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap text-xs font-semibold text-slate-500 dark:text-slate-400">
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

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-tight">
              {topic.name}
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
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
              className="h-9 px-3.5 rounded-lg bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-[#0059bb]/40 dark:hover:border-sky-500/40 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loadingExercises ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0059bb] dark:text-sky-400" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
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
          className={`pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none border-b-2 -mb-px ${
            activeTab === "lesson"
              ? "border-[#0059bb] dark:border-sky-400 text-slate-900 dark:text-white font-bold"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
          }`}
        >
          Lý thuyết trọng tâm
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "practice"}
          onClick={() => onTabChange("practice")}
          className={`pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none inline-flex items-center gap-1.5 border-b-2 -mb-px ${
            activeTab === "practice"
              ? "border-[#0059bb] dark:border-sky-400 text-slate-900 dark:text-white font-bold"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
          }`}
        >
          <span>Luyện tập trắc nghiệm</span>
          <span
            className={`text-[11px] tabular-nums ${
              activeTab === "practice"
                ? "text-[#0059bb] dark:text-sky-400 font-bold"
                : "text-slate-400 dark:text-slate-500 font-medium"
            }`}
          >
            {exerciseCount > 0 ? exerciseCount : 5}
          </span>
        </button>
      </nav>
    </header>
  );
}
