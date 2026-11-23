"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { AiSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";
import {
  useGrammarCatalog,
  GrammarStudioToolbar,
  GrammarTopicGrid,
} from "@/features/grammar";

export default function GrammarCatalogPage() {
  const {
    activeLevel,
    searchQuery,
    setSearchQuery,
    filteredTopics,
    counts,
    stats,
    getTopicStatus,
    isSwitchingCategory,
    handleSelectLevelTab,
    allBasicTopics,
    allIntermediateTopics,
    allAdvancedTopics,
    displayedBasicTopics,
    displayedIntermediateTopics,
    displayedAdvancedTopics,
    handleShuffleBasic,
    handleShuffleIntermediate,
    handleShuffleAdvanced,
    isShufflingBasic,
    isShufflingIntermediate,
    isShufflingAdvanced,
    nextRecommendedTopic,
  } = useGrammarCatalog();

  const quizScores = useGrammarProgressStore((s) => s.quizScores);

  const getCardStatus = (topicId: string) => {
    const status = getTopicStatus(topicId);
    const scoreRecord = quizScores[topicId];
    return {
      completed: status === "completed",
      inProgress: status === "in_progress",
      score: scoreRecord?.percent,
    };
  };

  return (
    <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Mobile-only Global Navigation & Search Header */}
      <AppTopHeader
        className="lg:hidden"
        leftContent={
          <span className="sm:hidden text-sm font-bold text-slate-900 dark:text-white tracking-tight">
            Ngữ pháp AI
          </span>
        }
        searchProps={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Tìm thì, câu bị động, từ nối...",
          onClear: () => setSearchQuery(""),
        }}
      >
        <AiSuiteNavTabs />
      </AppTopHeader>

      {/* Main Centered Unboxed Editorial Catalog Workspace */}
      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-5">
        {/* Editorial Title Header + Inline Progress + Single Primary CTA */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                Cẩm Nang Ngữ Pháp
              </h1>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {stats.completed}/{stats.total} đã thuộc
                {stats.accuracy > 0 ? ` · TB ${stats.accuracy}%` : ""}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              60 chuyên đề TOEIC trọng tâm — công thức ngắn gọn, lỗi hay sai và luyện tập phản xạ cùng AI Tutor.
            </p>
          </div>

          {nextRecommendedTopic && (
            <Link
              href={`/study/grammar/${nextRecommendedTopic.id}`}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span className="truncate max-w-[210px] sm:max-w-[260px]">
                Tiếp tục: {nextRecommendedTopic.name}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          )}
        </header>

        {/* Underline Filter Tabs (5 tabs) + Bordered Inline Search */}
        <GrammarStudioToolbar
          activeLevel={activeLevel}
          onSelectLevel={handleSelectLevelTab}
          counts={counts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Unboxed 5-Column Editorial Topic Grid */}
        <GrammarTopicGrid
          activeLevel={activeLevel}
          searchQuery={searchQuery}
          onClearSearch={() => {
            setSearchQuery("");
            if (activeLevel === "completed") handleSelectLevelTab("all");
          }}
          onSelectBasicTab={() => {
            setSearchQuery("");
            handleSelectLevelTab("basic");
          }}
          onSelectLevel={(lvl) => {
            setSearchQuery("");
            handleSelectLevelTab(lvl);
          }}
          filteredTopics={filteredTopics}
          displayedBasicTopics={displayedBasicTopics}
          displayedIntermediateTopics={displayedIntermediateTopics}
          displayedAdvancedTopics={displayedAdvancedTopics}
          allBasicCount={allBasicTopics.length}
          allIntermediateCount={allIntermediateTopics.length}
          allAdvancedCount={allAdvancedTopics.length}
          isShufflingBasic={isShufflingBasic}
          isShufflingIntermediate={isShufflingIntermediate}
          isShufflingAdvanced={isShufflingAdvanced}
          onShuffleBasic={handleShuffleBasic}
          onShuffleIntermediate={handleShuffleIntermediate}
          onShuffleAdvanced={handleShuffleAdvanced}
          getTopicStatus={getCardStatus}
          isSwitchingCategory={isSwitchingCategory}
        />
      </main>
    </div>
  );
}
