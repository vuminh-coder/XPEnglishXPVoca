"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Video,
  Search,
  Sparkles,
  PlusCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Heart,
  Flame,
  Tv,
  Brain,
  Layers,
  Briefcase,
  Globe,
  ArrowRight,
} from "lucide-react";
import { VideoRequestModal } from "./VideoRequestModal";
import { VideoYouTubeImportModal } from "./VideoYouTubeImportModal";
import { VideoComprehensionQuizModal } from "./VideoComprehensionQuizModal";
import { VideoCategoryIcon } from "./VideoCategoryIcon";
import { getLessonCoverImage } from "../utils/lessonImageMapper";
import {
  EditorialCarouselRow,
  EditorialMediaTile,
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
} from "./EditorialMediaCatalog";
import {
  MOCK_VIDEO_LESSONS,
  MOCK_VIDEO_CATEGORIES,
} from "@/features/listening/data/videoCatalogMockData";
import {
  useVideoCatalogStore,
  buildLessonQueryKey,
  VideoCatalogCategory,
  VideoCatalogLessonItem,
} from "@/stores";

export type { VideoCatalogCategory, VideoCatalogLessonItem };

interface VideoCatalogBrowseViewProps {
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  practiceMode?: "dictation" | "shadowing";
}

const CEFR_LEVELS = ["Tất cả", "A1", "A2", "B1", "B2", "C1", "C2"];

const INITIAL_VIDEO_FALLBACK_LESSONS: VideoCatalogLessonItem[] = MOCK_VIDEO_LESSONS.map((l) => ({
  id: l.id,
  slug: l.slug,
  title: l.title,
  description: l.description,
  sourceType: l.sourceType,
  externalId: l.externalId,
  thumbnailUrl: l.thumbnailUrl,
  durationSeconds: l.durationSeconds,
  durationFormatted: l.durationFormatted,
  cefrLevel: l.cefrLevel,
  supportedTypes: l.supportedTypes,
  accent: l.accent,
  wpmSpeed: l.wpmSpeed,
  viewCount: l.viewCount,
  studyCount: l.studyCount,
  isCommunityCurated: false,
  hasFullData: !l.id.startsWith("mov_"),
  segmentCount: l.segments.length > 2 ? l.segments.length : 8,
  totalSentences: l.segments.length > 2 ? l.segments.length : 8,
  category: {
    id: l.categoryId,
    slug: l.categorySlug,
    name: l.categoryName,
  },
  playlist: null,
  createdAt: "2026-01-01T00:00:00.000Z",
}));

const INITIAL_VIDEO_FALLBACK_CATEGORIES: VideoCatalogCategory[] = MOCK_VIDEO_CATEGORIES.map(
  (c, idx) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description || "",
    icon: c.icon,
    orderIndex: idx,
    lessonCount: INITIAL_VIDEO_FALLBACK_LESSONS.filter((l) => l.category?.slug === c.slug).length,
    playlistCount: 1,
    playlists: [],
  })
);

export const VideoCatalogBrowseView: React.FC<VideoCatalogBrowseViewProps> = ({
  onSelectVideoLesson,
  practiceMode = "dictation",
}) => {
  // Global SWR Cache & Filter Store
  const storeCategories = useVideoCatalogStore((s) => s.categories);
  const categories =
    storeCategories && storeCategories.length > 0
      ? storeCategories
      : INITIAL_VIDEO_FALLBACK_CATEGORIES;
  const filters = useVideoCatalogStore((s) => s.filters);
  const setFilter = useVideoCatalogStore((s) => s.setFilter);
  const isLessonsLoading = useVideoCatalogStore((s) => s.isLessonsLoading);
  const fetchCategories = useVideoCatalogStore((s) => s.fetchCategories);
  const fetchLessons = useVideoCatalogStore((s) => s.fetchLessons);
  const invalidateCache = useVideoCatalogStore((s) => s.invalidateCache);

  const selectedCategory = filters.selectedCategory;
  const selectedLevel = filters.selectedLevel;
  const searchQuery = filters.searchQuery;
  const sortBy = filters.sortBy;

  const setSelectedCategory = (cat: string) => setFilter("selectedCategory", cat);
  const setSelectedLevel = (lvl: string) => setFilter("selectedLevel", lvl);
  const setSearchQuery = (q: string) => setFilter("searchQuery", q);

  // Synchronous Frame 0 Cache Hit with in-memory fallback (0ms instant UI return)
  const queryKey = buildLessonQueryKey(filters);
  const cachedLessons = useVideoCatalogStore((s) => s.lessonsCache[queryKey]?.data);
  const [rawLessons, setRawLessons] = useState<VideoCatalogLessonItem[]>(() =>
    cachedLessons && cachedLessons.length > 0 ? cachedLessons : INITIAL_VIDEO_FALLBACK_LESSONS
  );

  useEffect(() => {
    if (cachedLessons && cachedLessons.length > 0) {
      setRawLessons(cachedLessons);
    }
  }, [cachedLessons]);

  const lessons = useMemo(() => {
    if (cachedLessons && cachedLessons.length > 0) return cachedLessons;
    return rawLessons.filter((l) => {
      if (selectedCategory !== "all" && l.category?.slug !== selectedCategory) return false;
      if (
        selectedLevel !== "Tất cả" &&
        l.cefrLevel.toUpperCase() !== selectedLevel.toUpperCase()
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (
          !l.title.toLowerCase().includes(q) &&
          !(l.category?.name || "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [cachedLessons, rawLessons, selectedCategory, selectedLevel, searchQuery]);

  const isLoadingLessons = isLessonsLoading && lessons.length === 0;

  // Category horizontal scroll state
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkCategoryScroll = () => {
    if (categoryScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current;
      setCanScrollLeft(scrollLeft > 6);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
    }
  };

  useEffect(() => {
    checkCategoryScroll();
    window.addEventListener("resize", checkCategoryScroll);
    return () => window.removeEventListener("resize", checkCategoryScroll);
  }, [categories]);

  const handleScrollCategories = (direction: "left" | "right") => {
    if (categoryScrollRef.current) {
      const offset = direction === "left" ? -280 : 280;
      categoryScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
      setTimeout(checkCategoryScroll, 350);
    }
  };

  // Modals state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedQuizLesson, setSelectedQuizLesson] = useState<{ id: string; title: string } | null>(
    null
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLessons();
    }, 200);
    return () => clearTimeout(timer);
  }, [selectedCategory, selectedLevel, searchQuery, sortBy, fetchLessons]);

  const handleForceRefresh = async () => {
    invalidateCache("all");
    await Promise.all([
      fetchCategories({ forceRefresh: true }),
      fetchLessons(undefined, { forceRefresh: true }),
    ]);
  };

  const isBrowsingAll =
    selectedCategory === "all" &&
    !searchQuery.trim() &&
    selectedLevel === "Tất cả";

  const romanceLessons = useMemo(() => {
    return lessons.filter(
      (l) =>
        l.category?.slug === "romance-cinema" ||
        l.category?.id === "cat_romance_cinema"
    );
  }, [lessons]);

  const inspirationalLessons = useMemo(() => {
    return lessons.filter(
      (l) =>
        l.category?.slug === "inspirational-life" ||
        l.category?.id === "cat_inspirational_life"
    );
  }, [lessons]);

  const sitcomLessons = useMemo(() => {
    return lessons.filter(
      (l) =>
        l.category?.slug === "classic-sitcoms" ||
        l.category?.id === "cat_classic_sitcoms"
    );
  }, [lessons]);

  const animationLessons = useMemo(() => {
    return lessons.filter(
      (l) =>
        l.category?.slug === "animation-pixar-disney" ||
        l.category?.id === "cat_animation_pixar_disney"
    );
  }, [lessons]);

  const tedLessons = useMemo(() => {
    const tedSlugs = new Set(["ted-ed", "ielts-listening"]);
    return lessons.filter(
      (l) =>
        (l.hasFullData || !l.id.startsWith("mov_")) &&
        (tedSlugs.has(l.category?.slug || "") ||
          l.id.includes("julian_treasure") ||
          l.id.includes("simon_sinek") ||
          l.id.includes("matt_walker") ||
          l.id.includes("bilingual_brain") ||
          l.id.includes("alex_gendler") ||
          l.id.includes("habits") ||
          l.id.includes("steve_jobs"))
    );
  }, [lessons]);

  const businessTechLessons = useMemo(() => {
    const techSlugs = new Set(["science-tech", "finance-wealth", "career-business", "toeic-listening"]);
    return lessons.filter(
      (l) =>
        (l.hasFullData || !l.id.startsWith("mov_")) &&
        (techSlugs.has(l.category?.slug || "") ||
          l.id.includes("jensen_huang") ||
          l.id.includes("psychology_of_money") ||
          l.id.includes("careervidz") ||
          l.id.includes("meeting") ||
          l.id.includes("phone_call") ||
          l.id.includes("interstellar"))
    );
  }, [lessons]);

  const dailyLifeLessons = useMemo(() => {
    const excludedIds = new Set([
      ...tedLessons.map((l) => l.id),
      ...businessTechLessons.map((l) => l.id),
    ]);
    return lessons.filter(
      (l) => (l.hasFullData || !l.id.startsWith("mov_")) && !excludedIds.has(l.id)
    );
  }, [lessons, tedLessons, businessTechLessons]);

  return (
    <div className="space-y-7">
      {/* 1. COMPACT FILTER & SEARCH TOOLBAR (Removed bulky hero banner) */}
      <div className="space-y-3">
        {/* Category Chips Bar with Scroll Arrows (Desktop Gradient Fade, Mobile Touch Swipe) */}
        <div className="relative group/categories">
          {canScrollLeft && (
            <div className="hidden sm:flex items-center justify-start pr-5 absolute left-0 inset-y-0 z-20 bg-gradient-to-r from-[#fffefb] via-[#fffefb]/90 to-transparent dark:from-slate-950 dark:via-slate-950/90 pointer-events-none">
              <button
                type="button"
                onClick={() => handleScrollCategories("left")}
                className="pointer-events-auto w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#0059bb] transition-all cursor-pointer"
                aria-label="Cuộn danh mục sang trái"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}

          {canScrollRight && (
            <div className="hidden sm:flex items-center justify-end pl-5 absolute right-0 inset-y-0 z-20 bg-gradient-to-l from-[#fffefb] via-[#fffefb]/90 to-transparent dark:from-slate-950 dark:via-slate-950/90 pointer-events-none">
              <button
                type="button"
                onClick={() => handleScrollCategories("right")}
                className="pointer-events-auto w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#0059bb] transition-all cursor-pointer"
                aria-label="Cuộn danh mục sang phải"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div
            ref={categoryScrollRef}
            onScroll={checkCategoryScroll}
            className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar px-0.5 sm:pr-9"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border cursor-pointer select-none flex items-center gap-1.5 ${
                selectedCategory === "all"
                  ? "bg-[#0059bb] border-[#0059bb] text-white shadow-xs"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100/70"
              }`}
            >
              <Layers className={`w-3.5 h-3.5 shrink-0 ${selectedCategory === "all" ? "text-white" : "text-slate-500 dark:text-slate-400"}`} />
              <span>Tất cả chủ đề</span>
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border cursor-pointer select-none flex items-center gap-1.5 ${
                  selectedCategory === cat.slug
                    ? "bg-[#0059bb] border-[#0059bb] text-white shadow-xs"
                    : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100/70"
                }`}
              >
                <VideoCategoryIcon
                  slug={cat.slug}
                  iconName={cat.icon}
                  isActive={selectedCategory === cat.slug}
                  className="w-3.5 h-3.5 shrink-0"
                />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Filters: Search + Level + Suggest Video CTA */}
        <div className="hidden sm:flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1">
            {/* Search Input */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm video theo phim, trích đoạn, kênh..."
                aria-label="Tìm video theo phim, trích đoạn, kênh"
                className="w-full h-9 pl-9 pr-8 rounded-xl text-xs border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* CEFR Level filter */}
            <div className="h-9 flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60 relative">
              {CEFR_LEVELS.map((lvl) => {
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`relative px-2.5 h-full rounded-lg text-xs font-bold transition-colors cursor-pointer select-none z-10 ${
                      isActive
                        ? "text-[#0059bb] dark:text-sky-400 font-extrabold"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="videoCefrFilterIndicator"
                        className="absolute inset-0 rounded-lg bg-white dark:bg-slate-900 shadow-xs"
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{lvl}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Actions: Refresh + Suggest Video (Secondary) + Import YouTube (Single Primary CTA - Rule 18) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleForceRefresh}
              disabled={isLessonsLoading}
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              title="Làm mới danh sách video"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isLessonsLoading ? "animate-spin text-[#0059bb]" : "text-slate-500"
                }`}
              />
              <span className="hidden lg:inline">Làm mới</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Đề xuất video</span>
            </button>

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004899] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <Video className="w-4 h-4 stroke-[2.2]" />
              <span>Thêm Video YouTube</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Action Strip for Importing YouTube Video */}
        <div className="flex sm:hidden items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setIsRequestModalOpen(true)}
            className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Đề xuất</span>
          </button>
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="flex-1 h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004899] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Video className="w-4 h-4" />
            <span>Thêm Video YouTube</span>
          </button>
        </div>
      </div>

      {/* 2. VIDEO CONTENT CANVAS */}
      {isLoadingLessons ? (
        <div className={EDITORIAL_GRID_5_CLASS}>
          {Array.from({ length: EDITORIAL_PAGE_SIZE }, (_, i) => (
            <EditorialTileSkeleton key={i} includeActionsRow={true} />
          ))}
        </div>
      ) : lessons.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8">
          <Video className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-700" />
          <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">
            Không tìm thấy video nào phù hợp với bộ lọc hiện tại.
          </p>
          <p className="text-slate-500 mt-1">
            Hãy thử tìm từ khóa khác hoặc bấm &ldquo;Tất cả chủ đề&rdquo; để khám phá kho phim!
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedLevel("Tất cả");
              setSearchQuery("");
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-[#0059bb] hover:bg-[#004ba0] text-white cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            Xem tất cả video
          </button>
        </div>
      ) : isBrowsingAll ? (
        <div className="space-y-7">
          <HorizontalVideoTopicRow
            title="Phim Lãng Mạn & Cảm Xúc"
            icon={<Heart className="w-4.5 h-4.5 text-rose-500 fill-rose-500/15 shrink-0" />}
            categorySlug="romance-cinema"
            lessons={romanceLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Phim Truyền Cảm Hứng & Triết Lý Sống"
            icon={<Flame className="w-4.5 h-4.5 text-amber-500 fill-amber-500/15 shrink-0" />}
            categorySlug="inspirational-life"
            lessons={inspirationalLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Sitcom Kinh Điển & Hài Kịch Đời Sống"
            icon={<Tv className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />}
            categorySlug="classic-sitcoms"
            lessons={sitcomLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Hoạt Hình Pixar & Disney"
            icon={<Sparkles className="w-4.5 h-4.5 text-purple-500 fill-purple-500/15 shrink-0" />}
            categorySlug="animation-pixar-disney"
            lessons={animationLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Diễn Thuyết TED-Ed & Phát Triển Bản Thân"
            icon={<Brain className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
            categorySlug="ted-ed"
            lessons={tedLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Công Nghệ, Tài Chính & Phỏng Vấn Quốc Tế"
            icon={<Briefcase className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />}
            categorySlug="career-business"
            lessons={businessTechLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />

          <HorizontalVideoTopicRow
            title="Giao Tiếp Đời Thực, Du Lịch & Khám Phá BBC"
            icon={<Globe className="w-4.5 h-4.5 text-teal-600 dark:text-teal-400 shrink-0" />}
            categorySlug="daily-conversations"
            lessons={dailyLifeLessons}
            practiceMode={practiceMode}
            onSelectVideoLesson={onSelectVideoLesson}
            onViewCategory={(slug) => setSelectedCategory(slug)}
          />
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS}>
          {lessons.map((lesson) => (
            <VideoCardItem
              key={lesson.id}
              lesson={lesson}
              practiceMode={practiceMode}
              onSelectVideoLesson={onSelectVideoLesson}
            />
          ))}
        </div>
      )}

      {/* 3. MODALS */}
      <VideoRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />

      <VideoYouTubeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        practiceMode={practiceMode}
        onImportedLesson={(lessonId) => {
          onSelectVideoLesson?.({
            id: lessonId,
            slug: lessonId,
            title: "Bài học Video YouTube mới",
            description: null,
            externalId: "",
            thumbnailUrl: "",
            durationSeconds: 180,
            durationFormatted: "03:00",
            cefrLevel: "B1",
            supportedTypes: "BOTH",
            accent: "en-US",
            category: null,
            totalSentences: 1,
            viewCount: 0,
            hasFullData: true,
          });
        }}
      />

      {selectedQuizLesson && (
        <VideoComprehensionQuizModal
          isOpen={!!selectedQuizLesson}
          lessonId={selectedQuizLesson.id}
          lessonTitle={selectedQuizLesson.title}
          onClose={() => setSelectedQuizLesson(null)}
        />
      )}
    </div>
  );
};

function formatShortVideoCategoryName(name?: string, slug?: string): string {
  const s = (slug || "").toLowerCase();
  if (s.includes("romance")) return "Phim Lãng Mạn";
  if (s.includes("inspirational")) return "Phim Cảm Hứng";
  if (s.includes("sitcom")) return "Sitcom Hài Kịch";
  if (s.includes("animation")) return "Hoạt Hình Pixar";
  if (s.includes("ted")) return "Diễn Thuyết TED";
  if (s.includes("business") || s.includes("career") || s.includes("finance")) return "Kinh Doanh";
  if (s.includes("science") || s.includes("tech")) return "Công Nghệ";
  if (s.includes("daily")) return "Đời Sống Thực Tế";
  if (!name) return "Video Tiếng Anh";
  return name.split("&")[0].trim();
}

const VideoCardItem: React.FC<{
  lesson: VideoCatalogLessonItem;
  practiceMode?: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  className?: string;
}> = ({ lesson, practiceMode = "dictation", onSelectVideoLesson, className = "" }) => {
  return (
    <EditorialMediaTile
      className={className}
      titleAs="h4"
      media={
        <img
          src={lesson.thumbnailUrl}
          alt={lesson.title}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth === 120 && img.naturalHeight === 90) {
              img.src = getLessonCoverImage({
                id: lesson.id,
                title: lesson.title,
                category: lesson.category?.name || lesson.category?.slug,
              });
            }
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = getLessonCoverImage({
              id: lesson.id,
              title: lesson.title,
              category: lesson.category?.name || lesson.category?.slug,
            });
          }}
          className="w-full h-full object-cover lg:group-hover:scale-105 transition-transform duration-500"
        />
      }
      levelLabel={lesson.cefrLevel}
      categoryLabel={formatShortVideoCategoryName(lesson.category?.name, lesson.category?.slug)}
      durationLabel={lesson.durationFormatted}
      title={lesson.title}
      countLabel={`${lesson.totalSentences} câu`}
      onSelect={() => onSelectVideoLesson?.(lesson)}
      footerActions={
        <>
          <Link
            href={`/study/dictation/video/comprehension/${lesson.id}${
              practiceMode === "shadowing" ? "?from=shadowing" : ""
            }`}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
            title="Làm bài trắc nghiệm đọc hiểu AI • +25 XP"
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Đọc hiểu AI</span>
          </Link>

          <button
            type="button"
            onClick={() => onSelectVideoLesson?.(lesson)}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-600 dark:text-slate-300 lg:group-hover:text-[#0059bb] dark:lg:group-hover:text-sky-400 hover:underline cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Học Ngay</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </>
      }
    />
  );
};

interface HorizontalVideoTopicRowProps {
  title: string;
  icon: React.ReactNode;
  categorySlug: string;
  themeColor?: "rose" | "amber" | "blue" | "purple" | "emerald";
  lessons: VideoCatalogLessonItem[];
  practiceMode?: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  onViewCategory: (categorySlug: string) => void;
}

function HorizontalVideoTopicRow({
  title,
  icon,
  categorySlug,
  lessons,
  practiceMode = "dictation",
  onSelectVideoLesson,
  onViewCategory,
}: HorizontalVideoTopicRowProps) {
  return (
    <EditorialCarouselRow
      items={lessons}
      ariaLabelPrefix={title}
      includeActionsRowSkeleton={true}
      headerLeft={
        <button
          type="button"
          onClick={() => onViewCategory(categorySlug)}
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-left group cursor-pointer hover:opacity-85 transition-opacity"
          title={`Xem tất cả video ${title}`}
        >
          {icon}
          <h3 className="text-[15px] sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors">
            {title}
          </h3>
        </button>
      }
      renderItem={(lesson) => (
        <VideoCardItem
          lesson={lesson}
          practiceMode={practiceMode}
          onSelectVideoLesson={onSelectVideoLesson}
        />
      )}
    />
  );
}
