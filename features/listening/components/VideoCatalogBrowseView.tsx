"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  RefreshCw,
  Video,
  Plus,
  PlusCircle,
  BookOpen,
  Play,
  SlidersHorizontal,
  ArrowRight,
  X,
  Film,
} from "lucide-react";
import { VideoRequestModal } from "./VideoRequestModal";
import { VideoYouTubeImportModal } from "./VideoYouTubeImportModal";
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
    <div className="relative w-full h-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
      {/* Shimmer Skeleton visible until image finishes decoding */}
      {!isLoaded && !hasFailed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-200/80 dark:bg-slate-800 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/50 dark:before:via-white/10 before:to-transparent"
        />
      )}

      {hasFailed ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-slate-100 to-blue-50/70 dark:from-slate-800 dark:to-slate-900 px-3 text-center">
          <Film className="w-6 h-6 text-[#0059bb]/60 dark:text-sky-400/60" />
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 line-clamp-1">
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
        className="pointer-events-none absolute inset-0 bg-slate-950/0 lg:group-hover:bg-slate-950/20 transition-colors duration-200 flex items-center justify-center"
      >
        <div className="w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 text-[#0059bb] dark:text-sky-400 shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-all duration-200">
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
    invalidateCache,
  } = useVideoCatalogStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("Tất cả");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("popular");

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    invalidateCache("all");
    await Promise.all([
      fetchCategories({ forceRefresh: true, mode: practiceMode }),
      fetchLessons(activeQueryFilters, { forceRefresh: true }),
    ]);
    setIsRefreshing(false);
  };

  const isBrowsingAll =
    selectedCategory === "all" &&
    selectedLevel === "Tất cả" &&
    !searchQuery.trim() &&
    sortBy === "popular";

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

  // Any custom / uncategorized user-imported lessons outside the 5 curated categories
  const extraCustomLessons = useMemo(() => {
    const curatedSlugs = new Set(DICTATION_CATEGORY_ORDER);
    return lessons.filter((l) => !l.category?.slug || !curatedSlugs.has(l.category.slug));
  }, [lessons]);

  const totalCategoryLessonCount = useMemo(
    () => categories.reduce((sum, c) => sum + (c.lessonsCount || 0), 0) || lessons.length,
    [categories, lessons.length]
  );

  const selectedCategoryObj = categories.find(
    (c) => c.slug === selectedCategory || c.id === selectedCategory
  );

  return (
    <div className="space-y-6 select-none font-sans">
      {/* 1. CLEAN TOP SEARCH / FILTERS / ACTIONS BAR + FULL-WIDTH CATEGORY CHIPS */}
      <div className="space-y-3">
        {/* ROW 1: Search + CEFR Level + Sort + Right Actions (zero clipping at 1280px+) */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
            <div className="relative flex-1 sm:max-w-[290px] xl:max-w-[320px] min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm video theo chủ đề, phim, diễn giả..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Compact CEFR Selector */}
            <div
              role="group"
              aria-label="Lọc theo trình độ CEFR"
              className="inline-flex items-center gap-0.5 bg-slate-100/90 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60 self-start sm:self-auto shrink-0"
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
                        ? "bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-400 shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            {/* Clean Sort Selector */}
            <div className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300 self-start sm:self-auto shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                aria-label="Sắp xếp video"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="dark:bg-slate-900">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right Actions: Refresh (Icon) + Suggest Video (Secondary) + Import YouTube (Single Primary CTA - Rule 18) */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              title="Làm mới danh sách video"
              aria-label="Làm mới danh sách video"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#0059bb]" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Đề xuất video</span>
            </button>

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0059bb] hover:bg-[#004696] text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs active:scale-[0.98]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Thêm Video YouTube</span>
            </button>
          </div>
        </div>

        {/* ROW 2: Unclipped Full-Width 5+1 Category Chips */}
        <div
          role="tablist"
          aria-label="Chủ đề video"
          className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-0.5 no-scrollbar min-w-0"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedCategory === "all"
                ? "bg-[#0059bb] text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
            }`}
          >
            Tất cả ({totalCategoryLessonCount})
          </button>

          {categories.map((cat) => {
            const isActive =
              selectedCategory === cat.slug || selectedCategory === cat.id;
            return (
              <button
                key={cat.id || cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-[#0059bb] text-white font-bold"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                }`}
              >
                <VideoCategoryIcon
                  slug={cat.slug}
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? "text-white" : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <span>{cat.name}</span>
                {typeof cat.lessonsCount === "number" && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive
                        ? "text-white/80"
                        : "text-slate-400 dark:text-slate-500"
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
                    className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0059bb] dark:text-sky-400 shrink-0"
                  />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                    {category.name}
                  </h2>
                  <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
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
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category.slug)}
                      className="text-xs font-semibold text-slate-500 hover:text-[#0059bb] dark:text-slate-400 dark:hover:text-sky-400 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                    >
                      <span>Xem mục này</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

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

            {extraCustomLessons.length > 0 && (
              <section className="space-y-3.5 min-w-0">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    Video đã thêm của bạn
                  </h2>
                  <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums">
                    ({extraCustomLessons.length})
                  </span>
                </div>
                <div className={EDITORIAL_GRID_5_CLASS}>
                  {extraCustomLessons.map((video) => (
                    <VideoCardItem
                      key={video.id}
                      lesson={video}
                      practiceMode={practiceMode}
                      onSelectVideoLesson={onSelectVideoLesson}
                    />
                  ))}
                </div>
              </section>
            )}
          </motion.div>
        ) : lessons.length === 0 ? (
          <motion.div
            key="video-empty"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-16 px-4 text-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40 space-y-3"
          >
            <Video className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Không tìm thấy video phù hợp bộ lọc hiện tại
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hãy xóa bộ lọc hoặc nhập liên kết YouTube có phụ đề để tạo bài học mới.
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
              className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-bold transition-colors cursor-pointer"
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
                    className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0"
                  />
                )}
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                  {selectedCategoryObj ? selectedCategoryObj.name : "Kết quả lọc video"}
                </h2>
                <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums">
                  ({lessons.length})
                </span>
              </div>

              {(selectedCategory !== "all" ||
                selectedLevel !== "Tất cả" ||
                searchQuery.trim() !== "") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedLevel("Tất cả");
                    setSearchQuery("");
                  }}
                  className="text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer shrink-0"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>

            <div className={EDITORIAL_GRID_5_CLASS}>
              {lessons.map((video) => (
                <VideoCardItem
                  key={video.id}
                  lesson={video}
                  practiceMode={practiceMode}
                  onSelectVideoLesson={onSelectVideoLesson}
                />
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Modals */}
      <VideoRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSuccess={() => {
          invalidateCache("lessons");
          void fetchLessons(activeQueryFilters, { forceRefresh: true });
        }}
      />

      <VideoYouTubeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        practiceMode={practiceMode}
        onImportedLesson={(lessonId) => {
          setIsImportModalOpen(false);
          invalidateCache("all");
          void fetchLessons(activeQueryFilters, { forceRefresh: true });
          const targetLesson = lessons.find((l) => l.id === lessonId) || {
            id: lessonId,
            slug: lessonId,
            title: "Video YouTube",
            description: null,
            externalId: lessonId.replace(/^yt_/, ""),
            thumbnailUrl: "",
            durationSeconds: 180,
            durationFormatted: "3:00",
            cefrLevel: "B1",
            supportedTypes: practiceMode === "shadowing" ? "SHADOWING" : "DICTATION",
            accent: "en-US",
            category: null,
            totalSentences: 0,
            viewCount: 0,
          };
          onSelectVideoLesson?.(targetLesson);
        }}
      />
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
        <div className="flex items-center justify-between gap-2 w-full pt-0.5">
          <Link
            href={`/study/comprehension/${lesson.id}`}
            title="Làm bài Đọc hiểu AI +25 XP"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline py-0.5 shrink-0"
          >
            <BookOpen className="w-3 h-3 shrink-0" />
            <span>Đọc hiểu AI</span>
          </Link>

          <button
            type="button"
            onClick={() => onSelectVideoLesson?.(lesson)}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer py-0.5 shrink-0"
          >
            <span>Học Ngay</span>
            <Play className="w-2.5 h-2.5 fill-current" />
          </button>
        </div>
      }
    />
  );
};
