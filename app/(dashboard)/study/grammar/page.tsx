"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { AiSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  useGrammarCatalog,
  GrammarStudioToolbar,
  GrammarTopicGrid,
} from "@/features/grammar";

export default function GrammarCatalogPage() {
  const {
    hasMounted,
    showCardProgress,
    isHeaderStatsLoading,
    activeLevel,
    selectCategoryView,
    buildCategoryHref,
    searchQuery,
    setSearchQuery,
    counts,
    stats,
    orderedCategories,
    overviewStates,
    canShowSection,
    staggerOffsets,
    retryCategory,
    loadMoreGrammarCategory,
    singleViewState,
    retrySingleView,
    getTopicStatus,
    handleSelectLevelTab,
    nextRecommendedTopic,
    refreshCatalog,
  } = useGrammarCatalog();

  return (
    <div className="min-h-full bg-canvas text-main flex flex-col">
      {/* Mobile-only Global Navigation Header (search lives inline cleanly in GrammarStudioToolbar) */}
      <AppTopHeader
        className="lg:hidden"
        hideMobileSearch={true}
        leftContent={
          <span className="sm:hidden text-sm font-bold text-main tracking-tight">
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
      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-24 md:pb-16 space-y-5">
        {/* Editorial Title Header + Inline Progress + Single Primary CTA */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                Cẩm Nang Ngữ Pháp
              </h1>
              {isHeaderStatsLoading ? (
                <span aria-busy="true" className="inline-flex">
                  <ShimmerText className="h-4 w-24 rounded" />
                </span>
              ) : (
                <span className="text-xs font-medium text-sub tabular-nums animate-section-reveal">
                  {stats.completed}/{stats.total} đã thuộc
                  {stats.accuracy > 0 ? ` · TB ${stats.accuracy}%` : ""}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-sub mt-1">
              60 chuyên đề TOEIC trọng tâm — công thức ngắn gọn, lỗi hay sai và luyện tập phản xạ cùng AI Tutor.
            </p>
          </div>

          {nextRecommendedTopic && (
            <Link
              href={`/study/grammar/${nextRecommendedTopic.id}`}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span className="truncate max-w-[13.125rem] sm:max-w-[16.25rem]">
                Tiếp tục: {nextRecommendedTopic.name}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          )}
        </header>

        {/* Underline Filter Tabs (5 tabs) + Bordered Inline Search + Refresh */}
        <GrammarStudioToolbar
          activeLevel={activeLevel}
          onSelectLevel={handleSelectLevelTab}
          counts={counts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={refreshCatalog}
        />

        {/* Top-Down Category Carousels (max 8/section + Xem tất cả) or Filtered Full Grid */}
        <GrammarTopicGrid
          hasMounted={hasMounted}
          showCardProgress={showCardProgress}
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
          onSelectAllOverview={() => {
            setSearchQuery("");
            handleSelectLevelTab("all");
          }}
          onSelectCategoryView={(slug) => selectCategoryView(slug)}
          buildCategoryHref={buildCategoryHref}
          categories={orderedCategories}
          overviewStates={overviewStates}
          canShowSection={canShowSection}
          staggerOffsets={staggerOffsets}
          onRetryCategory={retryCategory}
          onLoadMoreCategory={loadMoreGrammarCategory}
          singleViewState={singleViewState}
          onRetrySingleView={retrySingleView}
          getTopicStatus={getTopicStatus}
        />
      </main>
    </div>
  );
}
