"use client";

import React, { useMemo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { VocabSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import {
  Search,
  SearchX,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  ThemeCardItem,
  getSemanticThemeIcon,
  countLearnedByTheme,
  matchThemeSearch,
} from "@/features/vocabulary";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUserStore } from "@/stores/userStore";

export { getSemanticThemeIcon };

export interface ClientTheme {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
}

const EDITORIAL_GRID_5 =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6";

export default function VocabularyThemesClientList({
  initialBasicThemes,
  initialAdvancedThemes,
}: {
  initialBasicThemes?: ClientTheme[];
  initialAdvancedThemes?: ClientTheme[];
  initialThemes?: ClientTheme[];
}) {
  const userId = useUserStore((s) => s.user?.id || "local_user");
  const learnedList = useVocabularyStore((s) => s.learned);
  const loadLearnedWords = useVocabularyStore((s) => s.loadLearnedWords);

  const {
    basicThemes,
    advancedThemes,
    filters,
    setLevelMode,
    setSearchQuery,
    setDisplayedCount,
  } = useVocabularyCatalogStore();

  const { levelMode, searchQuery: search, displayedCount } = filters;
  const [showStartedOnly, setShowStartedOnly] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hydrate learned words accurately when opening /vocabulary directly
  useEffect(() => {
    loadLearnedWords(userId);
  }, [loadLearnedWords, userId]);

  const basicThemesList: ClientTheme[] = useMemo(() => {
    if (initialBasicThemes && initialBasicThemes.length > 0) {
      return initialBasicThemes;
    }
    return basicThemes;
  }, [initialBasicThemes, basicThemes]);

  const advancedThemesList: ClientTheme[] = useMemo(() => {
    if (initialAdvancedThemes && initialAdvancedThemes.length > 0) {
      return initialAdvancedThemes;
    }
    return advancedThemes;
  }, [initialAdvancedThemes, advancedThemes]);

  // O(learnedList.length) exact theme progress map
  const learnedCountByTheme = useMemo(
    () => countLearnedByTheme(learnedList),
    [learnedList]
  );

  const aiSavedItems = useMemo(
    () =>
      learnedList.filter((item) => {
        const themeId = (item as Record<string, any>)?.themeId;
        const vid = String(item.vocabId || "");
        return (
          themeId === "t_ai_conversation_saved" ||
          themeId === "t_ai_speaking_fixes" ||
          vid.startsWith("ai_fix_")
        );
      }),
    [learnedList]
  );

  const totalLearnedWords = useMemo(
    () =>
      Object.values(learnedCountByTheme).reduce((sum, n) => sum + n, 0),
    [learnedCountByTheme]
  );

  const startedThemesPool = useMemo(() => {
    const combined = [...basicThemesList, ...advancedThemesList];
    return combined.filter((t) => (learnedCountByTheme[t.id] || 0) > 0);
  }, [basicThemesList, advancedThemesList, learnedCountByTheme]);

  const startedMatchesCount = useMemo(() => {
    if (!search.trim()) return startedThemesPool.length;
    return startedThemesPool.filter((t) => matchThemeSearch(t, search)).length;
  }, [startedThemesPool, search]);

  const basicMatchesCount = useMemo(() => {
    if (!search.trim()) return basicThemesList.length;
    return basicThemesList.filter((t) => matchThemeSearch(t, search)).length;
  }, [search, basicThemesList]);

  const advancedMatchesCount = useMemo(() => {
    if (!search.trim()) return advancedThemesList.length;
    return advancedThemesList.filter((t) => matchThemeSearch(t, search)).length;
  }, [search, advancedThemesList]);

  const currentThemesPool = useMemo(() => {
    if (showStartedOnly) return startedThemesPool;
    return levelMode === "basic" ? basicThemesList : advancedThemesList;
  }, [showStartedOnly, startedThemesPool, levelMode, basicThemesList, advancedThemesList]);

  // Align grid display to multiples of 5 without changing store defaults (16 -> 20, step +15)
  const effectiveVisibleCount = displayedCount === 16 ? 20 : displayedCount;

  const filteredThemes = useMemo(() => {
    const q = search.trim();
    if (q) {
      return currentThemesPool.filter((t) => matchThemeSearch(t, q));
    }
    if (showStartedOnly) {
      return currentThemesPool;
    }
    return currentThemesPool.slice(0, effectiveVisibleCount);
  }, [search, showStartedOnly, effectiveVisibleCount, currentThemesPool]);

  const oppositeMatchesCount = showStartedOnly
    ? basicMatchesCount + advancedMatchesCount
    : levelMode === "basic"
    ? advancedMatchesCount
    : basicMatchesCount;

  const handleSelectTab = (tab: "basic" | "advanced" | "started") => {
    if (tab === "started") {
      setShowStartedOnly(true);
      return;
    }
    setShowStartedOnly(false);
    setLevelMode(tab);
  };

  const handleLoadMore = () => {
    setDisplayedCount((prev: number) => (prev === 16 ? 35 : prev + 15));
  };

  // Global Hotkey: Ctrl+K / '/' focuses inline bordered search input; Esc clears
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "Escape" && search) {
        setSearchQuery("");
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [search, setSearchQuery]);

  const totalThemesCount = basicThemesList.length + advancedThemesList.length;
  const activeTabKey = showStartedOnly ? "started" : levelMode;

  return (
    <div className="min-h-full bg-canvas text-main flex flex-col">
      {/* Mobile-only Global Navigation & Search Header */}
      <AppTopHeader
        className="lg:hidden"
        hideMobileSearch={true}
        leftContent={
          <span className="sm:hidden text-sm font-bold text-main tracking-tight">
            Kho từ vựng
          </span>
        }
        searchProps={{
          value: search,
          onChange: setSearchQuery,
          placeholder: "Tìm chủ đề từ vựng...",
          onClear: () => setSearchQuery(""),
        }}
      >
        <VocabSuiteNavTabs />
      </AppTopHeader>

      {/* Main Centered Unboxed Editorial Catalog Workspace */}
      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-24 md:pb-16 space-y-5">
        {/* Editorial Title Header + Live Counter + Single Primary CTA */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                Kho Từ Vựng Theo Chủ Đề
              </h1>
              <span className="text-xs font-medium text-sub tabular-nums">
                {totalThemesCount} chủ đề
                {totalLearnedWords > 0
                  ? ` · ${totalLearnedWords} từ đã thuộc`
                  : ""}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-sub mt-1">
              {activeTabKey === "basic"
                ? "60 chủ đề giao tiếp nền tảng (A1–A2) kèm phiên âm IPA chuẩn và ví dụ song ngữ."
                : activeTabKey === "advanced"
                ? "155 chủ đề học thuật & chuyên ngành (B1–C2) cho TOEIC, IELTS và công việc."
                : "Tổng hợp các chủ đề từ vựng bạn đã bắt đầu luyện tập và ôn lại qua SRS."}
            </p>
          </div>

          <Link
            href="/study/practice"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Luyện Từ &amp; Câu</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </header>

        {/* Underline Filter Tabs + Always-Visible Bordered Inline Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
          <div
            role="tablist"
            aria-label="Phân loại kho từ vựng"
            className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
          >
            {[
              {
                id: "basic" as const,
                label: "Cơ bản (A1–A2)",
                count: basicMatchesCount,
              },
              {
                id: "advanced" as const,
                label: "Nâng cao (B1–C2)",
                count: advancedMatchesCount,
              },
              {
                id: "started" as const,
                label: "Đang học",
                count: startedMatchesCount,
              },
            ].map((tab) => {
              const isActive = activeTabKey === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`relative min-h-[2.75rem] sm:min-h-0 pt-1 pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none flex items-center gap-1.5 border-b-2 -mb-px shrink-0 ${
                    isActive
                      ? "border-brand text-main font-bold"
                      : "border-transparent text-sub hover:text-main font-semibold"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[0.6875rem] tabular-nums ${
                      isActive
                        ? "text-brand-text font-bold"
                        : "text-muted-theme font-medium"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pb-2 shrink-0 w-full lg:w-72">
            <div className="relative">
              <label htmlFor="vocabulary-search-input" className="sr-only">
                Tìm chủ đề từ vựng
              </label>
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                id="vocabulary-search-input"
                type="text"
                inputMode="search"
                value={search}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTabKey === "basic"
                    ? "Tìm gia đình, du lịch, ăn uống..."
                    : activeTabKey === "advanced"
                    ? "Tìm tài chính, công nghệ, y tế..."
                    : "Tìm trong các chủ đề đang học..."
                }
                className="w-full h-10 pl-9.5 pr-9 text-base sm:text-[0.8125rem] font-medium rounded-full bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa tìm kiếm"
                  title="Xóa tìm kiếm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cross-Level Smart Discovery Notice (flat editorial bar) */}
        {search.trim() !== "" &&
          filteredThemes.length === 0 &&
          oppositeMatchesCount > 0 && (
            <div className="border-l-2 border-brand pl-4 py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-main">
                  Tìm thấy {oppositeMatchesCount} chủ đề phù hợp ở cấp độ{" "}
                  {levelMode === "basic" ? "Nâng cao (B1–C2)" : "Cơ bản (A1–A2)"}
                </p>
                <p className="text-xs text-sub mt-0.5">
                  Từ khóa &ldquo;{search.trim()}&rdquo; không có trong tab hiện tại.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleSelectTab(levelMode === "basic" ? "advanced" : "basic")
                }
                className="h-10 sm:h-9 px-4 rounded-full bg-surface-input border border-theme text-xs font-semibold text-brand-text hover:bg-surface hover:border-brand/40 inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <span>
                  Chuyển sang{" "}
                  {levelMode === "basic" ? "155 Nâng cao" : "60 Cơ bản"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        {/* Unboxed 5-Column Editorial Themes Grid */}
        {filteredThemes.length === 0 ? (
          <div className="py-14 text-center max-w-md mx-auto space-y-3">
            <div className="w-11 h-11 rounded-xl bg-surface-hover border border-theme flex items-center justify-center mx-auto text-sub">
              {showStartedOnly && !search.trim() ? (
                <Sparkles className="w-5 h-5 text-brand-text" />
              ) : (
                <SearchX className="w-5 h-5" />
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-main">
              {showStartedOnly && !search.trim()
                ? "Bạn chưa học từ vựng nào trong các chủ đề"
                : `Không tìm thấy chủ đề phù hợp cho “${search.trim()}”`}
            </h2>
            <p className="text-xs sm:text-sm text-sub leading-relaxed">
              {showStartedOnly && !search.trim()
                ? "Chọn một chủ đề bất kỳ và luyện Flashcard hoặc Kiểm tra để lưu tiến độ học tại đây."
                : "Thử tìm từ khóa ngắn hơn (ví dụ: Gia đình, Travel, Tài chính) hoặc xóa bộ lọc tìm kiếm."}
            </p>
            <div className="pt-1">
              {showStartedOnly && !search.trim() ? (
                <button
                  type="button"
                  onClick={() => handleSelectTab("basic")}
                  className="h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                >
                  Khám phá Cơ bản (A1–A2)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="h-10 px-5 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold text-main hover:bg-surface hover:border-brand/40 cursor-pointer transition-colors"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={EDITORIAL_GRID_5}>
            {filteredThemes.map((t) => (
              <ThemeCardItem
                key={t.id}
                theme={t}
                learnedCount={learnedCountByTheme[t.id] || 0}
              />
            ))}
          </div>
        )}

        {/* AI Conversation Saved Words & Corrections Strip */}
        {aiSavedItems.length > 0 && (
          <section
            aria-label="Sổ tay từ vựng từ Hội thoại AI"
            className="rounded-2xl bg-surface border border-theme p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-main">
                    Từ vựng &amp; Mẫu câu từ Hội thoại AI
                  </h2>
                  <p className="text-xs text-sub">
                    {aiSavedItems.length} mục đã lưu vào lịch ôn tập SM-2
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/review"
                  className="h-8 px-3.5 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90 transition-opacity"
                >
                  <span>Ôn tập SM-2</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {aiSavedItems.slice(0, 6).map((item, idx) => {
                const raw = item as Record<string, any>;
                const wordText = String(raw.word || item.vocabId || "").replace(/^ai_fix_[a-z0-9]+_/, "");
                const meaningText = raw.definitionVn || raw.definition || "Từ vựng luyện nói cùng AI";
                return (
                  <div
                    key={`${item.vocabId}_${idx}`}
                    className="p-2.5 rounded-xl bg-canvas-subtle border border-theme flex flex-col justify-between gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-main truncate">
                        {wordText}
                      </span>
                      {raw.phonetic && (
                        <span className="text-[0.6875rem] font-mono text-muted-theme shrink-0">
                          {raw.phonetic}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-sub line-clamp-2">{meaningText}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Load More / End Indicator */}
        {!search.trim() && !showStartedOnly && filteredThemes.length > 0 && (
          <div className="pt-3 flex justify-center sm:justify-end">
            {effectiveVisibleCount < currentThemesPool.length ? (
              <button
                type="button"
                onClick={handleLoadMore}
                className="h-10 px-5 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-brand/40 text-xs sm:text-sm font-semibold text-main inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>Xem thêm chủ đề</span>
                <span className="text-xs font-mono text-sub tabular-nums">
                  +{currentThemesPool.length - effectiveVisibleCount}
                </span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sub">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Đã hiển thị trọn bộ {currentThemesPool.length} chủ đề</span>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
