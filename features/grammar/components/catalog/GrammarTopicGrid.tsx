"use client";

import React from "react";
import { RefreshCw, SearchX, Sparkles } from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import { GrammarTopicCard, GrammarTopicCardShimmer } from "./GrammarTopicCard";
import type { GrammarTopic } from "../../types/grammarTypes";
import type { GrammarFilterLevel } from "../../hooks/useGrammarCatalog";

export interface GrammarTopicGridProps {
  activeLevel: GrammarFilterLevel;
  searchQuery: string;
  onClearSearch: () => void;
  onSelectBasicTab: () => void;
  onSelectLevel?: (level: GrammarFilterLevel) => void;
  filteredTopics: GrammarTopic[];
  displayedBasicTopics: GrammarTopic[];
  displayedIntermediateTopics: GrammarTopic[];
  displayedAdvancedTopics: GrammarTopic[];
  allBasicCount: number;
  allIntermediateCount: number;
  allAdvancedCount: number;
  isShufflingBasic: boolean;
  isShufflingIntermediate: boolean;
  isShufflingAdvanced: boolean;
  onShuffleBasic: () => void;
  onShuffleIntermediate: () => void;
  onShuffleAdvanced: () => void;
  getTopicStatus: (id: string) => {
    completed: boolean;
    inProgress: boolean;
    score?: number;
  };
  isSwitchingCategory: boolean;
}

const EDITORIAL_GRID_5 =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6";

const LEVEL_SECTION_TITLES: Record<GrammarFilterLevel, string> = {
  all: "Tất cả chủ điểm ngữ pháp",
  basic: "Nền tảng cốt lõi (A1 – A2 · Mục tiêu 500+)",
  intermediate: "Tăng tốc & Bứt phá (B1 – B2 · Mục tiêu 750+)",
  advanced: "Chinh phục 900+ & Học thuật (C1)",
  completed: "Chủ điểm đã thuộc",
};

interface CuratedRowProps {
  title: string;
  subtitle: string;
  totalCount: number;
  topics: GrammarTopic[];
  isShuffling: boolean;
  onShuffle: () => void;
  onViewAll?: () => void;
  getTopicStatus: GrammarTopicGridProps["getTopicStatus"];
  hasTopDivider?: boolean;
}

function CuratedLevelRow({
  title,
  subtitle,
  totalCount,
  topics,
  isShuffling,
  onShuffle,
  onViewAll,
  getTopicStatus,
  hasTopDivider = false,
}: CuratedRowProps) {
  return (
    <section
      className={
        hasTopDivider
          ? "pt-5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-4"
          : "space-y-4"
      }
    >
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-main font-display tracking-tight">
              {title}
            </h2>
            <span className="text-xs font-medium text-sub tabular-nums">
              {totalCount} chủ điểm
            </span>
          </div>
          <p className="text-xs text-sub mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="min-h-[2.5rem] sm:min-h-[2rem] px-3.5 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint cursor-pointer transition-colors"
            >
              Xem tất cả
            </button>
          )}
          <button
            type="button"
            onClick={onShuffle}
            disabled={isShuffling}
            className="min-h-[2.5rem] sm:min-h-[2rem] px-3.5 rounded-full bg-surface-input hover:bg-surface border border-theme text-xs font-semibold text-sub hover:text-main hover:border-brand-subtle inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-brand-text ${
                isShuffling ? "animate-spin" : ""
              }`}
            />
            <span>Đổi bài</span>
          </button>
        </div>
      </div>

      <div
        aria-busy={isShuffling || undefined}
        className={`${EDITORIAL_GRID_5}${isShuffling ? "" : " animate-section-reveal"}`}
      >
        {isShuffling
          ? Array.from({ length: 5 }).map((_, i) => (
              <GrammarTopicCardShimmer key={`shimmer-${i}`} />
            ))
          : topics.map((topic, idx) => (
              <GrammarTopicCard
                key={topic.id}
                topic={topic}
                index={idx}
                status={getTopicStatus(topic.id)}
              />
            ))}
      </div>
    </section>
  );
}

export function GrammarTopicGrid({
  activeLevel,
  searchQuery,
  onClearSearch,
  onSelectBasicTab,
  onSelectLevel,
  filteredTopics,
  displayedBasicTopics,
  displayedIntermediateTopics,
  displayedAdvancedTopics,
  allBasicCount,
  allIntermediateCount,
  allAdvancedCount,
  isShufflingBasic,
  isShufflingIntermediate,
  isShufflingAdvanced,
  onShuffleBasic,
  onShuffleIntermediate,
  onShuffleAdvanced,
  getTopicStatus,
  isSwitchingCategory,
}: GrammarTopicGridProps) {
  const trimmedQuery = searchQuery.trim();
  const isFilteredView = Boolean(trimmedQuery) || activeLevel !== "all";

  if (isSwitchingCategory) {
    return (
      <section aria-busy="true" className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight">
              {trimmedQuery
                ? `Kết quả cho “${trimmedQuery}”`
                : LEVEL_SECTION_TITLES[activeLevel]}
            </h2>
            <ShimmerText className="h-3.5 w-16 rounded" />
          </div>
        </div>

        <div className={EDITORIAL_GRID_5}>
          {Array.from({ length: 10 }).map((_, idx) => (
            <GrammarTopicCardShimmer key={`cat-shimmer-${idx}`} />
          ))}
        </div>
      </section>
    );
  }

  if (isFilteredView) {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight">
              {trimmedQuery
                ? `Kết quả cho “${trimmedQuery}”`
                : LEVEL_SECTION_TITLES[activeLevel]}
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredTopics.length} chủ điểm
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
          <div className={`${EDITORIAL_GRID_5} animate-section-reveal`}>
            {filteredTopics.map((topic, idx) => (
              <GrammarTopicCard
                key={topic.id}
                topic={topic}
                index={idx}
                status={getTopicStatus(topic.id)}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="space-y-7">
      <CuratedLevelRow
        title="Nền tảng cốt lõi (A1 – A2)"
        subtitle="12 thì động từ, từ loại, giới từ và các mẫu câu nền tảng mục tiêu TOEIC 500+."
        totalCount={allBasicCount}
        topics={displayedBasicTopics}
        isShuffling={isShufflingBasic}
        onShuffle={onShuffleBasic}
        onViewAll={onSelectLevel ? () => onSelectLevel("basic") : undefined}
        getTopicStatus={getTopicStatus}
      />

      <CuratedLevelRow
        title="Tăng tốc & Bứt phá (B1 – B2)"
        subtitle="Câu bị động, mệnh đề quan hệ, câu điều kiện và liên từ bứt phá 750+."
        totalCount={allIntermediateCount}
        topics={displayedIntermediateTopics}
        isShuffling={isShufflingIntermediate}
        onShuffle={onShuffleIntermediate}
        onViewAll={
          onSelectLevel ? () => onSelectLevel("intermediate") : undefined
        }
        getTopicStatus={getTopicStatus}
        hasTopDivider
      />

      <CuratedLevelRow
        title="Chinh phục 900+ & Học thuật (C1)"
        subtitle="Đảo ngữ, giả định thức, rút gọn mệnh đề và cấu trúc bẫy Part 5–6."
        totalCount={allAdvancedCount}
        topics={displayedAdvancedTopics}
        isShuffling={isShufflingAdvanced}
        onShuffle={onShuffleAdvanced}
        onViewAll={onSelectLevel ? () => onSelectLevel("advanced") : undefined}
        getTopicStatus={getTopicStatus}
        hasTopDivider
      />
    </div>
  );
}
