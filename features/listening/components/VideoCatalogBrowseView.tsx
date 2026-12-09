"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  BookOpen,
  Play,
  X,
  Film,
  Video,
} from "lucide-react";
import { VideoCategoryIcon } from "./VideoCategoryIcon";
import {
  useVideoCatalogStore,
  buildLessonQueryKey,
  VideoCatalogLessonItem,
  VideoCatalogCategory,
} from "@/stores/videoCatalogStore";
import {
  getCuratedCategoriesForMode,
  getCuratedLessonsForMode,
} from "@/features/listening/data/curatedVideoCatalog";
import {
  EditorialMediaTile,
  EditorialCarouselRow,
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
} from "./EditorialMediaCatalog";

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

export interface VideoCatalogBrowseViewProps {
  practiceMode?: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
}

const CEFR_LEVELS = ["Tất cả", "A2", "B1", "B2", "C1"] as const;

const SORT_OPTIONS = [
  { id: "popular", label: "Phổ biến nhất" },
  { id: "shortest", label: "Ngắn gọn nhất" },
  { id: "title_asc", label: "Tên A → Z" },
] as const;

const DICTATION_CATEGORY_ORDER = [
  "daily-conversations",
  "bbc-6-minute",
  "ted-ed",
  "career-tech",
  "cinema-shorts",
];

const SHADOWING_CATEGORY_ORDER = [
  "cinema-shorts",
  "ted-ed",
  "daily-conversations",
  "career-tech",
  "bbc-6-minute",
];

function mapCuratedLessonToItem(
  v: ReturnType<typeof getCuratedLessonsForMode>[number]
): VideoCatalogLessonItem {
  return {
    id: v.id,
    slug: v.slug,
    title: v.title,
    description: v.description,
    externalId: v.externalId,
    thumbnailUrl: v.thumbnailUrl,
    durationSeconds: v.durationSeconds,
    durationFormatted: v.durationFormatted,
    cefrLevel: v.cefrLevel,
    supportedTypes: v.supportedTypes,
    accent: v.accent || null,
    category: {
      id: v.categoryId,
      slug: v.categorySlug,
      name: v.categoryName,
    },
    totalSentences: Array.isArray(v.segments) ? v.segments.length : 0,
    viewCount: v.viewCount || 0,
  };
}

/**
 * Clean 16:10 Video Thumbnail with animated shimmer placeholder while loading
 * and reliable fallback handling so cards never flash blank white/gray boxes.
 */
const VideoThumbnail: React.FC<{
  externalId: string;
  fallbackUrl?: string | null;
  title: string;
}> = ({ externalId, fallbackUrl, title }) => {
  const isYtId = YT_ID_RE.test((externalId || "").trim());
  const primarySrc = isYtId
    ? `https://i.ytimg.com/vi/${externalId.trim()}/mqdefault.jpg`
    : fallbackUrl || "";
  const secondarySrc = isYtId
    ? `https://i.ytimg.com/vi/${externalId.trim()}/hqdefault.jpg`
    : "";

  const [src, setSrc] = useState<string>(primarySrc);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasFailed, setHasFailed] = useState<boolean>(!primarySrc);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setSrc(primarySrc);
    setHasFailed(!primarySrc);
    // Synchronously reveal cached browser images without flicker
    if (
      primarySrc &&
      imgRef.current &&
      imgRef.current.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [primarySrc]);

  const handleImageError = () => {
    if (secondarySrc && src !== secondarySrc) {
      setSrc(secondarySrc);
      return;
    }
    setHasFailed(true);
    setIsLoaded(true);
  };

  return (
    <div className="relative w-full h-full bg-canvas-subtle overflow-hidden">
      {/* Shimmer Skeleton visible until image finishes decoding */}
      {!isLoaded && !hasFailed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-surface-hover before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-[var(--color-surface)]/45 before:to-transparent"
        />
      )}

      {hasFailed ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-canvas-subtle px-3 text-center">
          <Film className="w-6 h-6 text-brand-text opacity-60" />
          <span className="text-[0.6875rem] font-semibold text-sub line-clamp-1">
            {title}
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={title}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={handleImageError}
          className={`w-full h-full object-cover transition-all duration-300 lg:group-hover:scale-[1.03] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Subtle centered play indicator on desktop hover only (clean photo by default) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[var(--neutral-950)]/0 lg:group-hover:bg-[var(--neutral-950)]/20 transition-colors duration-200 flex items-center justify-center"
      >
        <div className="w-10 h-10 rounded-full bg-surface/95 text-brand-text shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-all duration-200">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
    </div>
  );
};

export const VideoCatalogBrowseView: React.FC<VideoCatalogBrowseViewProps> = ({
  practiceMode = "dictation",
  onSelectVideoLesson,
}) => {
  const {
    categoriesByMode,
    lessonsCache,
    isLessonsLoading,
    fetchCategories,
    fetchLessons,
  } = useVideoCatalogStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("Tất cả");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("popular");
  const [showAllFilteredResults, setShowAllFilteredResults] = useState(false);

  // Instant 0ms curated fallback categories for active mode
  const categories = useMemo<VideoCatalogCategory[]>(() => {
    const fromStore = categoriesByMode?.[practiceMode]?.data;
    if (fromStore && fromStore.length > 0) return fromStore;
    return getCuratedCategoriesForMode(practiceMode).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description || null,
      icon: c.icon || null,
      lessonsCount: c.lessonsCount || 0,
    }));
  }, [categoriesByMode, practiceMode]);

  const activeQueryFilters = useMemo(
    () => ({
      selectedCategory,
      selectedLevel,
      searchQuery,
      sortBy,
      mode: practiceMode,
    }),
    [selectedCategory, selectedLevel, searchQuery, sortBy, practiceMode]
  );

  const queryKey = useMemo(
    () => buildLessonQueryKey(activeQueryFilters),
    [activeQueryFilters]
  );

  // Fetch categories & lessons scoped by practiceMode
  useEffect(() => {
    void fetchCategories({ mode: practiceMode });
  }, [fetchCategories, practiceMode]);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        void fetchLessons(activeQueryFilters);
      },
      searchQuery ? 180 : 0
    );
    return () => clearTimeout(timer);
  }, [activeQueryFilters, fetchLessons, searchQuery]);

  // Ensure synchronous curated pool on Frame 0 before API cache arrives, then smoothly reconcile with live DB cache
  const modeFallbackLessons = useMemo(() => {
    let pool = getCuratedLessonsForMode(practiceMode).map(mapCuratedLessonToItem);
    if (selectedCategory !== "all") {
      pool = pool.filter(
        (v) =>
          v.category?.slug === selectedCategory || v.category?.id === selectedCategory
      );
    }
    if (selectedLevel !== "Tất cả") {
      pool = pool.filter((v) => v.cefrLevel === selectedLevel);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      pool = pool.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          (v.description && v.description.toLowerCase().includes(q)) ||
          (v.category?.name && v.category.name.toLowerCase().includes(q))
      );
    }
    if (sortBy === "shortest") {
      pool.sort((a, b) => a.durationSeconds - b.durationSeconds);
    } else if (sortBy === "title_asc") {
      pool.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      pool.sort((a, b) => b.viewCount - a.viewCount);
    }
    return pool;
  }, [practiceMode, selectedCategory, selectedLevel, searchQuery, sortBy]);

  const cachedLessons = lessonsCache[queryKey]?.data;

  const lessons = useMemo<VideoCatalogLessonItem[]>(() => {
    const source = cachedLessons && cachedLessons.length > 0 ? cachedLessons : modeFallbackLessons;
    const targetType = practiceMode === "shadowing" ? "SHADOWING" : "DICTATION";

    return source.filter((item) => {
      if (item.id.startsWith("yt_") || item.id.startsWith("video_")) return true;
      return item.supportedTypes === "BOTH" || item.supportedTypes === targetType;
    });
  }, [cachedLessons, modeFallbackLessons, practiceMode]);

  // Reset category filter if current category doesn't exist in this mode
  useEffect(() => {
    if (
      selectedCategory !== "all" &&
      categories.length > 0 &&
      !categories.some((c) => c.slug === selectedCategory || c.id === selectedCategory)
    ) {
      setSelectedCategory("all");
    }
  }, [categories, selectedCategory]);

  const isBrowsingAll =
    selectedCategory === "all" &&
    selectedLevel === "Tất cả" &&
    !searchQuery.trim() &&
    sortBy === "popular";

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedLevel !== "Tất cả" ||
    searchQuery.trim() !== "" ||
    sortBy !== "popular";

  // Non-overlapping sections: each lesson appears in ONLY its own category section (zero duplicates!)
  const orderedSections = useMemo(() => {
    const order =
      practiceMode === "shadowing"
        ? SHADOWING_CATEGORY_ORDER
        : DICTATION_CATEGORY_ORDER;

    const categoryMetaBySlug = new Map(categories.map((c) => [c.slug, c]));

    return order
      .map((slug) => {
        const items = lessons.filter((l) => l.category?.slug === slug);
        const meta = categoryMetaBySlug.get(slug);
        if (!meta || items.length === 0) return null;
        return {
          category: meta,
          items,
        };
      })
      .filter((s): s is { category: VideoCatalogCategory; items: VideoCatalogLessonItem[] } => Boolean(s));
  }, [categories, lessons, practiceMode]);

  const totalCategoryLessonCount = useMemo(
    () => categories.reduce((sum, c) => sum + (c.lessonsCount || 0), 0) || lessons.length,
    [categories, lessons.length]
  );

  const selectedCategoryObj = categories.find(
    (c) => c.slug === selectedCategory || c.id === selectedCategory
  );

  return (
    <div className="space-y-6 select-none font-sans">
      {/* 1. CLEAN SEARCH & FILTERS TOOLBAR + UNIFIED CATEGORY TABS */}
      <div className="space-y-3">
        {/* ROW 1: Spacious Search + CEFR Level + Sort (3 clean grouped filter controls) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="relative flex-1 md:max-w-md min-w-0">
            <label htmlFor="video-catalog-search-input" className="sr-only">
              Tìm kiếm bài luyện nghe nói video
            </label>
            <Search className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="video-catalog-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm video theo chủ đề, phim, diễn giả..."
              aria-label="Tìm video theo chủ đề, phim, diễn giả"
              className="w-full h-9 pl-9 pr-9 sm:pr-8 rounded-xl bg-surface-input border border-theme text-base sm:text-[0.8125rem] text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-0.5 sm:right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-1 inline-flex items-center justify-center rounded-md text-muted-theme hover:text-main cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {/* Compact CEFR Selector */}
            <div
              role="group"
              aria-label="Lọc theo trình độ CEFR"
              className="inline-flex items-center gap-0.5 bg-canvas-subtle p-1 rounded-xl border border-theme shrink-0"
            >
              {CEFR_LEVELS.map((lvl) => {
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-surface text-brand-text shadow-2xs"
                        : "text-sub hover:text-main"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            {/* Rule #14: Direct Segmented Sort Pills */}
            <div
              role="group"
              aria-label="Sắp xếp video"
              className="inline-flex items-center gap-0.5 bg-canvas-subtle p-1 rounded-xl border border-theme shrink-0"
            >
              {SORT_OPTIONS.map((opt) => {
                const isActive = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setSortBy(opt.id);
                      setShowAllFilteredResults(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-surface text-brand-text shadow-2xs"
                        : "text-sub hover:text-main"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedLevel("Tất cả");
                  setSearchQuery("");
                  setSortBy("popular");
                }}
                className="h-9 px-2.5 rounded-xl text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>

        {/* ROW 2: Unified Category Tabs — Single Horizontal Scroll Row */}
        <div
          role="tablist"
          aria-label="Chủ đề video"
          className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scroll-smooth min-w-0"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedCategory === "all"
                ? "bg-brand text-[var(--color-primary-contrast)]"
                : "text-sub hover:bg-surface-hover hover:text-main"
            }`}
          >
            <span>Tất cả</span>
            <span
              className={`font-mono text-[0.6875rem] tabular-nums ${
                selectedCategory === "all"
                  ? "opacity-80"
                  : "text-muted-theme"
              }`}
            >
              {totalCategoryLessonCount}
            </span>
          </button>

          {categories.map((cat) => {
            const isActive =
              selectedCategory === cat.slug || selectedCategory === cat.id;
            return (
              <button
                key={cat.id || cat.slug}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setShowAllFilteredResults(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                    : "text-sub hover:bg-surface-hover hover:text-main"
                }`}
              >
                <VideoCategoryIcon
                  slug={cat.slug}
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? "text-[var(--color-primary-contrast)]" : "text-muted-theme"
                  }`}
                />
                <span>{cat.name}</span>
                {typeof cat.lessonsCount === "number" && (
                  <span
                    className={`font-mono text-[0.6875rem] tabular-nums ${
                      isActive
                        ? "opacity-80"
                        : "text-muted-theme"
                    }`}
                  >
                    {cat.lessonsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. VIDEO CATALOG CONTENT — NON-OVERLAPPING EDITORIAL ROWS */}
      <AnimatePresence mode="wait">
        {isLessonsLoading && lessons.length === 0 ? (
          <motion.div
            key="video-loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            <div className={EDITORIAL_GRID_5_CLASS}>
              {Array.from({ length: EDITORIAL_PAGE_SIZE }, (_, idx) => (
                <EditorialTileSkeleton key={idx} includeActionsRow={true} />
              ))}
            </div>
          </motion.div>
        ) : isBrowsingAll ? (
          <motion.div
            key={`video-sections-${practiceMode}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-9"
          >
            {orderedSections.map(({ category, items }) => {
              const headerLeft = (
                <>
                  <VideoCategoryIcon
                    slug={category.slug}
                    className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0"
                  />
                  <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                    {category.name}
                  </h2>
                  <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                    ({items.length})
                  </span>
                </>
              );

              if (items.length > EDITORIAL_PAGE_SIZE) {
                return (
                  <EditorialCarouselRow
                    key={category.slug}
                    headerLeft={headerLeft}
                    items={items}
                    ariaLabelPrefix={category.name}
                    includeActionsRowSkeleton={true}
                    renderItem={(video) => (
                      <VideoCardItem
                        lesson={video}
                        practiceMode={practiceMode}
                        onSelectVideoLesson={onSelectVideoLesson}
                      />
                    )}
                  />
                );
              }

              return (
                <section key={category.slug} className="space-y-3.5 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>

                  <div className={EDITORIAL_GRID_5_CLASS}>
                    {items.map((video) => (
                      <VideoCardItem
                        key={video.id}
                        lesson={video}
                        practiceMode={practiceMode}
                        onSelectVideoLesson={onSelectVideoLesson}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </motion.div>
        ) : lessons.length === 0 ? (
          <motion.div
            key="video-empty"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-16 px-4 text-center rounded-2xl border border-theme bg-surface space-y-3"
          >
            <Video className="w-8 h-8 text-muted-theme mx-auto opacity-50" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-main">
                Không tìm thấy video phù hợp bộ lọc hiện tại
              </p>
              <p className="text-xs text-sub">
                Hãy xóa bộ lọc hoặc thử từ khóa khác để xem toàn bộ kho video tuyển chọn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedLevel("Tất cả");
                setSearchQuery("");
                setSortBy("popular");
              }}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold transition-colors cursor-pointer"
            >
              Xem toàn bộ video
            </button>
          </motion.div>
        ) : (
          <motion.section
            key={`video-filtered-${selectedCategory}-${selectedLevel}-${sortBy}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-4 min-w-0"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {selectedCategoryObj && (
                  <VideoCategoryIcon
                    slug={selectedCategoryObj.slug}
                    className="w-4 h-4 text-brand-text shrink-0"
                  />
                )}
                <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                  {selectedCategoryObj ? selectedCategoryObj.name : "Kết quả lọc video"}
                </h2>
                <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums">
                  ({lessons.length})
                </span>
              </div>
            </div>

            <div className={EDITORIAL_GRID_5_CLASS}>
              {(showAllFilteredResults
                ? lessons
                : lessons.slice(0, EDITORIAL_PAGE_SIZE * 2)
              ).map((video) => (
                <VideoCardItem
                  key={video.id}
                  lesson={video}
                  practiceMode={practiceMode}
                  onSelectVideoLesson={onSelectVideoLesson}
                />
              ))}
            </div>
            {lessons.length > EDITORIAL_PAGE_SIZE * 2 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAllFilteredResults((prev) => !prev)}
                  className="min-h-[2.75rem] sm:min-h-0 px-4 py-2 rounded-xl border border-theme bg-surface hover:bg-surface-hover text-xs font-bold text-brand-text transition-colors cursor-pointer"
                >
                  {showAllFilteredResults
                    ? "Thu gọn danh sách"
                    : `Xem thêm (${lessons.length - EDITORIAL_PAGE_SIZE * 2} video)`}
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

const VideoCardItem: React.FC<{
  lesson: VideoCatalogLessonItem;
  practiceMode?: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  className?: string;
}> = ({ lesson, practiceMode = "dictation", onSelectVideoLesson, className = "" }) => {
  const sentencesCount = lesson.totalSentences ?? 0;
  const modeLabel = practiceMode === "shadowing" ? "Nhại âm" : "Nghe chép";
  const countLabel =
    sentencesCount > 0 ? `${sentencesCount} câu · ${modeLabel}` : modeLabel;

  return (
    <EditorialMediaTile
      media={
        <VideoThumbnail
          externalId={lesson.externalId}
          fallbackUrl={lesson.thumbnailUrl}
          title={lesson.title}
        />
      }
      levelLabel={lesson.cefrLevel || "B1"}
      categoryLabel={lesson.category?.name || "Video"}
      durationLabel={lesson.durationFormatted}
      title={lesson.title}
      titleAs="h3"
      countLabel={countLabel}
      onSelect={() => onSelectVideoLesson?.(lesson)}
      className={className}
      footerActions={
        <Link
          href={`/study/listening-speaking/video/comprehension/${lesson.id}`}
          title="Làm bài Đọc hiểu AI +25 XP"
          className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-brand-text hover:underline py-0.5 shrink-0"
        >
          <BookOpen className="w-3 h-3 shrink-0" />
          <span>Đọc hiểu AI</span>
        </Link>
      }
    />
  );
};
