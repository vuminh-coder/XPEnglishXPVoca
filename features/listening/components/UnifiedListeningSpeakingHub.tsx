"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  CheckCircle2,
  X,
  Headphones,
  Mic,
  Play,
  MessagesSquare,
  Compass,
  Briefcase,
  Cpu,
  Target,
  SlidersHorizontal,
} from "lucide-react";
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
  type AudioTopicSlug,
  type AudioLevelFilter,
  type AudioSortOption,
} from "@/stores/audioCatalogStore";

type AudioSectionSlug = Exclude<AudioTopicSlug, "all" | "completed">;

interface AudioTopicMeta {
  slug: AudioSectionSlug;
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const AUDIO_TOPICS: Record<AudioSectionSlug, AudioTopicMeta> = {
  "daily-life": {
    slug: "daily-life",
    name: "Giao tiếp & Đời sống",
    Icon: MessagesSquare,
  },
  "travel-culture": {
    slug: "travel-culture",
    name: "Du lịch & Khám phá",
    Icon: Compass,
  },
  "business-career": {
    slug: "business-career",
    name: "Công việc & Kinh doanh",
    Icon: Briefcase,
  },
  "tech-academic": {
    slug: "tech-academic",
    name: "Công nghệ & Học thuật",
    Icon: Cpu,
  },
  toeic: {
    slug: "toeic",
    name: "Luyện nghe TOEIC",
    Icon: Target,
  },
};

const DICTATION_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life",
  "travel-culture",
  "toeic",
  "business-career",
  "tech-academic",
];

const SHADOWING_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life",
  "travel-culture",
  "business-career",
  "tech-academic",
  "toeic",
];

const AUDIO_LEVEL_FILTERS: readonly AudioLevelFilter[] = [
  "Tất cả",
  "A1-A2",
  "B1-B2",
  "C1-C2",
];

const AUDIO_SORT_OPTIONS: readonly { id: AudioSortOption; label: string }[] = [
  { id: "popular", label: "Phổ biến nhất" },
  { id: "shortest", label: "Ngắn gọn nhất" },
  { id: "title_asc", label: "Tên A → Z" },
];

function translateCategoryLabel(cat?: string): string {
  if (!cat) return "Giao tiếp hàng ngày";
  const map: Record<string, string> = {
    "Daily Conversations": "Giao tiếp hàng ngày",
    "Daily Life": "Đời sống hàng ngày",
    "Business & Work": "Công sở & Kinh doanh",
    Business: "Kinh doanh & Công sở",
    "Business Leadership": "Lãnh đạo & Điều hành",
    "Travel & Culture": "Du lịch & Văn hóa",
    Travel: "Du lịch & Khám phá",
    "Travel & Business": "Du lịch & Công tác",
    "Hospitality & Travel": "Lưu trú & Du lịch",
    Shopping: "Mua sắm & Đời sống",
    Healthcare: "Y tế & Sức khỏe",
    "Healthcare & Medicine": "Y tế & Y khoa",
    "Science & Tech": "Khoa học & Công nghệ",
    Technology: "Công nghệ & Đổi mới",
    "Software Engineering & Cloud": "Kỹ thuật phần mềm",
    "AI & Modern Ethics": "AI & Đạo đức số",
    "Health & Lifestyle": "Sức khỏe & Lối sống",
    Lifestyle: "Phong cách sống",
    Education: "Giáo dục & Học đường",
    Nature: "Thiên nhiên & Môi trường",
    Career: "Phát triển sự nghiệp",
    Finance: "Tài chính cá nhân",
    "Corporate Finance & M&A": "Tài chính doanh nghiệp",
    "Logistics & Trade": "Chuỗi cung ứng & Thương mại",
    "Startups & Investment": "Khởi nghiệp & Đầu tư",
    "Energy & Sustainability": "Năng lượng & Bền vững",
    "PR & Communications": "Truyền thông & PR",
    "Academic & IELTS": "Học thuật & IELTS",
    "Academic & Higher Education": "Giáo dục đại học",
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

function resolveAudioTopicSlug(lesson: any): AudioSectionSlug {
  const cat = String(lesson?.category || "").trim().toLowerCase();
  const title = String(lesson?.title || "").trim().toLowerCase();
  const combined = `${cat} ${title}`;

  if (
    cat === "travel" ||
    cat.includes("travel") ||
    cat.includes("hospitality") ||
    cat.includes("tourism") ||
    /(flight|airport|runway|boarding|airline|aircraft|hotel|housekeeping|resort|cruise|retreat|venue|convention|concierge|check-in|directions|metro|train ticket|passport)/.test(
      combined
    )
  ) {
    return "travel-culture";
  }

  if (
    cat.includes("logistics") ||
    /(supply chain|inventory|warehouse|customs|tariff|bill of lading|freight|incoterms|port congestion|container|letter of credit|assembly line|courier|fleet|fulfillment|intermodal|cargo|safety audit|safety compliance|project timeline|agricultural commodities|shipping)/.test(
      combined
    )
  ) {
    return "toeic";
  }

  if (
    cat === "technology" ||
    cat.includes("tech") ||
    cat.includes("healthcare") ||
    cat.includes("software") ||
    cat.includes("academic") ||
    cat.includes("ai &") ||
    cat === "ai" ||
    cat.includes("energy") ||
    cat.includes("science") ||
    /(cloud|devops|cybersecurity|phishing|api gateway|software|data analytics|ui\/ux|video game|edtech|payment gateway|fraud|it security|it project|system downtime|5g|fiber optic|artificial intelligence|neural|fintech|solar|wind turbine|renewable|nuclear|battery|pharmaceutical|clinical|pharma|doctor|patent|trademark|thesis|university|agritech|smart farming|sustainability|radiation)/.test(
      combined
    )
  ) {
    return "tech-academic";
  }

  if (
    cat.includes("business") ||
    cat.includes("career") ||
    cat.includes("work") ||
    cat.includes("office") ||
    cat.includes("finance") ||
    cat.includes("startup") ||
    cat.includes("investment") ||
    cat.includes("pr &") ||
    cat.includes("leadership") ||
    cat.includes("m&a") ||
    /(marketing|sales|product launch|onboarding|budget|expense|financial|revenue|performance review|client meeting|interview|recruitment|upskilling|leadership|workplace|press conference|crisis|rebranding|earnings|dividend|mutual fund|venture capital|acquisition|due diligence|loan|credit|tax audit|insurance|legal contract|nondisclosure|risk assessment|commercial lease|commercial property|office relocation|office building|conference keynote|central bank|packaging|supplier|export)/.test(
      combined
    )
  ) {
    return "business-career";
  }

  if (
    cat === "daily life" ||
    cat === "daily conversations" ||
    cat === "shopping" ||
    cat === "lifestyle" ||
    cat === "nature" ||
    /(bakery|breakfast|brunch|café|coffee|grocery|shopping|retail store|apparel|warranty|loyalty program|wellness|gym|fitness|yoga|pharmacy|cold medicine|roommate|chores|takeout|allergy|apartment hunting|lease utilities|internet outage|minimalist|digital detox|etiquette|hosting guests|health insurance|customer support|customer care|refund|restaurant|menu|open house|mortgage|residential property|parking|facility maintenance|hvac|family|morning routine|evening chores|apartment|emotions|hobbies|weather|colors|numbers|greetings|organic agriculture|cattle|media production)/.test(
      combined
    )
  ) {
    return "daily-life";
  }

  if (cat.includes("toeic") || cat.includes("ielts")) {
    return "toeic";
  }

  return "daily-life";
}

function formatAudioCardCategory(
  rawCat: string | undefined,
  topicSlug: AudioSectionSlug
): string {
  const catLower = String(rawCat || "").toLowerCase();
  if (catLower.includes("toeic") && topicSlug !== "toeic") {
    const shortTopicMap: Record<AudioSectionSlug, string> = {
      "daily-life": "Đời sống • TOEIC",
      "travel-culture": "Du lịch • TOEIC",
      "business-career": "Kinh doanh • TOEIC",
      "tech-academic": "Công nghệ • TOEIC",
      toeic: "TOEIC Nghe",
    };
    return shortTopicMap[topicSlug];
  }
  return translateCategoryLabel(rawCat);
}

function prioritizeCuratedLessonsFirst(items: any[]): any[] {
  const curatedDialogs: any[] = [];
  const toeicDrills: any[] = [];
  for (const item of items) {
    const id = String(item?.id || "").toLowerCase();
    if (id.startsWith("listen_toeic_") || id.startsWith("toeic-")) {
      toeicDrills.push(item);
    } else {
      curatedDialogs.push(item);
    }
  }
  return [...curatedDialogs, ...toeicDrills];
}

function matchesAudioLevelFilter(
  lessonLevel: string | undefined,
  filter: AudioLevelFilter
): boolean {
  if (filter === "Tất cả") return true;
  const lvl = String(lessonLevel || "B1").trim().toUpperCase();
  if (filter === "A1-A2") {
    return (
      lvl.includes("A1") ||
      lvl.includes("A2") ||
      lvl.includes("EASY") ||
      lvl.includes("BEGINNER")
    );
  }
  if (filter === "B1-B2") {
    return (
      lvl.includes("INTERMEDIATE") ||
      lvl === "B1" ||
      lvl === "B2" ||
      lvl === "B1-B2"
    );
  }
  return (
    lvl.includes("HARD") ||
    lvl.includes("ADVANCED") ||
    lvl === "C1" ||
    lvl === "C2" ||
    lvl === "C1-C2"
  );
}

function parseDurationToSeconds(duration?: string | number): number {
  if (typeof duration === "number" && Number.isFinite(duration)) return duration;
  const raw = String(duration || "").trim().toLowerCase();
  if (!raw) return 9999;
  if (raw.includes(":")) {
    const parts = raw
      .split(":")
      .map((p) => parseInt(p.replace(/\D/g, ""), 10));
    if (
      parts.length === 2 &&
      !Number.isNaN(parts[0]) &&
      !Number.isNaN(parts[1])
    ) {
      return parts[0] * 60 + parts[1];
    }
  }
  const num = parseFloat(raw.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(num)) return 9999;
  if (raw.includes("min") || raw.includes("phút") || raw.includes("m")) {
    return Math.round(num * 60);
  }
  return Math.round(num);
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
  activeHubMode,
  basePath = "/study/listening-speaking/audio",
}: UnifiedListeningSpeakingHubProps) {
  const selectedTopic = useAudioCatalogStore(
    (s) => s.filters?.audioTopic ?? "all"
  );
  const setSelectedTopic = useAudioCatalogStore((s) => s.setAudioTopic);
  const selectedLevel = useAudioCatalogStore(
    (s) => s.filters?.audioLevel ?? "Tất cả"
  );
  const setSelectedLevel = useAudioCatalogStore((s) => s.setAudioLevel);
  const sortBy = useAudioCatalogStore((s) => s.filters?.audioSortBy ?? "popular");
  const setSortBy = useAudioCatalogStore((s) => s.setAudioSortBy);

  const [isSwitchingTopic, setIsSwitchingTopic] = useState(false);
  const [showAllFilteredResults, setShowAllFilteredResults] = useState(false);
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

  const handleSelectTopic = useCallback(
    (topicSlug: AudioTopicSlug) => {
      if (topicSlug === selectedTopic) return;
      setIsSwitchingTopic(true);
      setSelectedTopic(topicSlug);
      setShowAllFilteredResults(false);
      setTimeout(() => {
        setIsSwitchingTopic(false);
      }, 150);
    },
    [selectedTopic, setSelectedTopic]
  );

  const handleResetFilters = useCallback(() => {
    setSelectedTopic("all");
    setSelectedLevel("Tất cả");
    setListingSearch("");
    setSortBy("popular");
    setShowAllFilteredResults(false);
  }, [setSelectedTopic, setSelectedLevel, setListingSearch, setSortBy]);

  const completedIdSet = useMemo(
    () => new Set(completedLessonIds.map(String)),
    [completedLessonIds]
  );

  const isLessonCompleted = useCallback(
    (lesson: any) =>
      lesson?.userStatus === "COMPLETED" ||
      completedIdSet.has(String(lesson?.id)),
    [completedIdSet]
  );

  const completedLessonsCount = useMemo(
    () => lessonsList.filter((l) => isLessonCompleted(l)).length,
    [lessonsList, isLessonCompleted]
  );

  const topicOrder = isShadowing
    ? SHADOWING_TOPIC_ORDER
    : DICTATION_TOPIC_ORDER;

  const topicCounts = useMemo(() => {
    const counts: Record<AudioSectionSlug, number> = {
      "daily-life": 0,
      "travel-culture": 0,
      "business-career": 0,
      "tech-academic": 0,
      toeic: 0,
    };
    for (const lesson of lessonsList) {
      const slug = resolveAudioTopicSlug(lesson);
      counts[slug] += 1;
    }
    return counts;
  }, [lessonsList]);

  const visibleTopicMetas = useMemo(
    () =>
      topicOrder
        .map((slug) => ({
          ...AUDIO_TOPICS[slug],
          count: topicCounts[slug],
        }))
        .filter((t) => t.count > 0),
    [topicOrder, topicCounts]
  );

  const isBrowsingAll =
    selectedTopic === "all" &&
    selectedLevel === "Tất cả" &&
    !listingSearch.trim() &&
    sortBy === "popular";

  const hasActiveFilters =
    selectedTopic !== "all" ||
    selectedLevel !== "Tất cả" ||
    listingSearch.trim() !== "" ||
    sortBy !== "popular";

  const orderedSections = useMemo(() => {
    return topicOrder
      .map((slug) => {
        const items = prioritizeCuratedLessonsFirst(
          lessonsList.filter((lesson) => resolveAudioTopicSlug(lesson) === slug)
        );
        if (items.length === 0) return null;
        return {
          topic: AUDIO_TOPICS[slug],
          items,
        };
      })
      .filter(
        (s): s is { topic: AudioTopicMeta; items: any[] } => Boolean(s)
      );
  }, [lessonsList, topicOrder]);

  const filteredLessons = useMemo(() => {
    let pool = lessonsList.filter((lesson) => {
      if (selectedTopic === "completed" && !isLessonCompleted(lesson)) {
        return false;
      }
      const topicSlug = resolveAudioTopicSlug(lesson);
      if (
        selectedTopic !== "all" &&
        selectedTopic !== "completed" &&
        topicSlug !== selectedTopic
      ) {
        return false;
      }
      if (!matchesAudioLevelFilter(lesson.level, selectedLevel)) {
        return false;
      }
      if (listingSearch.trim()) {
        const q = listingSearch.trim().toLowerCase();
        const translatedCat = formatAudioCardCategory(
          lesson.category,
          topicSlug
        ).toLowerCase();
        const topicName = AUDIO_TOPICS[topicSlug].name.toLowerCase();
        const matchesQuery =
          String(lesson.title || "").toLowerCase().includes(q) ||
          String(lesson.category || "").toLowerCase().includes(q) ||
          translatedCat.includes(q) ||
          topicName.includes(q) ||
          String(lesson.level || "").toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });

    if (sortBy === "shortest") {
      pool = [...pool].sort(
        (a, b) =>
          parseDurationToSeconds(a.duration) -
          parseDurationToSeconds(b.duration)
      );
    } else if (sortBy === "title_asc") {
      pool = [...pool].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    } else {
      pool = prioritizeCuratedLessonsFirst(pool);
    }

    return pool;
  }, [
    lessonsList,
    selectedTopic,
    selectedLevel,
    listingSearch,
    sortBy,
    isLessonCompleted,
  ]);

  const selectedTopicObj =
    selectedTopic !== "all" && selectedTopic !== "completed"
      ? AUDIO_TOPICS[selectedTopic]
      : null;

  const ActiveFilteredIcon =
    selectedTopic === "completed"
      ? CheckCircle2
      : selectedTopicObj
        ? selectedTopicObj.Icon
        : SlidersHorizontal;

  const activeFilteredTitle =
    selectedTopic === "completed"
      ? "Bài học đã hoàn thành"
      : selectedTopicObj
        ? selectedTopicObj.name
        : listingSearch.trim()
          ? `Kết quả tìm kiếm: “${listingSearch.trim()}”`
          : "Kết quả lọc bài học";

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE TOP HEADER (Hidden on Desktop >= 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={true}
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
                  className={`relative pb-2 pt-0.5 text-[0.8125rem] sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors select-none whitespace-nowrap ${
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
          <div className="space-y-6 select-none font-sans">
            {/* 1. CLEAN SEARCH & FILTERS TOOLBAR + UNIFIED TOPIC TABS (MATCHED WITH VIDEO) */}
            <div className="space-y-3">
              {/* ROW 1: Spacious Search + CEFR Level + Sort */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="relative flex-1 md:max-w-md min-w-0">
                  <label htmlFor="listening-speaking-search-input" className="sr-only">
                    Tìm kiếm bài luyện nghe nói audio
                  </label>
                  <Search className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="listening-speaking-search-input"
                    type="text"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder="Tìm bài audio theo chủ đề, tên bài, trình độ..."
                    aria-label="Tìm bài audio theo chủ đề, tên bài, trình độ"
                    className="w-full h-9 pl-9 pr-9 sm:pr-8 rounded-xl bg-surface-input border border-theme text-base sm:text-[0.8125rem] text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
                  />
                  {listingSearch && (
                    <button
                      type="button"
                      onClick={() => setListingSearch("")}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute right-0.5 sm:right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-1 inline-flex items-center justify-center rounded-md text-muted-theme hover:text-main cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                  {/* Compact Segmented CEFR Selector */}
                  <div
                    role="group"
                    aria-label="Lọc theo trình độ CEFR"
                    className="inline-flex items-center gap-0.5 bg-canvas-subtle p-1 rounded-xl border border-theme shrink-0"
                  >
                    {AUDIO_LEVEL_FILTERS.map((lvl) => {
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

                  {/* Rule #14: Direct Segmented Sort Pills (3 options -> no native dropdown) */}
                  <div
                    role="group"
                    aria-label="Sắp xếp bài audio"
                    className="inline-flex items-center gap-0.5 bg-canvas-subtle p-1 rounded-xl border border-theme shrink-0"
                  >
                    {AUDIO_SORT_OPTIONS.map((opt) => {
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
                      onClick={handleResetFilters}
                      className="h-9 px-2.5 rounded-xl text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Đặt lại
                    </button>
                  )}
                </div>
              </div>

              {/* ROW 2: Unbordered Topic Tabs — Single Horizontal Scroll Row */}
              <div
                role="tablist"
                aria-label="Chủ đề bài audio"
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scroll-smooth min-w-0"
              >
                <button
                  type="button"
                  onClick={() => handleSelectTopic("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    selectedTopic === "all"
                      ? "bg-brand text-[var(--color-primary-contrast)]"
                      : "text-sub hover:bg-surface-hover hover:text-main"
                  }`}
                >
                  <span>Tất cả</span>
                  <span
                    className={`font-mono text-[0.6875rem] tabular-nums ${
                      selectedTopic === "all"
                        ? "opacity-80"
                        : "text-muted-theme"
                    }`}
                  >
                    {lessonsList.length}
                  </span>
                </button>

                {visibleTopicMetas.map((topic) => {
                  const isActive = selectedTopic === topic.slug;
                  const TopicIcon = topic.Icon;
                  return (
                    <button
                      key={topic.slug}
                      type="button"
                      onClick={() => handleSelectTopic(topic.slug)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                        isActive
                          ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                          : "text-sub hover:bg-surface-hover hover:text-main"
                      }`}
                    >
                      <TopicIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? "text-[var(--color-primary-contrast)]" : "text-muted-theme"
                        }`}
                      />
                      <span>{topic.name}</span>
                      <span
                        className={`font-mono text-[0.6875rem] tabular-nums ${
                          isActive
                            ? "opacity-80"
                            : "text-muted-theme"
                        }`}
                      >
                        {topic.count}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handleSelectTopic("completed")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    selectedTopic === "completed"
                      ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                      : "text-sub hover:bg-surface-hover hover:text-main"
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      selectedTopic === "completed"
                        ? "text-[var(--color-primary-contrast)]"
                        : "text-emerald-text"
                    }`}
                  />
                  <span>Đã hoàn thành</span>
                  <span
                    className={`font-mono text-[0.6875rem] tabular-nums ${
                      selectedTopic === "completed"
                        ? "opacity-80"
                        : "text-muted-theme"
                    }`}
                  >
                    {completedLessonsCount}
                  </span>
                </button>
              </div>
            </div>

            {/* 2. AUDIO CATALOG CONTENT — NON-OVERLAPPING EDITORIAL TOPIC ROWS */}
            <AnimatePresence mode="wait">
              {isSwitchingTopic ? (
                <motion.div
                  key="audio-topic-shimmer"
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
              ) : isBrowsingAll ? (
                <motion.div
                  key={`audio-sections-${practiceMode}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-9"
                >
                  {orderedSections.map(({ topic, items }) => {
                    const TopicIcon = topic.Icon;
                    const headerLeft = (
                      <>
                        <TopicIcon className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0" />
                        <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                          {topic.name}
                        </h2>
                        <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                          ({items.length})
                        </span>
                      </>
                    );

                    if (items.length > EDITORIAL_PAGE_SIZE) {
                      return (
                        <EditorialCarouselRow
                          key={topic.slug}
                          headerLeft={headerLeft}
                          items={items}
                          ariaLabelPrefix={topic.name}
                          renderItem={(lesson) => (
                            <HubLessonCardItem
                              lesson={lesson}
                              practiceMode={practiceMode}
                              isSelected={lesson.id === selectedLessonId}
                              isCompleted={isLessonCompleted(lesson)}
                              onSelect={() => onSelectLesson(lesson.id)}
                            />
                          )}
                        />
                      );
                    }

                    return (
                      <section
                        key={topic.slug}
                        className="space-y-3.5 min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>

                        <div className={EDITORIAL_GRID_5_CLASS}>
                          {items.map((lesson) => (
                            <HubLessonCardItem
                              key={lesson.id}
                              lesson={lesson}
                              practiceMode={practiceMode}
                              isSelected={lesson.id === selectedLessonId}
                              isCompleted={isLessonCompleted(lesson)}
                              onSelect={() => onSelectLesson(lesson.id)}
                            />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </motion.div>
              ) : filteredLessons.length === 0 ? (
                <motion.div
                  key="audio-empty"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-16 px-4 text-center rounded-2xl border border-theme bg-surface space-y-3"
                >
                  {selectedTopic === "completed" ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-accent mx-auto opacity-50" />
                  ) : (
                    <Headphones className="w-8 h-8 text-muted-theme mx-auto opacity-50" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-main">
                      {selectedTopic === "completed"
                        ? "Bạn chưa hoàn thành bài học nào"
                        : "Không tìm thấy bài học phù hợp bộ lọc hiện tại"}
                    </p>
                    <p className="text-xs text-sub">
                      {selectedTopic === "completed"
                        ? `Hãy chọn một bài học ở mục Cơ bản hoặc Giao tiếp để bắt đầu luyện ${
                            isShadowing ? "Shadowing" : "Dictation"
                          } nhé!`
                        : "Hãy xóa bộ lọc hoặc thử từ khóa khác để xem toàn bộ kho bài audio."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Xem toàn bộ bài học
                  </button>
                </motion.div>
              ) : (
                <motion.section
                  key={`audio-filtered-${selectedTopic}-${selectedLevel}-${sortBy}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4 min-w-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <ActiveFilteredIcon className="w-4 h-4 text-brand-text shrink-0" />
                      <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                        {activeFilteredTitle}
                      </h2>
                      <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                        ({filteredLessons.length})
                      </span>
                    </div>
                  </div>

                  <div className={EDITORIAL_GRID_5_CLASS}>
                    {(showAllFilteredResults
                      ? filteredLessons
                      : filteredLessons.slice(0, EDITORIAL_PAGE_SIZE * 2)
                    ).map((lesson) => (
                      <HubLessonCardItem
                        key={lesson.id}
                        lesson={lesson}
                        practiceMode={practiceMode}
                        isSelected={lesson.id === selectedLessonId}
                        isCompleted={isLessonCompleted(lesson)}
                        onSelect={() => onSelectLesson(lesson.id)}
                      />
                    ))}
                  </div>
                  {filteredLessons.length > EDITORIAL_PAGE_SIZE * 2 && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAllFilteredResults((prev) => !prev)}
                        className="min-h-[2.75rem] sm:min-h-0 px-4 py-2 rounded-xl border border-theme bg-surface hover:bg-surface-hover text-xs font-bold text-brand-text transition-colors cursor-pointer"
                      >
                        {showAllFilteredResults
                          ? "Thu gọn danh sách"
                          : `Xem thêm (${filteredLessons.length - EDITORIAL_PAGE_SIZE * 2} bài)`}
                      </button>
                    </div>
                  )}
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        )}
      </PageEntranceWrapper>
    </div>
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
  const modeTag = practiceMode === "shadowing" ? "Nhại âm" : "Nghe chép";
  const HoverActionIcon = practiceMode === "shadowing" ? Mic : Play;
  const topicSlug = resolveAudioTopicSlug(lesson);

  return (
    <EditorialMediaTile
      media={
        <div className="relative w-full h-full">
          <LessonCoverImage
            lesson={lesson}
            aspectRatio="aspect-[16/10]"
            className="w-full h-full object-cover lg:group-hover:scale-[1.03] transition-transform duration-300"
            showBadge={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[var(--neutral-950)]/0 lg:group-hover:bg-[var(--neutral-950)]/20 transition-colors duration-200 flex items-center justify-center"
          >
            <div className="w-10 h-10 rounded-full bg-surface/95 text-brand-text shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-all duration-200">
              <HoverActionIcon
                className={`w-4 h-4 ${
                  practiceMode === "dictation" ? "fill-current ml-0.5" : ""
                }`}
              />
            </div>
          </div>
        </div>
      }
      levelLabel={formatLevelBadge(lesson.level)}
      categoryLabel={formatAudioCardCategory(lesson.category, topicSlug)}
      durationLabel={lesson.duration || "5 min"}
      title={lesson.title}
      titleAs="h3"
      countLabel={`${count} câu · ${modeTag}`}
      isSelected={isSelected}
      isCompleted={isCompleted}
      onSelect={onSelect}
    />
  );
}
