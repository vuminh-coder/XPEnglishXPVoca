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
  EditorialMediaTile,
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
  isValidAudioSectionSlug,
} from "@/features/listening/data/audioCatalogTaxonomy";
import {
  useAudioCatalogStore,
  buildAudioTopicsSummaryKey,
  type AudioTopicSlug,
  type AudioLevelFilter,
  type AudioSortOption,
} from "@/stores/audioCatalogStore";
import { useAuthStore } from "@/stores/authStore";

const SECTION_PAGE_SIZE = 8;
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
  error?: string;
}

function readTopicFromUrl(): AudioTopicSlug | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("topic");
    if (!raw) return null;
    if (raw === "all" || raw === "completed" || isValidAudioSectionSlug(raw)) {
      return raw;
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
  viewAllHref: string;
  onViewAllClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  practiceMode: "dictation" | "shadowing";
  selectedLessonId: string | null;
  isLessonCompleted: (lesson: any) => boolean;
  onSelectLesson: (lessonId: string) => void;
  headerLeft: React.ReactNode;
}> = ({
  topicSlug,
  topicName,
  items,
  total,
  viewAllHref,
  onViewAllClick,
  practiceMode,
  selectedLessonId,
  isLessonCompleted,
  onSelectLesson,
  headerLeft,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  const visibleItems = useMemo(() => items.slice(0, SECTION_PAGE_SIZE), [items]);
  const usesCarousel = visibleItems.length > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => chunkEditorialPages(visibleItems, EDITORIAL_PAGE_SIZE, false),
    [visibleItems]
  );
  const totalPages = isMobileView ? visibleItems.length : pages.length;

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const syncMobile = () => setIsMobileView(mq.matches);
    const raf = window.requestAnimationFrame(syncMobile);
    mq.addEventListener("change", syncMobile);
    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener("change", syncMobile);
    };
  }, []);

  const updateScrollBounds = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
    if (!isProgrammaticScrollRef.current && clientWidth > 0) {
      const gap = mobile ? 16 : 20;
      const maxSteps = mobile ? visibleItems.length : pages.length;
      const page = Math.round(scrollLeft / (clientWidth + gap));
      setCurrentPage(Math.max(0, Math.min(maxSteps - 1, page)));
    }
  }, [visibleItems.length, pages.length]);

  useEffect(() => {
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds, visibleItems]);

  const scrollToDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const maxSteps = mobile ? visibleItems.length : pages.length;
    const gap = mobile ? 16 : 20;
    const targetPage = direction === "left" ? currentPage - 1 : currentPage + 1;
    const clamped = Math.max(0, Math.min(maxSteps - 1, targetPage));
    setCurrentPage(clamped);
    setCanScrollLeft(clamped > 0);
    setCanScrollRight(clamped < maxSteps - 1);
    isProgrammaticScrollRef.current = true;

    let targetLeft = clamped * (el.clientWidth + gap);
    if (mobile) {
      const cardEl = el.querySelectorAll<HTMLElement>("[data-carousel-item='true']")[clamped];
      if (cardEl) targetLeft = cardEl.offsetLeft;
    } else {
      const slideEl = el.children[clamped] as HTMLElement | undefined;
      if (slideEl) targetLeft = slideEl.offsetLeft;
    }

    el.scrollTo({ left: targetLeft, behavior: "smooth" });
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      updateScrollBounds();
    }, 450);
  };

  const showViewAll = total > SECTION_PAGE_SIZE;

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-2 shrink-0">
          {showViewAll && (
            <Link
              href={viewAllHref}
              onClick={onViewAllClick}
              className="text-xs font-bold text-brand-text hover:underline whitespace-nowrap inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-brand-tint/60 transition-colors"
            >
              <span>Xem tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}

          {usesCarousel && totalPages > 1 && (
            <>
              <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
                {Math.min(currentPage + 1, totalPages)}/{totalPages}
              </span>

              <button
                type="button"
                onClick={() => scrollToDirection("left")}
                disabled={!canScrollLeft}
                aria-label={`${topicName} - trang trước`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub hover:border-brand/50 hover:text-brand-text flex items-center justify-center cursor-pointer transition-colors disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={() => scrollToDirection("right")}
                disabled={!canScrollRight}
                aria-label={`${topicName} - trang sau`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub hover:border-brand/50 hover:text-brand-text flex items-center justify-center cursor-pointer transition-colors disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.2]" />
              </button>
            </>
          )}
        </div>
      </div>

      {usesCarousel ? (
        <div className="relative" data-section-layout={topicSlug}>
          <div
            ref={scrollRef}
            onScroll={updateScrollBounds}
            className="flex items-start sm:items-stretch gap-4 sm:gap-5 overflow-x-auto scroll-smooth no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1 -my-1 snap-x snap-mandatory"
          >
            {pages.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="contents sm:grid sm:w-full sm:min-w-full sm:shrink-0 sm:snap-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5"
              >
                {pageItems.map((lesson) => (
                  <div
                    key={lesson.id}
                    data-carousel-item="true"
                    className="w-full min-w-full shrink-0 snap-start sm:w-auto sm:min-w-0 sm:shrink"
                  >
                    <HubLessonCardItem
                      lesson={lesson}
                      practiceMode={practiceMode}
                      isSelected={lesson.id === selectedLessonId}
                      isCompleted={isLessonCompleted(lesson)}
                      onSelect={() => onSelectLesson(lesson.id)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS} data-section-layout={topicSlug}>
          {visibleItems.map((lesson) => (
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
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId);
    const cached = topicSummariesByMode?.[summaryKey]?.data?.topics;
    if (cached && cached.length > 0) {
      return [...cached].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    const snapshot = useAudioCatalogStore
      .getState()
      .getCachedTopicsSnapshot(practiceMode, userId);
    if (snapshot?.data?.topics?.length) {
      return [...snapshot.data.topics].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    return getDefaultAudioTopicsForMode(practiceMode);
  }, [topicSummariesByMode, practiceMode, userId]);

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
        const snap = store.getCachedTopicLessonsSnapshot({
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
            items: snap.data.lessons,
            total: snap.data.total,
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
      initialMap[topic.slug] = map[topic.slug] ?? { status: "loading", items: [], total: 0 };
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
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  // SWR + top-down reveal loader (`topics` -> topic 0..4):
  // - Fresh cache (<5m): renders 0ms with 0 network requests.
  // - Stale cache (>=5m): keeps cached cards visible (no skeleton flash) and refreshes silently.
  // - Cold miss: reveals sections strictly top-down via `inOrder`.
  useEffect(() => {
    const store = useAudioCatalogStore.getState();
    store.hydrateTopicCachesFromSession();

    if (isCheckingSession && !isAuthResolved) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const isAllTopics = effectiveSelectedTopic === "all";
    const activeSig = isAllTopics ? filterSignature : singleFilterSignature;

    if (effectiveSelectedTopic === "completed" && !isAuthResolved) {
      setSingleTopicState({
        signature: activeSig,
        state: { status: "loading", items: [], total: 0 },
      });
      return () => {
        controller.abort();
      };
    }

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useAudioCatalogStore.getState();
      const topicsSnapshot = latestStore.getCachedTopicsSnapshot(practiceMode, userId);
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
              lessonsCount: 5,
            };
      });

      if (!topicsSnapshot || topicsSnapshot.isStale) {
        void fetchAudioTopics({
          mode: practiceMode,
          userId,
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
            },
          });
          if (singleSnap.isFresh) {
            return;
          }
        } else {
          setSingleTopicState({
            signature: activeSig,
            state: { status: "loading", items: [], total: 0 },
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
              state: { status: "success", items: res.lessons, total: res.total },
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
                error: "Chưa tải được danh sách bài audio của mục này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedTopicLessonsSnapshot>
      > = {};
      const initialMap: Record<string, TopicFetchState> = {};
      let allFresh = true;

      for (const topic of initialTopics) {
        const snap = latestStore.getCachedTopicLessonsSnapshot({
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
            items: snap.data.lessons,
            total: snap.data.total,
          };
          if (snap.isStale) allFresh = false;
        } else {
          initialMap[topic.slug] = { status: "loading", items: [], total: 0 };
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
            Promise.resolve({ ok: true as const, res: snap.data })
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
            commitTopicState(activeSig, topic.slug, {
              status: "success",
              items: outcome.res.lessons,
              total: outcome.res.total,
            });
          } else {
            if (isAbortError(outcome.err) || snap) return;
            commitTopicState(activeSig, topic.slug, {
              status: "error",
              items: [],
              total: 0,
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
        commitTopicState(sig, slug, { status: "loading", items: [], total: 0 });
      } else {
        setSingleTopicState({
          signature: sig,
          state: { status: "loading", items: [], total: 0 },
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
            limit: isAll ? SECTION_PAGE_SIZE : ALL_TOPIC_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: true, signal }
        );
        if (signal?.aborted || sequenceGenRef.current !== currentGen) return;
        const nextState: TopicFetchState = {
          status: "success",
          items: res.lessons,
          total: res.total,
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
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId);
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
    const summaryKey = buildAudioTopicsSummaryKey(practiceMode, userId);
    const fromSummary = topicSummariesByMode?.[summaryKey]?.data?.completedCount;
    if (typeof fromSummary === "number" && fromSummary > 0) {
      return Math.max(fromSummary, completedLessonIds.length);
    }
    return completedLessonIds.length;
  }, [
    isAuthResolved,
    topicSummariesByMode,
    practiceMode,
    userId,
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
        };
      }
    }
    return { status: "loading", items: [], total: 0 };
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
              const viewAllHref = buildTopicHref(topic.slug);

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
                      key={`${topic.slug}-${catState.items.length}`}
                      topicSlug={topic.slug}
                      topicName={topic.name}
                      items={catState.items}
                      total={catState.total}
                      viewAllHref={viewAllHref}
                      onViewAllClick={(e) => {
                        if (
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          selectTopic(topic.slug);
                        }
                      }}
                      practiceMode={practiceMode}
                      selectedLessonId={selectedLessonId}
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
  const topicSlug =
    AUDIO_TOPIC_META[lesson?._topicSlug as AudioSectionSlug]?.slug ||
    resolveTopicSlugFallback(lesson);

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
            className="pointer-events-none absolute inset-0 bg-slate-950/0 lg:group-hover:bg-slate-950/20 transition-colors duration-200 flex items-center justify-center"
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
      titleClassName="min-h-[2.75em]"
      countLabel={`${count} câu · ${modeTag}`}
      isSelected={isSelected}
      isCompleted={isCompleted}
      onSelect={onSelect}
    />
  );
}

function resolveTopicSlugFallback(lesson: any): AudioSectionSlug {
  const cat = String(lesson?.category || "").toLowerCase();
  if (cat.includes("travel")) return "travel-culture";
  if (cat.includes("toeic") || cat.includes("ielts") || cat.includes("logistics")) return "toeic";
  if (cat.includes("tech") || cat.includes("science") || cat.includes("academic") || cat.includes("health")) return "tech-academic";
  if (cat.includes("business") || cat.includes("finance") || cat.includes("startup")) return "business-career";
  return "daily-life";
}
