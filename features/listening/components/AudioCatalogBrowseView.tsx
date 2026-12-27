"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  CheckCircle2,
  X,
  Headphones,
  Mic,
  SlidersHorizontal,
  Play,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import { inOrder, topDown } from "@/shared/lib/topDown";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { formatLevelBadge } from "./InteractiveTranscriptSidebar";
import { AudioTopicIcon } from "./AudioTopicIcon";
import { AudioTopicSectionSkeleton } from "./skeletons";
import {
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  useSmoothHorizontalCarousel,
} from "@/shared/hooks/useSmoothHorizontalCarousel";
import {
  EditorialMediaTile,
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
  chunkEditorialPages,
} from "./EditorialMediaCatalog";
import {
  AUDIO_TOPIC_META,
  AudioSectionSlug,
  AudioTopicSummary,
  formatAudioCardCategory,
  getAudioTopicOrderForMode,
  getDefaultAudioTopicsForMode,
  normalizeAudioTopicSlug,
  resolveAudioTopicSlug,
} from "@/features/listening/data/audioCatalogTaxonomy";
import {
  useAudioCatalogStore,
  buildAudioTopicsSummaryKey,
  DEFAULT_AUDIO_SECTION_LIMIT,
  type AudioTopicSlug,
  type AudioLevelFilter,
  type AudioSortOption,
} from "@/stores/audioCatalogStore";
import { useAuthStore } from "@/stores/authStore";

const SECTION_PAGE_SIZE = DEFAULT_AUDIO_SECTION_LIMIT;
const ALL_TOPIC_FETCH_LIMIT = 300;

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

interface TopicFetchState {
  status: "loading" | "success" | "error";
  items: any[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

function mergeDedupeAudioLessons(existing: any[], incoming: any[]): any[] {
  const seen = new Set<string>();
  const merged: any[] = [];
  for (const item of existing) {
    const id = item?.id ? String(item.id) : "";
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(item);
    }
  }
  for (const item of incoming) {
    const id = item?.id ? String(item.id) : "";
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(item);
    }
  }
  return merged;
}

function readTopicFromUrl(): AudioTopicSlug | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("topic");
    if (!raw) return null;
    const normalized = normalizeAudioTopicSlug(raw);
    if (normalized !== "all" || raw.trim().toLowerCase() === "all") {
      return normalized;
    }
    return null;
  } catch {
    return null;
  }
}

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

const AudioSectionCarouselDeck: React.FC<{
  topicSlug: AudioSectionSlug;
  topicName: string;
  items: any[];
  total: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onTriggerLoadMore: () => void;
  onRetryLoadMore: () => void;
  practiceMode: "dictation" | "shadowing";
  selectedLessonId: string | null;
  isAuthResolved: boolean;
  isLessonCompleted: (lesson: any) => boolean;
  onSelectLesson: (lessonId: string) => void;
  headerLeft: React.ReactNode;
}> = ({
  topicSlug,
  topicName,
  items,
  total,
  hasMore: propHasMore,
  isLoadingMore = false,
  loadMoreError,
  onTriggerLoadMore,
  onRetryLoadMore,
  practiceMode,
  selectedLessonId,
  isAuthResolved,
  isLessonCompleted,
  onSelectLesson,
  headerLeft,
}) => {
  const expectedTotal = Math.max(total, items.length);
  const hasMore = propHasMore && items.length < expectedTotal;
  const usesCarousel = expectedTotal > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, false),
    [items]
  );
  const desktopTotalPages = Math.max(1, Math.ceil(expectedTotal / EDITORIAL_PAGE_SIZE));

  const {
    scrollRef,
    currentPage,
    totalPages,
    canScrollLeft,
    canScrollRight,
    newlyAppendedStartIndex,
    scrollToDirection,
    handleScroll,
    handleKeyDown,
  } = useSmoothHorizontalCarousel({
    itemsCount: items.length,
    totalCount: expectedTotal,
    pagesCount: pages.length,
    desktopTotalPages,
    hasMore,
    pageSize: EDITORIAL_PAGE_SIZE,
    onTriggerLoadMore,
    enabled: usesCarousel,
  });

  const pendingSlotsCount = hasMore
    ? Math.min(EDITORIAL_PAGE_SIZE, Math.max(1, expectedTotal - items.length))
    : 0;

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">{headerLeft}</div>

        {usesCarousel && totalPages > 1 && (
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
              {Math.min(currentPage + 1, totalPages)}/{totalPages}
            </span>

            <button
              type="button"
              onClick={() => scrollToDirection("left")}
              disabled={!canScrollLeft}
              aria-label={`${topicName} - trang trước`}
              className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => scrollToDirection("right")}
              disabled={!canScrollRight}
              aria-label={`${topicName} - trang sau`}
              className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            >
              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        )}
      </div>

      {usesCarousel ? (
        <div
          className="relative"
          data-section-layout={topicSlug}
          aria-roledescription="carousel"
          onKeyDown={handleKeyDown}
        >
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={SMOOTH_CAROUSEL_TRACK_CLASS}
          >
            {pages.map((pageItems, pageIdx) => (
              <div key={pageIdx} className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
                {pageItems.map((lesson, itemIdx) => {
                  const globalIdx = pageIdx * EDITORIAL_PAGE_SIZE + itemIdx;
                  const isAppended = globalIdx >= newlyAppendedStartIndex;
                  return (
                    <div
                      key={lesson.id}
                      data-carousel-item="true"
                      className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                        isAppended ? " animate-carousel-card-in" : ""
                      }`}
                      style={
                        isAppended
                          ? { animationDelay: `${(itemIdx % EDITORIAL_PAGE_SIZE) * 30}ms` }
                          : undefined
                      }
                    >
                      <HubLessonCardItem
                        lesson={lesson}
                        practiceMode={practiceMode}
                        isSelected={lesson.id === selectedLessonId}
                        isAuthResolved={isAuthResolved}
                        isCompleted={isLessonCompleted(lesson)}
                        onSelect={() => onSelectLesson(lesson.id)}
                      />
                    </div>
                  );
                })}
              </div>
            ))}

            {hasMore && (
              <div data-carousel-pending="true" className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
                {loadMoreError ? (
                  <div
                    data-carousel-item="true"
                    role="alert"
                    className="w-full min-w-full shrink-0 snap-start sm:col-span-full rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <p className="text-xs sm:text-sm font-medium">{loadMoreError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onRetryLoadMore}
                      className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  </div>
                ) : (
                  Array.from({ length: pendingSlotsCount }, (_, idx) => (
                    <div
                      key={`pending-${idx}`}
                      data-carousel-item="true"
                      className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                        idx > 0 ? " hidden sm:block" : ""
                      }`}
                    >
                      <EditorialTileSkeleton
                        className={isLoadingMore ? "opacity-100" : "opacity-80"}
                      />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS} data-section-layout={topicSlug}>
          {items.map((lesson) => (
            <HubLessonCardItem
              key={lesson.id}
              lesson={lesson}
              practiceMode={practiceMode}
              isSelected={lesson.id === selectedLessonId}
              isAuthResolved={isAuthResolved}
              isCompleted={isLessonCompleted(lesson)}
              onSelect={() => onSelectLesson(lesson.id)}
            />
          ))}
        </div>
      )}
    </>
  );
};

export interface AudioCatalogBrowseViewProps {
  practiceMode: "dictation" | "shadowing";
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  listingSearch: string;
  setListingSearch: (s: string) => void;
  userId?: string;
  isAuthResolved?: boolean;
}

export const AudioCatalogBrowseView: React.FC<AudioCatalogBrowseViewProps> = ({
  practiceMode,
  selectedLessonId,
  onSelectLesson,
  completedLessonIds,
  listingSearch,
  setListingSearch,
  userId,
  isAuthResolved = true,
}) => {
  const isCheckingSession = useAuthStore((s) => s.isCheckingSession);
  const storeTopic = useAudioCatalogStore((s) => s.filters?.audioTopic ?? "all");
  const setStoreTopic = useAudioCatalogStore((s) => s.setAudioTopic);
  const selectedLevel = useAudioCatalogStore(
    (s) => s.filters?.audioLevel ?? "Tất cả"
  );
  const setSelectedLevel = useAudioCatalogStore((s) => s.setAudioLevel);
  const sortBy = useAudioCatalogStore((s) => s.filters?.audioSortBy ?? "popular");
  const setSortBy = useAudioCatalogStore((s) => s.setAudioSortBy);
  const topicSummariesByMode = useAudioCatalogStore((s) => s.topicSummariesByMode);
  const fetchAudioTopics = useAudioCatalogStore((s) => s.fetchAudioTopics);
  const fetchAudioTopicLessons = useAudioCatalogStore(
    (s) => s.fetchAudioTopicLessons
  );

  // Respect URL ?topic=<slug> on direct load/refresh, otherwise follow store filter
  const [urlTopicOverride, setUrlTopicOverride] = useState<AudioTopicSlug | null>(
    () => readTopicFromUrl()
  );
  const effectiveSelectedTopic: AudioTopicSlug = urlTopicOverride ?? storeTopic;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readTopicFromUrl() ?? "all";
      setUrlTopicOverride(null);
      setStoreTopic(fromUrl);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setStoreTopic]);

  const buildTopicHref = useCallback((slug: AudioTopicSlug) => {
    if (typeof window === "undefined") {
      return slug === "all"
        ? "/study/listening-speaking/audio"
        : `/study/listening-speaking/audio?topic=${encodeURIComponent(slug)}`;
    }
    const url = new URL(window.location.href);
    if (slug === "all") {
      url.searchParams.delete("topic");
    } else {
      url.searchParams.set("topic", slug);
    }
    const qs = url.searchParams.toString();
    return `${url.pathname}${qs ? `?${qs}` : ""}`;
  }, []);

  const selectTopic = useCallback(
    (slug: AudioTopicSlug) => {
      setUrlTopicOverride(null);
      setStoreTopic(slug);
      if (typeof window !== "undefined") {
        try {
          window.history.pushState(window.history.state, "", buildTopicHref(slug));
        } catch {}
      }
    },
    [setStoreTopic, buildTopicHref]
  );

  const handleResetFilters = useCallback(() => {
    setUrlTopicOverride(null);
    setStoreTopic("all");
    setSelectedLevel("Tất cả");
    setListingSearch("");
    setSortBy("popular");
    if (typeof window !== "undefined") {
      try {
        window.history.replaceState(window.history.state, "", buildTopicHref("all"));
      } catch {}
    }
  }, [setStoreTopic, setSelectedLevel, setListingSearch, setSortBy, buildTopicHref]);

  const orderedTopics = useMemo<AudioTopicSummary[]>(() => {
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId, {
      level: selectedLevel,
      search: listingSearch.trim(),
    });
    const cached = topicSummariesByMode?.[summaryKey]?.data?.topics;
    if (cached && cached.length > 0) {
      return [...cached].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    const snapshot = useAudioCatalogStore
      .getState()
      .getCachedTopicsSnapshot(practiceMode, userId, {
        level: selectedLevel,
        search: listingSearch.trim(),
      });
    if (snapshot?.data?.topics?.length) {
      return [...snapshot.data.topics].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    const baseKey = buildAudioTopicsSummaryKey(practiceMode, userId);
    const baseCached = topicSummariesByMode?.[baseKey]?.data?.topics;
    if (baseCached && baseCached.length > 0) {
      return [...baseCached].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    return getDefaultAudioTopicsForMode(practiceMode);
  }, [topicSummariesByMode, practiceMode, userId, selectedLevel, listingSearch]);

  const orderedTopicsRef = useRef<AudioTopicSummary[]>(orderedTopics);
  useEffect(() => {
    orderedTopicsRef.current = orderedTopics;
  }, [orderedTopics]);

  const filterSignature = useMemo(
    () =>
      `${practiceMode}__${selectedLevel}__${listingSearch.trim().toLowerCase()}__${sortBy}__${userId || "guest"}`,
    [practiceMode, selectedLevel, listingSearch, sortBy, userId]
  );

  const singleFilterSignature = useMemo(
    () => `${effectiveSelectedTopic}__${filterSignature}`,
    [effectiveSelectedTopic, filterSignature]
  );

  const readCachedOverviewMap = useCallback(
    (topicsList: AudioTopicSummary[]) => {
      const store = useAudioCatalogStore.getState();
      const map: Record<string, TopicFetchState> = {};
      let anyHit = false;
      for (const topic of topicsList) {
        const snap = store.getCachedTopicLessonsSequenceSnapshot({
          topic: topic.slug,
          tab: practiceMode,
          level: selectedLevel,
          search: listingSearch.trim(),
          sort: sortBy,
          limit: SECTION_PAGE_SIZE,
          userId,
        });
        if (snap) {
          anyHit = true;
          map[topic.slug] = {
            status: "success",
            items: snap.lessons,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
        }
      }
      return { map, anyHit };
    },
    [practiceMode, selectedLevel, listingSearch, sortBy, userId]
  );

  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, TopicFetchState>>
  >(() => {
    if (effectiveSelectedTopic !== "all") return {};
    const { map, anyHit } = readCachedOverviewMap(orderedTopics);
    if (!anyHit) return {};
    const initialMap: Record<string, TopicFetchState> = {};
    for (const topic of orderedTopics) {
      initialMap[topic.slug] = map[topic.slug] ?? {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 1,
        hasMore: false,
      };
    }
    return { [filterSignature]: initialMap };
  });

  const [singleTopicState, setSingleTopicState] = useState<{
    signature: string;
    state: TopicFetchState;
  } | null>(() => {
    if (effectiveSelectedTopic === "all") return null;
    const snap = useAudioCatalogStore.getState().getCachedTopicLessonsSnapshot({
      topic: effectiveSelectedTopic,
      tab: practiceMode,
      level: selectedLevel,
      search: listingSearch.trim(),
      sort: sortBy,
      limit: ALL_TOPIC_FETCH_LIMIT,
      userId,
    });
    if (!snap) return null;
    return {
      signature: singleFilterSignature,
      state: {
        status: "success",
        items: snap.data.lessons,
        total: snap.data.total,
        loadedPage: 1,
        hasMore: false,
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());

  const commitTopicState = useCallback(
    (sig: string, slug: string, next: TopicFetchState) => {
      setSectionStatesBySig((prev) => ({
        ...prev,
        [sig]: {
          ...(prev[sig] || {}),
          [slug]: next,
        },
      }));
    },
    []
  );

  // SWR + top-down reveal loader (`topics` -> topic 0..7):
  // - Fresh cache (<5m): renders 0ms with 0 network requests.
  // - Stale cache (>=5m): keeps cached cards visible (no skeleton flash) and refreshes silently.
  // - Cold miss: reveals sections strictly top-down via `inOrder` (15 items per topic; page 2+ on horizontal scroll only).
  useEffect(() => {
    const store = useAudioCatalogStore.getState();
    store.hydrateTopicCachesFromSession();

    if (isCheckingSession && !isAuthResolved) {
      return;
    }

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const isAllTopics = effectiveSelectedTopic === "all";
    const activeSig = isAllTopics ? filterSignature : singleFilterSignature;

    if (effectiveSelectedTopic === "completed" && !isAuthResolved) {
      setSingleTopicState({
        signature: activeSig,
        state: {
          status: "loading",
          items: [],
          total: 0,
          loadedPage: 1,
          hasMore: false,
        },
      });
      return () => {
        controller.abort();
      };
    }

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useAudioCatalogStore.getState();
      const topicsSnapshot = latestStore.getCachedTopicsSnapshot(practiceMode, userId, {
        level: selectedLevel,
        search: listingSearch.trim(),
      });
      const fallbackTopics = orderedTopicsRef.current;
      const orderedModeSlugs = getAudioTopicOrderForMode(practiceMode);
      const sourceTopics = topicsSnapshot?.data?.topics?.length
        ? topicsSnapshot.data.topics
        : fallbackTopics;

      const initialTopics: AudioTopicSummary[] = orderedModeSlugs.map((slug, idx) => {
        const existing = sourceTopics.find((t) => t.slug === slug);
        return existing
          ? { ...existing, orderIndex: idx }
          : {
              slug,
              name: AUDIO_TOPIC_META[slug].name,
              orderIndex: idx,
              lessonsCount: 15,
            };
      });

      if (!topicsSnapshot || topicsSnapshot.isStale) {
        void fetchAudioTopics({
          mode: practiceMode,
          userId,
          level: selectedLevel,
          search: listingSearch.trim(),
          forceRefresh: Boolean(topicsSnapshot?.isStale),
          signal,
        }).catch(() => initialTopics);
      }

      if (!isAllTopics) {
        const singleSnap = latestStore.getCachedTopicLessonsSnapshot({
          topic: effectiveSelectedTopic,
          tab: practiceMode,
          level: selectedLevel,
          search: listingSearch.trim(),
          sort: sortBy,
          limit: ALL_TOPIC_FETCH_LIMIT,
          userId,
        });

        if (singleSnap) {
          setSingleTopicState({
            signature: activeSig,
            state: {
              status: "success",
              items: singleSnap.data.lessons,
              total: singleSnap.data.total,
              loadedPage: 1,
              hasMore: false,
            },
          });
          if (singleSnap.isFresh) {
            return;
          }
        } else {
          setSingleTopicState({
            signature: activeSig,
            state: {
              status: "loading",
              items: [],
              total: 0,
              loadedPage: 1,
              hasMore: false,
            },
          });
        }

        void fetchAudioTopicLessons(
          {
            topic: effectiveSelectedTopic,
            tab: practiceMode,
            level: selectedLevel,
            search: listingSearch.trim(),
            sort: sortBy,
            limit: ALL_TOPIC_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: Boolean(singleSnap?.isStale), signal }
        ).then(
          (res) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            setSingleTopicState({
              signature: activeSig,
              state: {
                status: "success",
                items: res.lessons,
                total: res.total,
                loadedPage: 1,
                hasMore: false,
              },
            });
          },
          (err) => {
            if (
              signal.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== currentGen
            ) {
              return;
            }
            if (singleSnap) return;
            setSingleTopicState({
              signature: activeSig,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 1,
                hasMore: false,
                error: "Chưa tải được danh sách bài audio của mục này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedTopicLessonsSequenceSnapshot>
      > = {};
      const initialMap: Record<string, TopicFetchState> = {};
      let allFresh = true;

      for (const topic of initialTopics) {
        const snap = latestStore.getCachedTopicLessonsSequenceSnapshot({
          topic: topic.slug,
          tab: practiceMode,
          level: selectedLevel,
          search: listingSearch.trim(),
          sort: sortBy,
          limit: SECTION_PAGE_SIZE,
          userId,
        });
        snapsBySlug[topic.slug] = snap;
        if (snap) {
          initialMap[topic.slug] = {
            status: "success",
            items: snap.lessons,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
          if (snap.isStale) allFresh = false;
        } else {
          initialMap[topic.slug] = {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 1,
            hasMore: false,
          };
          allFresh = false;
        }
      }

      setSectionStatesBySig((prev) => ({
        ...prev,
        [activeSig]: initialMap,
      }));

      if (allFresh) {
        return;
      }

      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const topic of initialTopics) {
        const snap = snapsBySlug[topic.slug];
        if (snap?.isFresh) {
          previousReveal = inOrder(
            previousReveal,
            Promise.resolve({ ok: true as const, res: snap })
          );
          continue;
        }

        const topicPromise = fetchAudioTopicLessons(
          {
            topic: topic.slug,
            tab: practiceMode,
            level: selectedLevel,
            search: listingSearch.trim(),
            sort: sortBy,
            page: 1,
            limit: SECTION_PAGE_SIZE,
            userId,
          },
          { forceRefresh: Boolean(snap?.isStale), signal }
        ).then(
          (res) => ({ ok: true as const, res }),
          (err) => ({ ok: false as const, err })
        );

        previousReveal = inOrder(previousReveal, topicPromise).then((outcome) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          if (outcome.ok) {
            setSectionStatesBySig((prev) => {
              const prevSigMap = prev[activeSig] || {};
              const prevTopic = prevSigMap[topic.slug];
              const keepLoadedTail =
                prevTopic &&
                prevTopic.status === "success" &&
                prevTopic.items.length > SECTION_PAGE_SIZE;
              const merged = keepLoadedTail
                ? mergeDedupeAudioLessons(outcome.res.lessons, prevTopic.items)
                : outcome.res.lessons;
              const nextTotal = Math.max(outcome.res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                (typeof outcome.res.hasMore === "boolean"
                  ? outcome.res.hasMore
                  : merged.length < nextTotal);
              return {
                ...prev,
                [activeSig]: {
                  ...prevSigMap,
                  [topic.slug]: {
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: keepLoadedTail ? prevTopic.loadedPage : 1,
                    hasMore: nextHasMore,
                  },
                },
              };
            });
          } else {
            if (isAbortError(outcome.err) || snap) return;
            commitTopicState(activeSig, topic.slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 1,
              hasMore: false,
              error: "Chưa tải được mục này. Hãy thử lại.",
            });
          }
        });
      }
    };

    const searchDelayMs = listingSearch.trim() ? 180 : 0;
    const timer = setTimeout(run, searchDelayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    effectiveSelectedTopic,
    practiceMode,
    selectedLevel,
    listingSearch,
    sortBy,
    userId,
    isAuthResolved,
    isCheckingSession,
    filterSignature,
    singleFilterSignature,
    fetchAudioTopics,
    fetchAudioTopicLessons,
    commitTopicState,
  ]);

  const handleRetryTopic = useCallback(
    async (slug: AudioTopicSlug) => {
      const controller = abortControllerRef.current;
      const signal = controller?.signal;
      const currentGen = sequenceGenRef.current;
      const isAll = effectiveSelectedTopic === "all";
      const sig = isAll ? filterSignature : singleFilterSignature;

      if (isAll) {
        commitTopicState(sig, slug, {
          status: "loading",
          items: [],
          total: 0,
          loadedPage: 1,
          hasMore: false,
        });
      } else {
        setSingleTopicState({
          signature: sig,
          state: {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 1,
            hasMore: false,
          },
        });
      }

      try {
        const res = await fetchAudioTopicLessons(
          {
            topic: slug,
            tab: practiceMode,
            level: selectedLevel,
            search: listingSearch.trim(),
            sort: sortBy,
            page: 1,
            limit: isAll ? SECTION_PAGE_SIZE : ALL_TOPIC_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: true, signal }
        );
        if (signal?.aborted || sequenceGenRef.current !== currentGen) return;
        const nextHasMore =
          isAll &&
          res.lessons.length < res.total &&
          (typeof res.hasMore === "boolean" ? res.hasMore : res.lessons.length < res.total);
        const nextState: TopicFetchState = {
          status: "success",
          items: res.lessons,
          total: res.total,
          loadedPage: 1,
          hasMore: nextHasMore,
        };
        if (isAll) {
          commitTopicState(sig, slug, nextState);
        } else {
          setSingleTopicState({ signature: sig, state: nextState });
        }
      } catch (err) {
        if (
          signal?.aborted ||
          isAbortError(err) ||
          sequenceGenRef.current !== currentGen
        ) {
          return;
        }
        const errState: TopicFetchState = {
          status: "error",
          items: [],
          total: 0,
          loadedPage: 1,
          hasMore: false,
          error: "Chưa tải được mục này. Hãy thử lại.",
        };
        if (isAll) {
          commitTopicState(sig, slug, errState);
        } else {
          setSingleTopicState({ signature: sig, state: errState });
        }
      }
    },
    [
      effectiveSelectedTopic,
      filterSignature,
      singleFilterSignature,
      practiceMode,
      selectedLevel,
      listingSearch,
      sortBy,
      userId,
      fetchAudioTopicLessons,
      commitTopicState,
    ]
  );

  const completedIdSet = useMemo(
    () => new Set(completedLessonIds.map(String)),
    [completedLessonIds]
  );

  const isLessonCompleted = useCallback(
    (lesson: any) =>
      Boolean(
        isAuthResolved &&
          (lesson?.userStatus === "COMPLETED" || completedIdSet.has(String(lesson?.id)))
      ),
    [isAuthResolved, completedIdSet]
  );

  const currentStatesMap = useMemo(() => {
    const existing = sectionStatesBySig[filterSignature];
    if (existing) return existing;
    const { map } = readCachedOverviewMap(orderedTopics);
    return map;
  }, [sectionStatesBySig, filterSignature, readCachedOverviewMap, orderedTopics]);

  const currentStatesMapRef = useRef(currentStatesMap);
  useEffect(() => {
    currentStatesMapRef.current = currentStatesMap;
  }, [currentStatesMap]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on a topic
  const loadMoreAudioTopic = useCallback(
    (slug: AudioSectionSlug, forceRetry = false, snapshot?: TopicFetchState) => {
      const current = snapshot ?? currentStatesMapRef.current[slug];
      if (!current || current.status !== "success") return;
      if (!current.hasMore || current.items.length >= current.total) return;
      if (current.isLoadingMore) return;
      if (current.loadMoreError && !forceRetry) return;

      const nextPage = Math.max(1, current.loadedPage || 1) + 1;
      const sigSnapshot = filterSignature;
      const genSnapshot = sequenceGenRef.current;
      const flightKey = `${sigSnapshot}__${slug}__p:${nextPage}`;
      if (inFlightLoadMoreRef.current.has(flightKey)) return;

      inFlightLoadMoreRef.current.add(flightKey);
      const signal = abortControllerRef.current?.signal;

      setSectionStatesBySig((prev) => {
        const currentSigMap = prev[sigSnapshot] || {};
        const base = currentSigMap[slug] || current;
        return {
          ...prev,
          [sigSnapshot]: {
            ...currentSigMap,
            [slug]: {
              ...base,
              isLoadingMore: true,
              loadMoreError: undefined,
            },
          },
        };
      });

      void fetchAudioTopicLessons(
        {
          topic: slug,
          tab: practiceMode,
          level: selectedLevel,
          search: listingSearch.trim(),
          sort: sortBy,
          page: nextPage,
          limit: SECTION_PAGE_SIZE,
          userId,
        },
        { forceRefresh: forceRetry, signal }
      )
        .then(
          (res) => {
            if (signal?.aborted || sequenceGenRef.current !== genSnapshot) return;
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              const merged = mergeDedupeAudioLessons(base.items, res.lessons);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.lessons.length > 0 &&
                (typeof res.hasMore === "boolean" ? res.hasMore : merged.length < nextTotal);
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: nextPage,
                    hasMore: nextHasMore,
                    isLoadingMore: false,
                    loadMoreError: undefined,
                  },
                },
              };
            });
          },
          (err) => {
            if (
              signal?.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== genSnapshot
            ) {
              return;
            }
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    isLoadingMore: false,
                    loadMoreError: "Chưa tải thêm được bài học. Hãy thử lại.",
                  },
                },
              };
            });
          }
        )
        .finally(() => {
          inFlightLoadMoreRef.current.delete(flightKey);
        });
    },
    [filterSignature, practiceMode, selectedLevel, listingSearch, sortBy, userId, fetchAudioTopicLessons]
  );

  const loadingFlags = useMemo(
    () =>
      orderedTopics.map((topic) => {
        const st = currentStatesMap[topic.slug];
        return !st || st.status === "loading";
      }),
    [orderedTopics, currentStatesMap]
  );
  const canShowSection = topDown(loadingFlags);

  const totalTopicLessonCount = useMemo(() => {
    const isUnfiltered = selectedLevel === "Tất cả" && !listingSearch.trim();
    if (!isUnfiltered) {
      return orderedTopics.reduce((sum, t) => {
        const st = currentStatesMap[t.slug];
        return sum + (st?.status === "success" ? st.total : t.lessonsCount || 0);
      }, 0);
    }
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId, {
      level: selectedLevel,
      search: listingSearch.trim(),
    });
    const cachedSummary = topicSummariesByMode?.[summaryKey]?.data;
    if (cachedSummary && typeof cachedSummary.totalLessons === "number") {
      return cachedSummary.totalLessons;
    }
    return orderedTopics.reduce((sum, t) => sum + (t.lessonsCount || 0), 0);
  }, [
    orderedTopics,
    currentStatesMap,
    selectedLevel,
    listingSearch,
    topicSummariesByMode,
    practiceMode,
    userId,
  ]);

  const completedLessonsCount = useMemo(() => {
    if (!isAuthResolved) {
      return 0;
    }
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId, {
      level: selectedLevel,
      search: listingSearch.trim(),
    });
    const fromSummary = topicSummariesByMode?.[summaryKey]?.data?.completedCount;
    const baseKey = buildAudioTopicsSummaryKey(practiceMode, userId);
    const fromBaseSummary = topicSummariesByMode?.[baseKey]?.data?.completedCount;
    const serverCompleted =
      typeof fromSummary === "number"
        ? fromSummary
        : typeof fromBaseSummary === "number"
          ? fromBaseSummary
          : 0;
    return Math.max(serverCompleted, completedLessonIds.length);
  }, [
    isAuthResolved,
    topicSummariesByMode,
    practiceMode,
    userId,
    selectedLevel,
    listingSearch,
    completedLessonIds.length,
  ]);

  const hasActiveFilters =
    effectiveSelectedTopic !== "all" ||
    selectedLevel !== "Tất cả" ||
    listingSearch.trim() !== "" ||
    sortBy !== "popular";

  const activeSingleState: TopicFetchState = useMemo(() => {
    if (singleTopicState && singleTopicState.signature === singleFilterSignature) {
      return singleTopicState.state;
    }
    if (effectiveSelectedTopic !== "all") {
      const snap = useAudioCatalogStore.getState().getCachedTopicLessonsSnapshot({
        topic: effectiveSelectedTopic,
        tab: practiceMode,
        level: selectedLevel,
        search: listingSearch.trim(),
        sort: sortBy,
        limit: ALL_TOPIC_FETCH_LIMIT,
        userId,
      });
      if (snap) {
        return {
          status: "success",
          items: snap.data.lessons,
          total: snap.data.total,
          loadedPage: 1,
          hasMore: false,
        };
      }
    }
    return {
      status: "loading",
      items: [],
      total: 0,
      loadedPage: 1,
      hasMore: false,
    };
  }, [
    singleTopicState,
    singleFilterSignature,
    effectiveSelectedTopic,
    practiceMode,
    selectedLevel,
    listingSearch,
    sortBy,
    userId,
  ]);

  const selectedTopicObj =
    effectiveSelectedTopic !== "all" && effectiveSelectedTopic !== "completed"
      ? AUDIO_TOPIC_META[effectiveSelectedTopic]
      : null;

  const isShadowing = practiceMode === "shadowing";
  const singleTitle =
    effectiveSelectedTopic === "completed"
      ? "Bài học đã hoàn thành"
      : selectedTopicObj
        ? selectedTopicObj.name
        : "Danh sách bài audio";

  const staggerOffsets = useMemo(() => {
    return orderedTopics.reduce<{ offsets: number[]; total: number }>(
      (acc, topic) => {
        const rows = Math.min(Math.max(topic.lessonsCount || 5, 1), SECTION_PAGE_SIZE);
        return {
          offsets: [...acc.offsets, acc.total],
          total: acc.total + Math.min(rows, 2),
        };
      },
      { offsets: [], total: 0 }
    ).offsets;
  }, [orderedTopics]);

  return (
    <div className="space-y-6 select-none font-sans">
      {/* 1. CLEAN SEARCH & FILTERS TOOLBAR + UNIFIED TOPIC TABS (MATCHED WITH VIDEO) */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="relative flex-1 md:max-w-md min-w-0 flex items-center">
            <Search className="w-4 h-4 text-muted-theme absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="listening-speaking-search-input"
              type="text"
              value={listingSearch}
              onChange={(e) => setListingSearch(e.target.value)}
              placeholder="Tìm bài audio theo chủ đề, tên bài, trình độ..."
              aria-label="Tìm bài audio theo chủ đề, tên bài, trình độ"
              className={`w-full h-9 pl-10 ${
                listingSearch ? "pr-10" : "pr-4"
              } rounded-full bg-surface-input border border-theme text-base sm:text-[0.8125rem] text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand transition-colors`}
            />
            {listingSearch && (
              <button
                type="button"
                onClick={() => setListingSearch("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <div
              role="group"
              aria-label="Lọc theo trình độ CEFR"
              className="inline-flex items-center gap-0.5 h-9 bg-canvas-subtle p-1 rounded-full border border-theme shrink-0"
            >
              {AUDIO_LEVEL_FILTERS.map((lvl) => {
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`h-7 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center ${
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

            <div className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-theme bg-surface-input hover:bg-surface focus-within:bg-surface focus-within:border-brand text-xs text-sub transition-colors shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-muted-theme shrink-0" />
              <select
                aria-label="Sắp xếp bài audio"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as AudioSortOption)}
                className="bg-transparent font-semibold text-xs text-main focus:outline-none cursor-pointer pr-1"
              >
                {AUDIO_SORT_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--color-surface)] text-[var(--color-text-primary)]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="h-9 px-3 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>

        {/* ROW 2: Unbordered Topic Tabs */}
        <div
          role="tablist"
          aria-label="Chủ đề bài audio"
          className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scroll-smooth min-w-0"
        >
          <button
            type="button"
            onClick={() => selectTopic("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              effectiveSelectedTopic === "all"
                ? "bg-brand text-white"
                : "text-sub hover:bg-surface-hover hover:text-main"
            }`}
          >
            <span>Tất cả</span>
            <span
              className={`font-mono text-[0.6875rem] tabular-nums ${
                effectiveSelectedTopic === "all" ? "text-white/80" : "text-muted-theme"
              }`}
            >
              {totalTopicLessonCount}
            </span>
          </button>

          {orderedTopics.map((topic) => {
            const isActive = effectiveSelectedTopic === topic.slug;
            const st = currentStatesMap[topic.slug];
            const displayCount =
              st?.status === "success" ? st.total : topic.lessonsCount;
            return (
              <button
                key={topic.slug}
                type="button"
                onClick={() => selectTopic(topic.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-brand text-white font-bold"
                    : "text-sub hover:bg-surface-hover hover:text-main"
                }`}
              >
                <AudioTopicIcon
                  slug={topic.slug}
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? "text-white" : "text-muted-theme"
                  }`}
                />
                <span>{topic.name}</span>
                <span
                  className={`font-mono text-[0.6875rem] tabular-nums ${
                    isActive
                      ? "text-white/80"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {displayCount}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => selectTopic("completed")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              effectiveSelectedTopic === "completed"
                ? "bg-brand text-white font-bold"
                : "text-sub hover:bg-surface-hover hover:text-main"
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 shrink-0 ${
                effectiveSelectedTopic === "completed"
                  ? "text-white"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            />
            <span>Đã hoàn thành</span>
            <span
              className={`font-mono text-[0.6875rem] tabular-nums ${
                effectiveSelectedTopic === "completed"
                  ? "text-white/80"
                  : "text-slate-400 dark:text-slate-500"
              }`}
            >
              {completedLessonsCount}
            </span>
          </button>
        </div>
      </div>

      {/* 2. AUDIO CATALOG SECTIONS — Unboxed Headers Visible Immediately, Top-Down Sequential Reveal */}
      <AnimatePresence initial={false} mode="wait">
        {effectiveSelectedTopic === "all" ? (
          <div key={`audio-sections-${practiceMode}`} className="space-y-9">
            {orderedTopics.map((topic, idx) => {
              const catState = currentStatesMap[topic.slug];
              const isRevealed =
                canShowSection(idx) &&
                Boolean(catState) &&
                catState.status !== "loading";
              const expectedRows =
                selectedLevel === "Tất cả" && !listingSearch.trim()
                  ? Math.min(Math.max(topic.lessonsCount || 5, 1), SECTION_PAGE_SIZE)
                  : Math.min(Math.max(topic.lessonsCount || 5, 1), EDITORIAL_PAGE_SIZE);

              const headerLeft = (
                <>
                  <AudioTopicIcon
                    slug={topic.slug}
                    className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0"
                  />
                  <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                    {topic.name}
                  </h2>
                  {isRevealed && catState?.status === "success" ? (
                    <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                      ({catState.total})
                    </span>
                  ) : (
                    <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
                  )}
                </>
              );

              return (
                <section
                  key={topic.slug}
                  data-audio-topic={topic.slug}
                  className="space-y-3.5 min-w-0"
                >
                  {!isRevealed ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>
                        {expectedRows > EDITORIAL_PAGE_SIZE && (
                          <div
                            className="flex items-center gap-1.5 shrink-0 opacity-40"
                            aria-hidden="true"
                          >
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                            </span>
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                            </span>
                          </div>
                        )}
                      </div>
                      <AudioTopicSectionSkeleton
                        rows={expectedRows}
                        from={staggerOffsets[idx] || 0}
                      />
                    </>
                  ) : catState?.status === "error" ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>
                      </div>
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <p className="text-xs sm:text-sm font-medium">
                            {catState.error || "Chưa tải được mục này. Hãy thử lại."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRetryTopic(topic.slug)}
                          className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Thử lại</span>
                        </button>
                      </div>
                    </>
                  ) : catState?.items.length === 0 ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>
                      </div>
                      <p className="py-6 text-xs sm:text-sm text-sub text-center">
                        Mục này chưa có bài audio phù hợp bộ lọc hiện tại.
                      </p>
                    </>
                  ) : (
                    <AudioSectionCarouselDeck
                      key={`${topic.slug}-${filterSignature}`}
                      topicSlug={topic.slug}
                      topicName={topic.name}
                      items={catState.items}
                      total={catState.total}
                      hasMore={catState.hasMore}
                      isLoadingMore={catState.isLoadingMore}
                      loadMoreError={catState.loadMoreError}
                      onTriggerLoadMore={() => loadMoreAudioTopic(topic.slug, false, catState)}
                      onRetryLoadMore={() => loadMoreAudioTopic(topic.slug, true, catState)}
                      practiceMode={practiceMode}
                      selectedLessonId={selectedLessonId}
                      isAuthResolved={isAuthResolved}
                      isLessonCompleted={isLessonCompleted}
                      onSelectLesson={onSelectLesson}
                      headerLeft={headerLeft}
                    />
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <motion.section
            key={`audio-single-${effectiveSelectedTopic}-${practiceMode}-${selectedLevel}-${sortBy}`}
            data-audio-topic={effectiveSelectedTopic}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-4 min-w-0"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap min-h-8">
              <div className="flex items-center gap-2 min-w-0">
                {effectiveSelectedTopic === "completed" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  selectedTopicObj && (
                    <AudioTopicIcon
                      slug={selectedTopicObj.slug}
                      className="w-4 h-4 text-brand-text shrink-0"
                    />
                  )
                )}
                <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                  {singleTitle}
                </h2>
                {activeSingleState.status === "success" ? (
                  <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                    ({activeSingleState.total})
                  </span>
                ) : (
                  <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
                )}
              </div>

              <Link
                href={buildTopicHref("all")}
                onClick={(e) => {
                  if (
                    !e.metaKey &&
                    !e.ctrlKey &&
                    !e.shiftKey &&
                    !e.altKey &&
                    e.button === 0
                  ) {
                    e.preventDefault();
                    selectTopic("all");
                  }
                }}
                className="h-8 px-3 rounded-full border border-theme bg-surface text-xs font-semibold text-sub hover:text-brand-text hover:border-brand/50 inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tất cả chủ đề</span>
              </Link>
            </div>

            {activeSingleState.status === "loading" ? (
              <AudioTopicSectionSkeleton rows={5} from={0} />
            ) : activeSingleState.status === "error" ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="text-xs sm:text-sm font-medium">
                    {activeSingleState.error ||
                      "Chưa tải được danh sách bài audio của mục này. Hãy thử lại."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRetryTopic(effectiveSelectedTopic)}
                  className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : activeSingleState.items.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-3">
                {effectiveSelectedTopic === "completed" ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-50" />
                ) : (
                  <Headphones className="w-8 h-8 text-muted-theme mx-auto opacity-50" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-bold text-main">
                    {effectiveSelectedTopic === "completed"
                      ? "Bạn chưa hoàn thành bài học nào"
                      : "Không tìm thấy bài audio phù hợp bộ lọc hiện tại"}
                  </p>
                  <p className="text-xs text-sub">
                    {effectiveSelectedTopic === "completed"
                      ? `Hãy chọn một bài học ở mục Giao tiếp để bắt đầu luyện ${
                          isShadowing ? "Shadowing" : "Dictation"
                        } nhé!`
                      : "Hãy xóa bộ lọc hoặc quay lại toàn bộ danh mục bài audio."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Xem toàn bộ bài học
                </button>
              </div>
            ) : (
              <div className={EDITORIAL_GRID_5_CLASS}>
                {activeSingleState.items.map((lesson) => (
                  <HubLessonCardItem
                    key={lesson.id}
                    lesson={lesson}
                    practiceMode={practiceMode}
                    isSelected={lesson.id === selectedLessonId}
                    isAuthResolved={isAuthResolved}
                    isCompleted={isLessonCompleted(lesson)}
                    onSelect={() => onSelectLesson(lesson.id)}
                  />
                ))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

function HubLessonCardItem({
  lesson,
  practiceMode,
  isSelected,
  isAuthResolved,
  isCompleted,
  onSelect,
}: {
  lesson: any;
  practiceMode: "dictation" | "shadowing";
  isSelected: boolean;
  isAuthResolved: boolean;
  isCompleted: boolean;
  onSelect: () => void;
}) {
  const count = lesson.totalSentences || lesson.transcript?.length || 10;
  const modeTag = practiceMode === "shadowing" ? "Nhại âm" : "Nghe chép";
  const HoverActionIcon = practiceMode === "shadowing" ? Mic : Play;
  const topicSlug =
    AUDIO_TOPIC_META[lesson?._topicSlug as AudioSectionSlug]?.slug ||
    resolveAudioTopicSlug(lesson);
  const completedCount =
    typeof lesson?.completedSentencesCount === "number"
      ? lesson.completedSentencesCount
      : 0;
  const inProgressText =
    isAuthResolved && !isCompleted && completedCount > 0 && count > 0
      ? `${Math.min(completedCount, count)}/${count}`
      : null;

  return (
    <EditorialMediaTile
      media={
        <div className="relative w-full h-full">
          <LessonCoverImage
            lesson={lesson}
            aspectRatio="aspect-[16/10]"
            className="w-full h-full object-cover"
            showBadge={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-slate-950/0 lg:group-hover:bg-slate-950/20 transition-colors duration-200 flex items-center justify-center"
          >
            <div className="w-10 h-10 rounded-full bg-surface/95 text-brand-text shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-[transform,opacity] duration-200 ease-out">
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
      titleClassName="min-h-[2.75em]"
      countLabel={`${count} câu · ${modeTag}`}
      isSelected={isSelected}
      isCompleted={isCompleted}
      inProgressText={inProgressText}
      onSelect={onSelect}
    />
  );
}
