"use client";

import React from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { VocabCardItem, VocabItemData } from "../shared/VocabCardItem";

export interface VocabularyListPaneProps {
  vocabs: VocabItemData[];
  filteredVocabs: VocabItemData[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterStatus: "all" | "learned" | "unlearned" | "favorite";
  setFilterStatus: (status: "all" | "learned" | "unlearned" | "favorite") => void;
  unlearnedCount: number;
  learnedCount: number;
  favoriteCount: number;
  learnedState: Array<{
    vocabId: string;
    isFavorite?: boolean;
    proficiency?: number;
    isLearned?: boolean;
  }>;
  onSpeak: (word: string) => void;
  onToggleFavorite: (id: string) => void;
  onPractice: (id: string) => void;
}

/**
 * Unboxed editorial dictionary list pane with underline status filters and bordered search input.
 */
export function VocabularyListPane({
  vocabs,
  filteredVocabs,
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  unlearnedCount,
  learnedCount,
  favoriteCount,
  learnedState,
  onSpeak,
  onToggleFavorite,
  onPractice,
}: VocabularyListPaneProps) {
  const filters: Array<{
    id: "all" | "unlearned" | "learned" | "favorite";
    label: string;
    count: number;
  }> = [
    { id: "all", label: "Tất cả", count: vocabs.length },
    { id: "unlearned", label: "Chưa thuộc", count: unlearnedCount },
    { id: "learned", label: "Đã thuộc", count: learnedCount },
    { id: "favorite", label: "Yêu thích", count: favoriteCount },
  ];

  const hasActiveFilter = searchQuery.trim().length > 0 || filterStatus !== "all";

  return (
    <div className="space-y-4">
      <div className="pb-3.5 border-b border-theme flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Lọc trạng thái từ vựng"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {filters.map((f) => {
            const active = filterStatus === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterStatus(f.id)}
                className={`relative min-h-[2.75rem] sm:min-h-0 px-3 py-2 text-[0.8125rem] whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? "font-bold text-brand-text"
                    : "font-medium text-sub hover:text-main"
                }`}
              >
                <span>
                  {f.label}{" "}
                  <span className="text-xs sm:text-[0.6875rem] opacity-75 font-semibold">({f.count})</span>
                </span>
                {active && (
                  <motion.span
                    layoutId="vocab-list-filter-underline"
                    className="absolute left-2 right-2 bottom-0 h-0.5 rounded-full bg-brand"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 lg:w-80 shrink-0">
          <label htmlFor="vocab-list-search" className="sr-only">
            Tìm từ vựng trong chủ đề
          </label>
          <Search className="w-4 h-4 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="vocab-list-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ vựng, phiên âm hoặc nghĩa..."
            className="w-full min-h-[2.75rem] sm:min-h-0 pl-9 pr-11 sm:pr-8 py-2 rounded-xl border border-theme bg-surface-input text-base sm:text-[0.8125rem] font-medium text-main placeholder:text-muted-theme focus:outline-none focus:border-brand transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-0.5 sm:right-2 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-7 sm:h-7 inline-flex items-center justify-center text-muted-theme hover:text-main cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredVocabs.length === 0 ? (
        <div className="py-16 text-center max-w-md mx-auto space-y-2.5">
          <p className="text-[0.9375rem] font-bold text-main">
            Không tìm thấy từ vựng phù hợp
          </p>
          <p className="text-[0.8125rem] text-sub">
            Thử đổi từ khóa tìm kiếm hoặc chuyển sang tab trạng thái khác.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
              }}
              className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-lg border border-theme text-[0.78125rem] font-semibold text-brand-text hover:border-brand/40 transition-colors cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--xp-border)]">
          {filteredVocabs.map((v) => {
            const state = learnedState.find((l) => l.vocabId === v.id);
            return (
              <VocabCardItem
                key={v.id}
                vocab={v}
                isLearned={state?.isLearned || false}
                isFavorite={state?.isFavorite || false}
                proficiency={state?.proficiency || 0}
                onSpeak={onSpeak}
                onToggleFavorite={onToggleFavorite}
                onPractice={onPractice}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
