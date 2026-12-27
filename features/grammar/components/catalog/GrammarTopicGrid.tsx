"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RotateCcw, SearchX, Sparkles } from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  EditorialCarouselRow,
  EDITORIAL_GRID_5_CLASS,
} from "@/features/listening/components/EditorialMediaCatalog";
import {
  GRAMMAR_CATEGORY_META,
  GRAMMAR_SECTION_PAGE_SIZE,
  GrammarCategorySummary,
  GrammarTopicCatalogCard,
} from "@/features/grammar/data/grammarCatalogTaxonomy";
import { GrammarTopicCard, GrammarTopicCardShimmer } from "./GrammarTopicCard";
import {
  GrammarCategorySectionSkeleton,
  GrammarRowsSkeleton,
  GrammarSectionCardsSkeleton,
} from "../skeletons/GrammarRowsSkeleton";
import type { GrammarFilterLevel } from "../../hooks/useGrammarCatalog";

export interface GrammarCategoryFetchState {
  status: "loading" | "success" | "error";
  items: GrammarTopicCatalogCard[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

export interface GrammarTopicGridProps {
  hasMounted: boolean;
  showCardProgress: boolean;
  activeLevel: GrammarFilterLevel;
  searchQuery: string;
  onClearSearch: () => void;
  onSelectBasicTab: () => void;
  onSelectAllOverview: () => void;
  onSelectCategoryView: (slug: "basic" | "intermediate" | "advanced") => void;
  buildCategoryHref: (slug: GrammarFilterLevel) => string;
  categories: GrammarCategorySummary[];
  overviewStates: Record<string, GrammarCategoryFetchState>;
  canShowSection: (index: number) => boolean;
  staggerOffsets: number[];
  onRetryCategory: (slug: "basic" | "intermediate" | "advanced") => void;
  onLoadMoreCategory?: (
    slug: "basic" | "intermediate" | "advanced",
    forceRetry?: boolean,
    snapshot?: GrammarCategoryFetchState
  ) => void;
  singleViewState: GrammarCategoryFetchState;
  onRetrySingleView: () => void;
  getTopicStatus: (id: string) => {
    completed: boolean;
    inProgress: boolean;
    score?: number;
  };
  isSwitchingCategory?: boolean;
}

const LEVEL_SECTION_TITLES: Record<GrammarFilterLevel, string> = {
  all: "Tất cả chủ điểm ngữ pháp",
  basic: "Nền tảng cốt lõi (A1 – A2)",
  intermediate: "Tăng tốc & Bứt phá (B1 – B2)",
  advanced: "Chinh phục 900+ & Học thuật (C1)",
  completed: "Chủ điểm đã thuộc",
};

export function GrammarTopicGrid({
  hasMounted,
  showCardProgress,
  activeLevel,
  searchQuery,
  onClearSearch,
  onSelectBasicTab,
  onSelectAllOverview,
  onSelectCategoryView,
  buildCategoryHref,
  categories,
  overviewStates,
  canShowSection,
  staggerOffsets,
  onRetryCategory,
  onLoadMoreCategory,
  singleViewState,
  onRetrySingleView,
  getTopicStatus,
  isSwitchingCategory = false,
}: GrammarTopicGridProps) {
  const trimmedQuery = searchQuery.trim();
  const isFilteredView = Boolean(trimmedQuery) || activeLevel !== "all";

  if (!hasMounted) {
    return <GrammarRowsSkeleton />;
  }

  if (isFilteredView) {
    const headingText = trimmedQuery
      ? `Kết quả cho “${trimmedQuery}”`
      : LEVEL_SECTION_TITLES[activeLevel];
    const showBackLink = activeLevel !== "all" && !trimmedQuery;

    if (isSwitchingCategory || singleViewState.status === "loading") {
      return (
        <section aria-busy="true" className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-2.5 flex-wrap">
              {showBackLink && (
                <Link
                  href="/study/grammar"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      onSelectAllOverview();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-theme bg-surface text-xs font-semibold text-sub hover:text-main hover:border-brand/50 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tất cả chuyên đề</span>
                </Link>
              )}
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight">
                {headingText}
              </h2>
              <ShimmerText className="h-3.5 w-16 rounded" />
            </div>
          </div>

          <GrammarSectionCardsSkeleton rows={10} layout="grid" />
        </section>
      );
    }

    if (singleViewState.status === "error") {
      return (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight">
              {headingText}
            </h2>
          </div>

          <div
            role="alert"
            className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-medium">
                {singleViewState.error || "Chưa tải được danh sách chuyên đề này. Hãy thử lại."}
              </p>
            </div>
            <button
              type="button"
              onClick={onRetrySingleView}
              className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        </section>
      );
    }

    const filteredTopics = singleViewState.items;

    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-2.5 flex-wrap">
            {showBackLink && (
              <Link
                href="/study/grammar"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onSelectAllOverview();
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-theme bg-surface text-xs font-semibold text-sub hover:text-main hover:border-brand/50 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tất cả chuyên đề</span>
              </Link>
            )}
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight">
              {headingText}
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {singleViewState.total} chủ điểm
            </span>
          </div>

          {trimmedQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              className="min-h-[2.5rem] sm:min-h-[2rem] px-4 rounded-full bg-surface-input border border-theme text-xs font-semibold text-main hover:bg-surface hover:border-brand/40 cursor-pointer transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {filteredTopics.length === 0 ? (
          <div className="py-14 text-center max-w-md mx-auto space-y-3">
            <div className="w-11 h-11 rounded-xl bg-surface-hover border border-theme flex items-center justify-center mx-auto text-sub">
              {activeLevel === "completed" && !trimmedQuery ? (
                <Sparkles className="w-5 h-5 text-brand-text" />
              ) : (
                <SearchX className="w-5 h-5" />
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-main">
              {activeLevel === "completed" && !trimmedQuery
                ? "Chưa có chủ điểm nào được đánh dấu đã thuộc"
                : "Không tìm thấy chủ điểm phù hợp"}
            </h3>
            <p className="text-xs sm:text-sm text-sub leading-relaxed">
              {activeLevel === "completed" && !trimmedQuery
                ? "Hoàn thành bài luyện tập 5 câu với điểm từ 60% trở lên để lưu tiến độ làm chủ tại đây."
                : "Thử tìm với từ khóa ngắn hơn (ví dụ: Present, Bị động, Đảo ngữ) hoặc xóa bộ lọc hiện tại."}
            </p>
            <div className="pt-1">
              {activeLevel === "completed" && !trimmedQuery ? (
                <button
                  type="button"
                  onClick={onSelectBasicTab}
                  className="h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                >
                  Khám phá Nền tảng 500+
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="h-10 px-5 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold text-main hover:bg-surface hover:border-brand/40 cursor-pointer transition-colors"
                >
                  Xem lại tất cả chủ điểm
                </button>
              )}
            </div>
          </div>
        ) : (
          <div
            key={`grammar-filtered-${activeLevel}-${trimmedQuery}`}
            data-grammar-grid="filtered"
            className={`${EDITORIAL_GRID_5_CLASS} animate-section-reveal`}
          >
            {filteredTopics.map((topic, idx) => (
              <GrammarTopicCard
                key={topic.id}
                topic={topic}
                index={idx}
                showProgress={showCardProgress}
                status={getTopicStatus(topic.id)}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div key="grammar-carousels" className="space-y-7">
      {categories.map((cat, idx) => {
        const meta = GRAMMAR_CATEGORY_META[cat.slug];
        const st = overviewStates[cat.slug] ?? {
          status: "loading" as const,
          items: [],
          total: 0,
          loadedPage: 0,
          hasMore: false,
        };
        const isRevealed = canShowSection(idx) && st.status !== "loading";
        const expectedRows = Math.min(
          Math.max(cat.topicsCount || 5, 1),
          GRAMMAR_SECTION_PAGE_SIZE
        );
        const displayedTotal =
          isRevealed && st.status === "success" ? st.total : cat.topicsCount;
        const showViewAll =
          isRevealed &&
          st.status === "success" &&
          displayedTotal > GRAMMAR_SECTION_PAGE_SIZE;
        const sectionHasMore = Boolean(
          st.hasMore && st.items.length < displayedTotal
        );

        const sectionClass =
          idx > 0
            ? "pt-5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-3.5 min-w-0"
            : "space-y-3.5 min-w-0";

        const headerLeft = (
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-main font-display tracking-tight">
                {cat.title || meta.title}
              </h2>
              <span className="text-xs font-medium text-sub tabular-nums">
                {displayedTotal} chủ điểm
              </span>
            </div>
            <p className="text-xs text-sub mt-0.5 line-clamp-1">
              {cat.subtitle || meta.subtitle}
            </p>
          </div>
        );

        if (!isRevealed) {
          return (
            <GrammarCategorySectionSkeleton
              key={cat.slug}
              slug={cat.slug}
              title={cat.title || meta.title}
              subtitle={cat.subtitle || meta.subtitle}
              rows={expectedRows}
              from={staggerOffsets[idx] || 0}
              hasTopDivider={idx > 0}
              showViewAllPlaceholder={cat.topicsCount > GRAMMAR_SECTION_PAGE_SIZE}
            />
          );
        }

        return (
          <section key={cat.slug} data-grammar-category={cat.slug} className={sectionClass}>
            {st.status === "error" ? (
              <>
                <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                  {headerLeft}
                </div>
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <p className="text-xs sm:text-sm font-medium">
                      {st.error || "Chưa tải được mục chuyên đề này. Hãy thử lại."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRetryCategory(cat.slug)}
                    className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Thử lại</span>
                  </button>
                </div>
              </>
            ) : st.items.length === 0 ? (
              <>
                <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                  {headerLeft}
                </div>
                <p className="py-4 text-xs sm:text-sm text-sub">
                  Mục này chưa có chuyên đề phù hợp.
                </p>
              </>
            ) : (
              <EditorialCarouselRow
                ariaLabelPrefix={cat.title || meta.title}
                sectionLayoutSlug={cat.slug}
                items={st.items}
                totalCount={displayedTotal}
                hasMore={sectionHasMore}
                isLoadingMore={st.isLoadingMore}
                loadMoreError={st.loadMoreError}
                onTriggerLoadMore={
                  onLoadMoreCategory
                    ? () => onLoadMoreCategory(cat.slug, false, st)
                    : undefined
                }
                onRetryLoadMore={
                  onLoadMoreCategory
                    ? () => onLoadMoreCategory(cat.slug, true, st)
                    : undefined
                }
                renderPendingCard={() => <GrammarTopicCardShimmer />}
                viewAllHref={showViewAll ? buildCategoryHref(cat.slug) : undefined}
                onViewAllClick={
                  showViewAll ? () => onSelectCategoryView(cat.slug) : undefined
                }
                headerLeft={headerLeft}
                renderItem={(topic) => (
                  <GrammarTopicCard
                    topic={topic}
                    showProgress={showCardProgress}
                    status={getTopicStatus(topic.id)}
                  />
                )}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}
