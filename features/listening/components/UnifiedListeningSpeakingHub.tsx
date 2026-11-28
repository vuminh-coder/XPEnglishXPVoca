"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Sparkles,
  CheckCircle2,
  X,
  Headphones,
  Mic,
  Video,
  FileText,
} from "lucide-react";
import { Button } from "@/shared/components/ui";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";
import { formatLevelBadge } from "./InteractiveTranscriptSidebar";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { VideoCatalogBrowseView } from "./VideoCatalogBrowseView";
import { StudyMediaHubTabs } from "./StudyMediaHubTabs";
import {
  EditorialCarouselRow,
  EditorialMediaTile,
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
} from "./EditorialMediaCatalog";
import {
  useAudioCatalogStore,
  type AudioCategoryTab,
} from "@/stores/audioCatalogStore";

const SECTION_LEVEL_LABEL_CLASS =
  "font-mono font-extrabold text-xs sm:text-[13px] tracking-tight pr-2.5 border-r border-theme leading-none shrink-0 whitespace-nowrap";

function translateCategoryLabel(cat?: string): string {
  if (!cat) return "Giao tiếp hàng ngày";
  const map: Record<string, string> = {
    "Daily Conversations": "Giao tiếp hàng ngày",
    "Daily Life": "Đời sống hàng ngày",
    "Business & Work": "Công sở & Kinh doanh",
    Business: "Kinh doanh & Công sở",
    "Travel & Culture": "Du lịch & Văn hóa",
    Travel: "Du lịch & Khám phá",
    Shopping: "Mua sắm & Đời sống",
    Healthcare: "Y tế & Sức khỏe",
    "Science & Tech": "Khoa học & Công nghệ",
    Technology: "Công nghệ & Đổi mới",
    "Health & Lifestyle": "Sức khỏe & Lối sống",
    "Academic & IELTS": "Học thuật & IELTS",
    Academic: "Học thuật & Nghiên cứu",
    "News & Society": "Tin tức & Xã hội",
    Entertainment: "Giải trí & Phim ảnh",
    "Toeic Listening Part 1": "TOEIC Nghe • Part 1",
    "Toeic Listening Part 2": "TOEIC Nghe • Part 2",
    "Toeic Listening Part 3": "TOEIC Nghe • Part 3",
    "Toeic Listening Part 4": "TOEIC Nghe • Part 4",
    "TOEIC Part 1": "TOEIC Nghe • Part 1",
    "TOEIC Part 2": "TOEIC Nghe • Part 2",
    "TOEIC Part 3": "TOEIC Nghe • Part 3",
    "TOEIC Part 4": "TOEIC Nghe • Part 4",
    "Ielts Listening Section 1": "IELTS Nghe • Section 1",
    "Ielts Listening Section 2": "IELTS Nghe • Section 2",
    "Ielts Listening Section 3": "IELTS Nghe • Section 3",
    "Ielts Listening Section 4": "IELTS Nghe • Section 4",
  };
  return map[cat] || cat;
}

export interface UnifiedListeningSpeakingHubProps {
  practiceMode: "dictation" | "shadowing";
  onPracticeModeChange: (mode: "dictation" | "shadowing") => void;
  lessonsList: any[];
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  listingSearch: string;
  setListingSearch: (s: string) => void;
  showCreateForm: boolean;
  setShowCreateForm: React.Dispatch<React.SetStateAction<boolean>>;
  createModeTab: "text" | "youtube";
  setCreateModeTab: (tab: "text" | "youtube") => void;
  youtubeUrl: string;
  setYoutubeUrl: (url: string) => void;
  newTitle: string;
  setNewTitle: (title: string) => void;
  newThumbnail: string;
  setNewThumbnail: (thumb: string) => void;
  newText: string;
  setNewText: (text: string) => void;
  newAccent: string;
  setNewAccent: (acc: string) => void;
  newLevel: string;
  setNewLevel: (lvl: string) => void;
  isExtractingYoutube: boolean;
  isCreatingLesson: boolean;
  handleCreateArticle: (e: React.FormEvent) => Promise<void>;
  displayedBasicLessons: any[];
  displayedAdvancedLessons: any[];
  activeHubMode?: "audio" | "video";
  basePath?: string;
}

export function UnifiedListeningSpeakingHub({
  practiceMode,
  onPracticeModeChange,
  lessonsList,
  selectedLessonId,
  onSelectLesson,
  completedLessonIds,
  listingSearch,
  setListingSearch,
  showCreateForm,
  setShowCreateForm,
  createModeTab,
  setCreateModeTab,
  youtubeUrl,
  setYoutubeUrl,
  newTitle,
  setNewTitle,
  newThumbnail,
  setNewThumbnail,
  newText,
  setNewText,
  newAccent,
  setNewAccent,
  newLevel,
  setNewLevel,
  isExtractingYoutube,
  isCreatingLesson,
  handleCreateArticle,
  displayedBasicLessons,
  displayedAdvancedLessons,
  activeHubMode,
  basePath = "/study/listening-speaking/audio",
}: UnifiedListeningSpeakingHubProps) {
  const activeCategoryTab = useAudioCatalogStore(
    (s) => s.filters.activeCategoryTab
  );
  const setActiveCategoryTab = useAudioCatalogStore(
    (s) => s.setActiveCategoryTab
  );
  const [isSwitchingCategory, setIsSwitchingCategory] = useState(false);
  const [mainHubMode, setMainHubMode] = useState<"standard" | "video_catalog">(
    "standard"
  );

  const effectiveHubMode =
    activeHubMode ||
    (basePath?.includes("/video")
      ? "video"
      : mainHubMode === "video_catalog"
        ? "video"
        : "audio");

  const isShadowing = practiceMode === "shadowing";

  const handleSelectCategoryTab = (tabId: AudioCategoryTab) => {
    if (tabId === activeCategoryTab) return;
    setIsSwitchingCategory(true);
    setActiveCategoryTab(tabId);
    setTimeout(() => {
      setIsSwitchingCategory(false);
    }, 150);
  };

  const completedLessons = useMemo(() => {
    return lessonsList.filter((l) => completedLessonIds.includes(l.id));
  }, [lessonsList, completedLessonIds]);

  const allBasicLessons = useMemo(() => {
    return lessonsList.filter((l) => {
      const lvl = (l.level || "A1").toUpperCase();
      return (
        lvl.includes("A1") ||
        lvl.includes("A2") ||
        lvl.includes("EASY") ||
        lvl.includes("BEGINNER")
      );
    });
  }, [lessonsList]);

  const allIntermediateLessons = useMemo(() => {
    return lessonsList.filter((l) => {
      const lvl = (l.level || "").toUpperCase();
      return (
        lvl.includes("INTERMEDIATE") ||
        lvl === "B1" ||
        lvl === "B2" ||
        lvl === "B1-B2"
      );
    });
  }, [lessonsList]);

  const allAdvancedLessons = useMemo(() => {
    return lessonsList.filter((l) => {
      const lvl = (l.level || "").toUpperCase();
      return (
        lvl.includes("HARD") ||
        lvl.includes("ADVANCED") ||
        lvl === "C1" ||
        lvl === "C2" ||
        lvl === "C1-C2"
      );
    });
  }, [lessonsList]);

  const filterTabs: { id: AudioCategoryTab; label: string }[] = [
    { id: "all", label: "Tất cả" },
    { id: "basic", label: "Cơ bản (A1-A2)" },
    { id: "intermediate", label: "Trung cấp (B1-B2)" },
    { id: "advanced", label: "Nâng cao (C1-C2)" },
    { id: "completed", label: "Đã hoàn thành" },
  ];

  const searchFilteredLessons = useMemo(() => {
    if (!listingSearch.trim()) return null;
    const query = listingSearch.toLowerCase();
    return lessonsList.filter(
      (l) =>
        l.title.toLowerCase().includes(query) ||
        (l.category && l.category.toLowerCase().includes(query)) ||
        (l.level && l.level.toLowerCase().includes(query))
    );
  }, [lessonsList, listingSearch]);

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE TOP HEADER (Hidden on Desktop >= 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={effectiveHubMode === "video"}
        searchProps={{
          value: listingSearch,
          onChange: (val) => setListingSearch(val),
          placeholder: "Tìm chủ đề, tên bài học...",
          onClear: () => setListingSearch(""),
          hideDesktopInput: true,
        }}
        rightDesktopContent={
          effectiveHubMode === "audio" ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowCreateForm((prev) => !prev)}
                className="h-9 px-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{showCreateForm ? "Đóng" : "Tạo bài"}</span>
              </button>
            </div>
          ) : undefined
        }
      >
        <StudySuiteNavTabs />
      </AppTopHeader>

      {/* 2. SPACIOUS CENTERED CATALOG CANVAS */}
      <PageEntranceWrapper className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 pb-24">
        {/* UNIFIED UNBOXED EDITORIAL HEADER + UNDERLINE MODE TABS */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2.5">
          <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
              Luyện Nghe – Nói
            </h1>
            <span className="hidden md:inline text-xs font-medium text-sub">
              {isShadowing
                ? "· Nhại âm theo người bản xứ & chấm phát âm AI 6 tiêu chí"
                : "· Nghe chép chính tả từng câu rèn phản xạ nghe sâu"}
            </span>
          </div>

          {/* 0ms Unboxed Underline Mode Tabs: Dictation | Shadowing */}
          <div
            role="tablist"
            aria-label="Chế độ luyện tập Nghe – Nói"
            className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
          >
            {(
              [
                {
                  id: "dictation" as const,
                  label: "Dictation",
                  icon: Headphones,
                },
                {
                  id: "shadowing" as const,
                  label: "Shadowing",
                  icon: Mic,
                },
              ] as const
            ).map((opt) => {
              const isActive = practiceMode === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onPracticeModeChange(opt.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      onPracticeModeChange(
                        practiceMode === "dictation" ? "shadowing" : "dictation"
                      );
                    }
                  }}
                  className={`relative pb-2 pt-0.5 text-[13px] sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors select-none whitespace-nowrap ${
                    isActive
                      ? "text-brand-text font-extrabold"
                      : "text-sub hover:text-main font-semibold"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{opt.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="listening-speaking-hub-mode-underline"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* MEDIA FORMAT UNDERLINE TABS (Audio vs Curated Video) */}
        <StudyMediaHubTabs
          branch="listening-speaking"
          practiceMode={practiceMode}
          activeMode={effectiveHubMode}
          onModeChange={(mode) =>
            setMainHubMode(mode === "video" ? "video_catalog" : "standard")
          }
        />

        {effectiveHubMode === "video" ? (
          <VideoCatalogBrowseView
            practiceMode={practiceMode}
            onSelectVideoLesson={(video) => {
              onSelectLesson(video.id);
            }}
          />
        ) : (
          <>
            {/* CLEAN UNIFIED FILTER & DESKTOP SEARCH BAR */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-1">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {filterTabs.map((tab) => {
                  const isActive = activeCategoryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectCategoryTab(tab.id)}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                        isActive
                          ? "bg-surface text-brand-text border border-brand shadow-2xs"
                          : "bg-surface text-sub border border-theme hover:bg-surface-hover"
                      }`}
                    >
                      {tab.label}
                      {tab.id === "completed" && completedLessons.length > 0 && (
                        <span
                          className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                            isActive
                              ? "bg-brand-tint text-brand-text"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {completedLessons.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Inline Search Input on Desktop */}
                <div className="hidden lg:block relative w-52 xl:w-68">
                  <Search className="w-3.5 h-3.5 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="listening-speaking-search-input"
                    type="text"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder="Tìm chủ đề, tên bài học, hội thoại..."
                    aria-label="Tìm chủ đề, tên bài học"
                    className="w-full h-9 pl-8.5 pr-7 rounded-xl bg-surface-input border border-theme text-xs font-medium text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface"
                  />
                  {listingSearch && (
                    <button
                      type="button"
                      onClick={() => setListingSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-theme hover:text-main cursor-pointer"
                      title="Xóa tìm kiếm"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Single Primary CTA on Toolbar (Rule #18) */}
                <button
                  type="button"
                  onClick={() => setShowCreateForm((prev) => !prev)}
                  className="hidden lg:inline-flex h-9 px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold shadow-xs items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{showCreateForm ? "Đóng tạo bài" : "Tạo bài AI"}</span>
                </button>
              </div>
            </div>

            {/* AI LESSON CREATION ACCORDION (Supports both Text & YouTube CC — usable in Dictation & Shadowing) */}
            <AnimatePresence>
              {showCreateForm && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateArticle}
                  className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-3.5 overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text pb-2.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        Tạo bài học AI dùng chung cho Dictation &amp; Shadowing
                      </span>
                    </div>

                    {/* Unboxed 2-value underline tabs */}
                    <div className="inline-flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setCreateModeTab("text")}
                        className={`pb-2.5 text-xs flex items-center gap-1.5 cursor-pointer transition-colors border-b-2 -mb-px ${
                          createModeTab === "text"
                            ? "border-brand text-brand-text font-bold"
                            : "border-transparent text-sub hover:text-main font-semibold"
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Từ văn bản</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreateModeTab("youtube")}
                        className={`pb-2.5 text-xs flex items-center gap-1.5 cursor-pointer transition-colors border-b-2 -mb-px ${
                          createModeTab === "youtube"
                            ? "border-brand text-brand-text font-bold"
                            : "border-transparent text-sub hover:text-main font-semibold"
                        }`}
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Từ YouTube CC</span>
                      </button>
                    </div>
                  </div>

                  {createModeTab === "youtube" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="new-youtube-url-input"
                          className="text-xs font-bold text-main"
                        >
                          1. Đường dẫn video YouTube có phụ đề tiếng Anh:
                        </label>
                        <input
                          id="new-youtube-url-input"
                          type="url"
                          required
                          className="w-full h-10 px-3.5 text-xs font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                          placeholder="https://www.youtube.com/watch?v=..."
                          value={youtubeUrl}
                          onChange={(e) => setYoutubeUrl(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="new-youtube-title-input"
                          className="text-xs font-bold text-main"
                        >
                          2. Tiêu đề tùy chọn (Không bắt buộc):
                        </label>
                        <input
                          id="new-youtube-title-input"
                          type="text"
                          className="w-full h-10 px-3.5 text-xs font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                          placeholder="Tự động lấy tên gốc từ YouTube nếu để trống..."
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label
                            htmlFor="new-article-title-input"
                            className="text-xs font-bold text-main"
                          >
                            1. Tiêu đề bài học (Title):
                          </label>
                          <input
                            id="new-article-title-input"
                            type="text"
                            required
                            className="w-full h-10 px-3.5 text-xs font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                            placeholder="VD: Daily Morning Routine in London..."
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor="new-article-thumbnail-input"
                            className="text-xs font-bold text-main"
                          >
                            2. Link ảnh Thumbnail (Không bắt buộc):
                          </label>
                          <input
                            id="new-article-thumbnail-input"
                            type="url"
                            className="w-full h-10 px-3.5 text-xs font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                            placeholder="https://images.unsplash.com/..."
                            value={newThumbnail}
                            onChange={(e) => setNewThumbnail(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="new-article-text-textarea"
                          className="text-xs font-bold text-main"
                        >
                          3. Nội dung đoạn văn tiếng Anh (English Text Content):
                        </label>
                        <textarea
                          id="new-article-text-textarea"
                          rows={3}
                          required
                          className="w-full p-3.5 text-xs font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                          placeholder="Today is a beautiful day. I really love learning English with AI..."
                          value={newText}
                          onChange={(e) => setNewText(e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        aria-label="Chọn giọng đọc Accent"
                        value={newAccent}
                        onChange={(e) => setNewAccent(e.target.value)}
                        className="h-8 px-3 text-xs font-semibold rounded-lg bg-surface-hover border border-theme text-main"
                      >
                        <option value="en-US">US Accent</option>
                        <option value="en-GB">UK Accent</option>
                        <option value="en-AU">AU Accent</option>
                      </select>

                      <select
                        aria-label="Chọn trình độ Level"
                        value={newLevel}
                        onChange={(e) => setNewLevel(e.target.value)}
                        className="h-8 px-3 text-xs font-semibold rounded-lg bg-surface-hover border border-theme text-main"
                      >
                        <option value="A1">Level A1</option>
                        <option value="A2">Level A2</option>
                        <option value="B1">Level B1</option>
                        <option value="B2">Level B2</option>
                        <option value="C1">Level C1</option>
                      </select>
                    </div>

                    <Button
                      variant="primary"
                      type="submit"
                      disabled={isCreatingLesson || isExtractingYoutube}
                      className="h-9 px-5 text-xs font-bold rounded-xl bg-brand hover:bg-brand-hover text-white shadow-xs active:scale-95 transition-transform cursor-pointer"
                    >
                      {isCreatingLesson || isExtractingYoutube
                        ? "Đang khởi tạo bài học..."
                        : createModeTab === "youtube"
                          ? "Tách phụ đề & Tạo bài"
                          : "Tạo bài học AI"}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* 4. LESSONS ROWS & FILTERED VIEWS */}
            <AnimatePresence mode="wait">
              {isSwitchingCategory ? (
                <motion.div
                  key="category-shimmer-sweep"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={EDITORIAL_GRID_5_CLASS}
                >
                  {Array.from({ length: EDITORIAL_PAGE_SIZE }, (_, i) => (
                    <EditorialTileSkeleton key={i} />
                  ))}
                </motion.div>
              ) : searchFilteredLessons ? (
                <motion.div
                  key="search-results"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-theme">
                    <h2 className="text-sm sm:text-base font-bold text-main">
                      Kết quả tìm kiếm cho: &ldquo;{listingSearch}&rdquo; (
                      {searchFilteredLessons.length} bài)
                    </h2>
                  </div>

                  {searchFilteredLessons.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl bg-surface border border-theme space-y-2">
                      <p className="text-sm font-bold text-main">
                        Không tìm thấy bài học phù hợp
                      </p>
                      <p className="text-xs text-sub">
                        Hãy thử tìm kiếm với từ khóa khác hoặc xóa ô tìm kiếm.
                      </p>
                    </div>
                  ) : (
                    <div className={EDITORIAL_GRID_5_CLASS}>
                      {searchFilteredLessons.map((lesson) => (
                        <HubLessonCardItem
                          key={lesson.id}
                          lesson={lesson}
                          practiceMode={practiceMode}
                          isSelected={lesson.id === selectedLessonId}
                          isCompleted={completedLessonIds.includes(lesson.id)}
                          onSelect={() => onSelectLesson(lesson.id)}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : activeCategoryTab === "basic" ? (
                <FilteredLevelGrid
                  keyId="all-basic-view"
                  badge="A1 - A2"
                  badgeClassName="text-brand-text"
                  title="Tất cả bài học cơ bản"
                  lessons={allBasicLessons}
                  practiceMode={practiceMode}
                  selectedLessonId={selectedLessonId}
                  completedLessonIds={completedLessonIds}
                  onSelectLesson={onSelectLesson}
                />
              ) : activeCategoryTab === "intermediate" ? (
                <FilteredLevelGrid
                  keyId="all-intermediate-view"
                  badge="B1 - B2"
                  badgeClassName="text-amber-600 dark:text-amber-400"
                  title="Tất cả bài học trung cấp"
                  lessons={allIntermediateLessons}
                  practiceMode={practiceMode}
                  selectedLessonId={selectedLessonId}
                  completedLessonIds={completedLessonIds}
                  onSelectLesson={onSelectLesson}
                />
              ) : activeCategoryTab === "advanced" ? (
                <FilteredLevelGrid
                  keyId="all-advanced-view"
                  badge="C1 - C2"
                  badgeClassName="text-violet-600 dark:text-violet-400"
                  title="Tất cả bài học nâng cao"
                  lessons={allAdvancedLessons}
                  practiceMode={practiceMode}
                  selectedLessonId={selectedLessonId}
                  completedLessonIds={completedLessonIds}
                  onSelectLesson={onSelectLesson}
                />
              ) : activeCategoryTab === "completed" ? (
                <motion.div
                  key="completed-view"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-theme">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`${SECTION_LEVEL_LABEL_CLASS} text-emerald-600 dark:text-emerald-400`}
                      >
                        ĐÃ HỌC
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-main tracking-tight">
                        Bài học bạn đã hoàn thành
                      </h2>
                    </div>
                    <span className="text-xs font-mono text-muted-theme">
                      {completedLessons.length} bài
                    </span>
                  </div>

                  {completedLessons.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl bg-surface border border-theme space-y-2">
                      <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500 opacity-40" />
                      <p className="font-bold text-sm text-main">
                        Bạn chưa hoàn thành bài học nào
                      </p>
                      <p className="text-xs text-sub">
                        Hãy chọn một bài học ở mục Cơ bản hoặc Trung cấp để bắt
                        đầu luyện {isShadowing ? "Shadowing" : "Dictation"} nhé!
                      </p>
                    </div>
                  ) : (
                    <div className={EDITORIAL_GRID_5_CLASS}>
                      {completedLessons.map((lesson) => (
                        <HubLessonCardItem
                          key={lesson.id}
                          lesson={lesson}
                          practiceMode={practiceMode}
                          isSelected={lesson.id === selectedLessonId}
                          isCompleted={true}
                          onSelect={() => onSelectLesson(lesson.id)}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="all-curated-view"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-7"
                >
                  <HorizontalHubRow
                    badge="A1 - A2"
                    badgeClassName="text-brand-text"
                    title="Bài học cơ bản"
                    subtitle={
                      isShadowing
                        ? "Mẫu câu ngắn, dễ nhại âm & bắt nhịp ngữ điệu"
                        : "Mẫu câu ngắn, giao tiếp nền tảng dễ nghe chép"
                    }
                    lessons={displayedBasicLessons}
                    practiceMode={practiceMode}
                    selectedLessonId={selectedLessonId}
                    completedLessonIds={completedLessonIds}
                    onSelectLesson={onSelectLesson}
                  />

                  <HorizontalHubRow
                    badge="B1 - B2"
                    badgeClassName="text-amber-600 dark:text-amber-400"
                    title="Bài học trung cấp"
                    subtitle="Giao tiếp công việc & đời sống hàng ngày"
                    lessons={allIntermediateLessons}
                    practiceMode={practiceMode}
                    selectedLessonId={selectedLessonId}
                    completedLessonIds={completedLessonIds}
                    onSelectLesson={onSelectLesson}
                  />

                  <HorizontalHubRow
                    badge="C1 - C2"
                    badgeClassName="text-violet-600 dark:text-violet-400"
                    title="Bài học nâng cao"
                    subtitle="Học thuật, phỏng vấn & thuyết trình tốc độ tự nhiên"
                    lessons={displayedAdvancedLessons}
                    practiceMode={practiceMode}
                    selectedLessonId={selectedLessonId}
                    completedLessonIds={completedLessonIds}
                    onSelectLesson={onSelectLesson}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </PageEntranceWrapper>
    </div>
  );
}

function FilteredLevelGrid({
  keyId,
  badge,
  badgeClassName,
  title,
  lessons,
  practiceMode,
  selectedLessonId,
  completedLessonIds,
  onSelectLesson,
}: {
  keyId: string;
  badge: string;
  badgeClassName: string;
  title: string;
  lessons: any[];
  practiceMode: "dictation" | "shadowing";
  selectedLessonId: string | null;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
}) {
  return (
    <motion.div
      key={keyId}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-theme">
        <div className="flex items-center gap-2.5">
          <span className={`${SECTION_LEVEL_LABEL_CLASS} ${badgeClassName}`}>
            {badge}
          </span>
          <h2 className="text-base sm:text-lg font-bold text-main tracking-tight">
            {title}
          </h2>
        </div>
        <span className="text-xs font-mono text-muted-theme">
          {lessons.length} bài
        </span>
      </div>

      <div className={EDITORIAL_GRID_5_CLASS}>
        {lessons.map((lesson) => (
          <HubLessonCardItem
            key={lesson.id}
            lesson={lesson}
            practiceMode={practiceMode}
            isSelected={lesson.id === selectedLessonId}
            isCompleted={completedLessonIds.includes(lesson.id)}
            onSelect={() => onSelectLesson(lesson.id)}
          />
        ))}
      </div>
    </motion.div>
  );
}

function HorizontalHubRow({
  badge,
  badgeClassName,
  title,
  subtitle,
  lessons,
  practiceMode,
  selectedLessonId,
  completedLessonIds,
  onSelectLesson,
}: {
  badge: string;
  badgeClassName: string;
  title: string;
  subtitle: string;
  lessons: any[];
  practiceMode: "dictation" | "shadowing";
  selectedLessonId: string | null;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
}) {
  return (
    <EditorialCarouselRow
      items={lessons}
      ariaLabelPrefix={title}
      headerLeft={
        <>
          <span className={`${SECTION_LEVEL_LABEL_CLASS} ${badgeClassName}`}>
            {badge}
          </span>
          <h2 className="text-[15px] sm:text-lg font-bold text-main tracking-tight truncate">
            {title}
          </h2>
          <span className="text-xs text-muted-theme hidden md:inline truncate">
            · {subtitle}
          </span>
        </>
      }
      renderItem={(lesson) => (
        <HubLessonCardItem
          lesson={lesson}
          practiceMode={practiceMode}
          isSelected={lesson.id === selectedLessonId}
          isCompleted={completedLessonIds.includes(lesson.id)}
          onSelect={() => onSelectLesson(lesson.id)}
        />
      )}
    />
  );
}

function HubLessonCardItem({
  lesson,
  practiceMode,
  isSelected,
  isCompleted,
  onSelect,
}: {
  lesson: any;
  practiceMode: "dictation" | "shadowing";
  isSelected: boolean;
  isCompleted: boolean;
  onSelect: () => void;
}) {
  const count = lesson.totalSentences || lesson.transcript?.length || 10;
  const modeTag = practiceMode === "shadowing" ? "Shadowing" : "Dictation";
  return (
    <EditorialMediaTile
      media={
        <LessonCoverImage
          lesson={lesson}
          className="w-full h-full object-cover lg:group-hover:scale-105 transition-transform duration-500"
          showBadge={false}
        />
      }
      levelLabel={formatLevelBadge(lesson.level)}
      categoryLabel={translateCategoryLabel(lesson.category)}
      durationLabel={lesson.duration || "5 min"}
      title={lesson.title}
      countLabel={`${count} câu · ${modeTag}`}
      isSelected={isSelected}
      isCompleted={isCompleted}
      onSelect={onSelect}
    />
  );
}
