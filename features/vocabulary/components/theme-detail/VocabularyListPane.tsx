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
      <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                className={`relative px-3 py-2 text-[13px] whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? "font-bold text-[#0059bb] dark:text-sky-400"
                    : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <span>
                  {f.label}{" "}
                  <span className="text-[11px] opacity-75 font-semibold">({f.count})</span>
                </span>
                {active && (
                  <motion.span
                    layoutId="vocab-list-filter-underline"
                    className="absolute left-2 right-2 bottom-0 h-0.5 rounded-full bg-[#0059bb] dark:bg-sky-400"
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
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="vocab-list-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ vựng, phiên âm hoặc nghĩa..."
            className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredVocabs.length === 0 ? (
        <div className="py-16 text-center max-w-md mx-auto space-y-2.5">
          <p className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
            Không tìm thấy từ vựng phù hợp
          </p>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">
            Thử đổi từ khóa tìm kiếm hoặc chuyển sang tab trạng thái khác.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
              }}
              className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[12.5px] font-semibold text-[#0059bb] dark:text-sky-400 hover:border-[#0059bb]/40 transition-colors cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-slate-200/75 dark:divide-slate-800/80">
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
