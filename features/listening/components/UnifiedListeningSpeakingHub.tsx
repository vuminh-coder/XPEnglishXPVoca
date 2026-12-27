"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Headphones, Mic } from "lucide-react";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { getDefaultAudioTopicsForMode } from "@/features/listening/data/audioCatalogTaxonomy";
import { getCuratedCategoriesForMode } from "@/features/listening/data/curatedVideoCatalog";
import {
  buildAudioTopicsSummaryKey,
  useAudioCatalogStore,
} from "@/stores/audioCatalogStore";
import {
  buildVideoCategoriesKey,
  useVideoCatalogStore,
} from "@/stores/videoCatalogStore";
import { AudioCatalogBrowseView } from "./AudioCatalogBrowseView";
import { VideoCatalogBrowseView } from "./VideoCatalogBrowseView";
import { StudyMediaHubTabs } from "./StudyMediaHubTabs";

export interface UnifiedListeningSpeakingHubProps {
  practiceMode: "dictation" | "shadowing";
  onPracticeModeChange: (mode: "dictation" | "shadowing") => void;
  lessonsList?: any[];
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  listingSearch: string;
  setListingSearch: (s: string) => void;
  activeHubMode?: "audio" | "video";
  basePath?: string;
  isLoadingCatalog?: boolean;
  userId?: string;
  isAuthResolved?: boolean;
}

export function UnifiedListeningSpeakingHub({
  practiceMode,
  onPracticeModeChange,
  selectedLessonId,
  onSelectLesson,
  completedLessonIds,
  listingSearch,
  setListingSearch,
  activeHubMode,
  basePath = "/study/listening-speaking/audio",
  userId,
  isAuthResolved = true,
}: UnifiedListeningSpeakingHubProps) {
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
  const topicSummariesByMode = useAudioCatalogStore((s) => s.topicSummariesByMode);
  const categoriesByMode = useVideoCatalogStore((s) => s.categoriesByMode);

  const audioCountBadge = useMemo(() => {
    const key = buildAudioTopicsSummaryKey(practiceMode, userId);
    const cachedTotal = topicSummariesByMode?.[key]?.data?.totalLessons;
    if (typeof cachedTotal === "number" && cachedTotal > 0) {
      return String(cachedTotal);
    }
    const defaults = getDefaultAudioTopicsForMode(practiceMode);
    return String(defaults.reduce((sum, t) => sum + (t.lessonsCount || 0), 0));
  }, [topicSummariesByMode, practiceMode, userId]);

  const videoCountBadge = useMemo(() => {
    const key = buildVideoCategoriesKey(practiceMode, userId);
    const cachedCats = categoriesByMode?.[key]?.data;
    const source =
      cachedCats && cachedCats.length > 0
        ? cachedCats
        : getCuratedCategoriesForMode(practiceMode);
    return String(source.reduce((sum, c) => sum + (c.lessonsCount || 0), 0));
  }, [categoriesByMode, practiceMode, userId]);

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
          audioCountBadge={audioCountBadge}
          videoCountBadge={videoCountBadge}
          onModeChange={(mode) =>
            setMainHubMode(mode === "video" ? "video_catalog" : "standard")
          }
        />

        {effectiveHubMode === "video" ? (
          <VideoCatalogBrowseView
            practiceMode={practiceMode}
            completedLessonIds={isAuthResolved ? completedLessonIds : []}
            userId={userId}
            isAuthResolved={isAuthResolved}
            onSelectVideoLesson={(video) => {
              onSelectLesson(video.id);
            }}
          />
        ) : (
          <AudioCatalogBrowseView
            practiceMode={practiceMode}
            selectedLessonId={selectedLessonId}
            onSelectLesson={onSelectLesson}
            completedLessonIds={isAuthResolved ? completedLessonIds : []}
            listingSearch={listingSearch}
            setListingSearch={setListingSearch}
            userId={userId}
            isAuthResolved={isAuthResolved}
          />
        )}
      </PageEntranceWrapper>
    </div>
  );
}
