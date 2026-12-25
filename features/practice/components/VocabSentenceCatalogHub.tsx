"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Link2,
  Puzzle,
  Compass,
  AlertCircle,
  BookMarked,
  Shuffle,
  Search,
  SearchX,
  X,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  ThemeCardItem,
  countLearnedByTheme,
  matchThemeSearch,
  BASIC_VOCABULARY_THEMES,
  ADVANCED_VOCABULARY_THEMES,
} from "@/features/vocabulary";
import { UNIT_CURRICULUM_CONFIGS } from "@/features/roadmap/data/curatedRoadmapPathway";
import { resolveActiveRoadmapContext } from "@/features/roadmap/utils/roadmapVocabBridge";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUserStore } from "@/stores/userStore";
import {
  PracticeMacroTab,
  countSmartDeckItems,
  getCefrLabelForTheme,
} from "../utils/vocabDeckResolver";

export interface VocabSentenceCatalogHubProps {
  activeTab: PracticeMacroTab;
  onTabChange: (tab: PracticeMacroTab) => void;
}

type CatalogFilterTab = "all" | "basic" | "advanced" | "started";

interface HubThemeEntry {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
  tier: "basic" | "advanced";
  cefrLabel: string;
}

const EDITORIAL_GRID_5 =
  "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-4 xl:gap-x-5 gap-y-5 sm:gap-y-6";

const MACRO_TABS: {
  id: PracticeMacroTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "vocab",
    label: "Ôn từ",
    subtitle: "Trắc nghiệm, Flashcard 3D, Gõ chính tả & Phát âm chuẩn IPA theo chủ đề",
    icon: BookOpen,
  },
  {
    id: "word-link",
    label: "Nối từ",
    subtitle: "Ghép nhanh cặp từ phản xạ song ngữ Anh – Việt dưới 2 giây mỗi từ",
    icon: Link2,
  },
  {
    id: "sentence",
    label: "Ghép câu",
    subtitle: "Sắp xếp các khối từ thành câu tiếng Anh hoàn chỉnh đúng ngữ pháp",
    icon: Puzzle,
  },
];

export function VocabSentenceCatalogHub({
  activeTab,
  onTabChange,
}: VocabSentenceCatalogHubProps) {
  const userId = useUserStore((s) => s.user?.id || "local_user");
  const learnedList = useVocabularyStore((s) => s.learned);
  const loadLearnedWords = useVocabularyStore((s) => s.loadLearnedWords);

  const [filterTab, setFilterTab] = useState<CatalogFilterTab>("all");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadLearnedWords(userId);
  }, [loadLearnedWords, userId]);

  // Global Hotkey: '/' or Ctrl+K focuses inline search; Esc clears
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
        setSearch("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [search]);

  const basicThemes: HubThemeEntry[] = useMemo(
    () =>
      BASIC_VOCABULARY_THEMES.map((t) => ({
        id: t.id,
        name: t.name,
        nameEn: t.nameEn,
        icon: t.icon,
        totalVocabs: t.totalVocabs || 25,
        difficulty: 1,
        tier: "basic" as const,
        cefrLabel: getCefrLabelForTheme(t.difficulty ?? 1, "basic"),
      })),
    []
  );

  const advancedThemes: HubThemeEntry[] = useMemo(
    () =>
      ADVANCED_VOCABULARY_THEMES.map((t) => ({
        id: t.id,
        name: t.name,
        nameEn: t.nameEn,
        icon: t.icon,
        totalVocabs: t.totalVocabs || 35,
        difficulty: t.difficulty >= 4 ? 3 : 2,
        tier: "advanced" as const,
        cefrLabel: getCefrLabelForTheme(t.difficulty ?? 3, "advanced"),
      })),
    []
  );

  const allThemes = useMemo(
    () => [...basicThemes, ...advancedThemes],
    [basicThemes, advancedThemes]
  );

  const learnedCountByTheme = useMemo(
    () => countLearnedByTheme(learnedList),
    [learnedList]
  );

  const startedThemes = useMemo(
    () => allThemes.filter((t) => (learnedCountByTheme[t.id] || 0) > 0),
    [allThemes, learnedCountByTheme]
  );

  // Active Roadmap Step & Smart Deck Counts (hydrated safely on client)
  const activeRoadmapMeta = useMemo(() => {
    const skillForRoadmap =
      activeTab === "word-link"
        ? "MATCH"
        : activeTab === "sentence"
        ? "SENTENCE"
        : "VOCAB";
    const ctx = mounted
      ? resolveActiveRoadmapContext({ skillType: skillForRoadmap })
      : {
          themeId: UNIT_CURRICULUM_CONFIGS[0].themeId,
          unitNumber: 1,
          part: 1,
          totalParts: 2,
        };
    const unitCfg =
      UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === ctx.unitNumber) ||
      UNIT_CURRICULUM_CONFIGS[0];
    return {
      ...ctx,
      unitTitle: unitCfg.title,
    };
  }, [activeTab, mounted]);

  const smartCounts = useMemo(() => {
    if (!mounted) return { mistakesCount: 0, bookmarksCount: 0 };
    return countSmartDeckItems(learnedList);
  }, [learnedList, mounted]);

  const countMatching = (pool: HubThemeEntry[]) => {
    if (!search.trim()) return pool.length;
    return pool.filter((t) => matchThemeSearch(t, search)).length;
  };

  const tabPool = useMemo(() => {
    if (filterTab === "basic") return basicThemes;
    if (filterTab === "advanced") return advancedThemes;
    if (filterTab === "started") return startedThemes;
    return allThemes;
  }, [filterTab, basicThemes, advancedThemes, startedThemes, allThemes]);

  const matchedThemes = useMemo(() => {
    const q = search.trim();
    if (!q) return tabPool;
    return tabPool.filter((t) => matchThemeSearch(t, q));
  }, [tabPool, search]);

  const displayedThemes = useMemo(() => {
    if (search.trim() || filterTab === "started") return matchedThemes;
    return matchedThemes.slice(0, visibleCount);
  }, [matchedThemes, search, filterTab, visibleCount]);

  const activeMacroMeta =
    MACRO_TABS.find((m) => m.id === activeTab) || MACRO_TABS[0];

  const buildThemeStudioHref = (theme: HubThemeEntry) => {
    const totalParts = theme.totalVocabs > 20 ? 2 : 1;
    const qs = new URLSearchParams();
    qs.set("theme", theme.id);
    qs.set("tab", activeTab);
    qs.set("part", "1");
    qs.set("totalParts", String(totalParts));
    qs.set("from", "hub");
    return `/study/practice?${qs.toString()}`;
  };

  const roadmapQuickHref = `/study/practice?theme=${encodeURIComponent(
    activeRoadmapMeta.themeId
  )}&unit=${activeRoadmapMeta.unitNumber}&part=${activeRoadmapMeta.part}&totalParts=${
    activeRoadmapMeta.totalParts
  }&tab=${activeTab}&from=hub`;

  return (
    <div className="w-full min-h-screen bg-canvas text-main flex flex-col font-sans select-none">
      {/* 1. MOBILE TOP HEADER (Hidden on Desktop >= 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        searchProps={{
          value: search,
          onChange: (val) => setSearch(val),
          placeholder: "Tìm chủ đề từ vựng...",
          onClear: () => setSearch(""),
          hideDesktopInput: true,
        }}
      >
        <StudySuiteNavTabs />
      </AppTopHeader>

      {/* 2. SPACIOUS CENTERED UNBOXED EDITORIAL CATALOG */}
      <PageEntranceWrapper className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 pb-24">
        {/* A. EDITORIAL HEADER + GROUNDED UNDERLINE MACRO TABS (0ms) */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-x-6 gap-y-3 border-b border-theme">
          <div className="min-w-0 space-y-1 pb-1 sm:pb-3.5">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                Luyện Từ &amp; Câu
              </h1>
              <span className="text-xs font-medium text-sub tabular-nums">
                {allThemes.length} chủ đề (A1–C2)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-sub">
              {activeMacroMeta.subtitle}
            </p>
          </div>

          {/* Unboxed Editorial Underline Mode Tabs anchored onto baseline hairline */}
          <div
            role="tablist"
            aria-label="Chế độ thực hành Từ & Câu"
            className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
          >
            {MACRO_TABS.map((opt, idx) => {
              const isActive = activeTab === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(opt.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      onTabChange(MACRO_TABS[(idx + 1) % MACRO_TABS.length].id);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      onTabChange(
                        MACRO_TABS[
                          (idx - 1 + MACRO_TABS.length) % MACRO_TABS.length
                        ].id
                      );
                    }
                  }}
                  className={`relative pb-3 text-xs sm:text-sm cursor-pointer transition-colors flex items-center gap-1.5 select-none focus-visible:outline-none ${
                    isActive
                      ? "text-main font-extrabold"
                      : "text-sub hover:text-main font-semibold"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? "text-brand-text" : "text-muted-theme"
                    }`}
                  />
                  <span>{opt.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="vocabSentenceHubModeUnderline"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </header>

        {/* B. UNBOXED PRIORITY SPOTLIGHT & SMART PRACTICE LEDGER */}
        <section
          aria-label="Bộ luyện nhanh thông minh"
          className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-y-0 pb-5 border-b border-theme"
        >
          {/* Left Column: Active AI Roadmap Spotlight + Single Primary CTA (Rule 18) */}
          <div className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-theme flex flex-col justify-between gap-3.5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text">
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Lộ trình AI · Unit {activeRoadmapMeta.unitNumber} · Phần{" "}
                  {activeRoadmapMeta.part}/{activeRoadmapMeta.totalParts}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold font-display text-main leading-snug">
                {activeRoadmapMeta.unitTitle}
              </h2>
              <p className="text-xs sm:text-sm text-sub leading-relaxed">
                Tiếp tục bài đang học theo chế độ {activeMacroMeta.label.toLowerCase()} để giữ nhịp lộ trình.
              </p>
            </div>

            <div>
              <Link
                href={roadmapQuickHref}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98]"
              >
                <span>Tiếp tục Unit {activeRoadmapMeta.unitNumber}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Column: 3 Unboxed Hairline Smart Practice Rows (Zero Boxes, Full Copy) */}
          <div className="lg:col-span-7 lg:pl-8 border-t lg:border-t-0 border-theme pt-3 lg:pt-0 divide-y divide-theme flex flex-col justify-center">
            {/* 1. Mistakes & Weak Words */}
            <Link
              href={`/study/practice?deck=mistakes&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Từ hay sai &amp; dễ nhầm
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Ưu tiên lặp lại các từ bạn làm sai gần đây qua SRS
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
                  {smartCounts.mistakesCount > 0 ? (
                    <>
                      {smartCounts.mistakesCount} từ
                      <span className="hidden sm:inline"> cần củng cố</span>
                    </>
                  ) : (
                    "Ôn trọng tâm"
                  )}
                </span>
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>

            {/* 2. Personal Saved Bookmarks */}
            <Link
              href={`/study/practice?deck=bookmarks&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <BookMarked className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Sổ từ đã lưu của tôi
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Thực hành nhanh các từ vựng bạn đã đánh dấu sao
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                  {smartCounts.bookmarksCount > 0 ? (
                    <>
                      {smartCounts.bookmarksCount} từ
                      <span className="hidden sm:inline"> đã lưu</span>
                    </>
                  ) : (
                    "Sổ tay"
                  )}
                </span>
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>

            {/* 3. Random 25 Reflex Deck */}
            <Link
              href={`/study/practice?deck=random&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Đề phản xạ tổng hợp
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Kiểm tra phản xạ ngẫu nhiên đa chủ đề A1–C1
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                <span className="text-xs font-semibold text-brand-text tabular-nums whitespace-nowrap">
                  25 từ<span className="hidden sm:inline"> · A1–C1</span>
                </span>
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </div>
        </section>

        {/* C. FILTER TABS + INLINE BORDERED SEARCH BAR */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
          <div
            role="tablist"
            aria-label="Lọc trình độ chủ đề"
            className="flex items-center gap-3.5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
          >
            {(
              [
                {
                  id: "all" as const,
                  label: "Tất cả",
                  suffix: "",
                  count: countMatching(allThemes),
                },
                {
                  id: "basic" as const,
                  label: "Cơ bản",
                  suffix: " (A1–A2)",
                  count: countMatching(basicThemes),
                },
                {
                  id: "advanced" as const,
                  label: "Nâng cao",
                  suffix: " (B1–C2)",
                  count: countMatching(advancedThemes),
                },
                {
                  id: "started" as const,
                  label: "Đang học",
                  suffix: "",
                  count: countMatching(startedThemes),
                },
              ] as const
            ).map((tab) => {
              const isActive = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setFilterTab(tab.id);
                    setVisibleCount(20);
                  }}
                  className={`relative pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none flex items-center gap-1 sm:gap-1.5 border-b-2 -mb-px shrink-0 ${
                    isActive
                      ? "border-brand text-main font-bold"
                      : "border-transparent text-sub hover:text-main font-semibold"
                  }`}
                >
                  <span>
                    {tab.label}
                    {tab.suffix && (
                      <>
                        {" "}
                        <span className="hidden sm:inline">{tab.suffix.trim()}</span>
                      </>
                    )}
                  </span>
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

          <div className="pb-2 shrink-0 w-full lg:w-80">
            <div className="relative flex items-center">
              <label htmlFor="practice-hub-search" className="sr-only">
                Tìm kiếm bài học theo chủ đề
              </label>
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-muted-theme absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                id="practice-hub-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm chủ đề: Du lịch, Công nghệ, IELTS..."
                className={`w-full h-9 pl-10 ${
                  search ? "pr-10" : "pr-4"
                } text-base sm:text-[0.8125rem] rounded-full bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand transition-colors [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  title="Xóa từ khóa tìm kiếm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* D. 215 THEMES EDITORIAL 5-COLUMN GRID */}
        {displayedThemes.length > 0 ? (
          <div className="space-y-7">
            <div className={EDITORIAL_GRID_5}>
              {displayedThemes.map((theme) => (
                <ThemeCardItem
                  key={theme.id}
                  theme={theme}
                  learnedCount={learnedCountByTheme[theme.id] || 0}
                  href={buildThemeStudioHref(theme)}
                  cefrLabel={theme.cefrLabel}
                />
              ))}
            </div>

            {!search.trim() &&
              filterTab !== "started" &&
              displayedThemes.length < matchedThemes.length && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 20)}
                    className="h-10 px-6 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-xs sm:text-sm font-bold text-main cursor-pointer transition-colors active:scale-[0.98]"
                  >
                    Xem thêm chủ đề ({displayedThemes.length}/
                    {matchedThemes.length})
                  </button>
                </div>
              )}
          </div>
        ) : (
          <div className="py-16 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-surface-input border border-theme mx-auto flex items-center justify-center text-muted-theme">
              <SearchX className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-main">
                {filterTab === "started" && !search.trim()
                  ? "Bạn chưa bắt đầu chủ đề nào"
                  : `Không tìm thấy chủ đề phù hợp với "${search}"`}
              </p>
              <p className="text-xs text-sub">
                {filterTab === "started" && !search.trim()
                  ? "Hãy chọn bất kỳ chủ đề nào ở tab Tất cả để bắt đầu luyện tập."
                  : "Hãy thử từ khóa tiếng Việt hoặc tiếng Anh khác."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterTab("all");
              }}
              className="h-9 px-5 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-xs font-bold text-main cursor-pointer transition-colors"
            >
              Xem tất cả 215 chủ đề
            </button>
          </div>
        )}
      </PageEntranceWrapper>
    </div>
  );
}
