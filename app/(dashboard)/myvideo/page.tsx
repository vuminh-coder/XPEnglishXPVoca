"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  useVideoStore,
  YouTubeVideoItem,
  extractYouTubeId,
  SubtitleSentence,
  PRESET_YOUTUBE_VIDEOS,
  mergeDedupeMyVideoCards,
  resolveCachedMyVideoCardsChain,
} from "@/stores/videoStore";
import {
  MYVIDEO_DEFAULT_LIBRARY_LIMIT,
  MYVIDEO_ALL_LIBRARY_LIMIT,
  filterMyVideoCards,
  pickMyVideoCardItem,
  type MyVideoCardItem,
} from "@/features/myvideo/data/myVideoTaxonomy";
import { isAuthenticatedUserId } from "@/shared/utils/authIdentity";
import { processHighPrecisionSubtitles } from "@/features/listening/services/youtubeSubtitleService";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import { Video, Layers, Play, AlertCircle, RefreshCw } from "lucide-react";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { afterAbove, topDown } from "@/shared/lib/topDown";
import {
  readMyVideoIdFromLocation,
  syncBrowserMyVideoUrl,
} from "@/features/myvideo/utils/myVideoUrl";
import {
  classifyVideoDeterministically,
  classifyVideoWithAiFallback,
  formatCompactVideoDuration,
} from "@/features/myvideo/utils/videoMetadataHelper";
import {
  MyVideoWorkspaceSkeleton,
  MyVideoLibrarySkeleton,
} from "@/features/myvideo/components/skeletons";

// Modular Feature Components & Hooks
import {
  VideoPlayerStudio,
  InteractiveStudyDock,
  VideoLibraryGrid,
  YouTubeImportDeck,
  SrtImportModal,
  useYouTubePlayerSync,
  useVideoExercises,
  useWordLookup,
  useVideoStudySet,
} from "@/features/myvideo";

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

export default function MyVideoPage() {
  const { user, isAuthenticated, hasCheckedSession, isCheckingSession, awardXp } =
    useUserStore();
  const { addToast } = useNotificationStore();
  const {
    savedVideos,
    isHydratingVideos,
    hasClientHydratedSession,
    addVideo,
    removeVideo,
    toggleFavorite,
    updateProgress,
    updateVideoSubtitles,
    fetchVideoDetail,
    session: videoSession,
  } = useVideoStore();

  const isAuthenticatedUser = Boolean(
    user?.id && isAuthenticatedUserId(user.id) && (isAuthenticated || !isCheckingSession)
  );
  const cacheUserId = isAuthenticatedUser ? user!.id! : null;
  const isAuthResolved =
    hasCheckedSession || Boolean(isAuthenticated && isAuthenticatedUserId(user?.id));

  // YouTube Link Import State
  const [youtubeInput, setYoutubeInput] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [isRescueSrtOpen, setIsRescueSrtOpen] = useState(false);
  const playerWorkspaceRef = useRef<HTMLDivElement>(null);
  const isHydratedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const workspaceAbortRef = useRef<AbortController | null>(null);
  const workspacePromiseRef = useRef<Promise<unknown>>(Promise.resolve());
  const sequenceGenRef = useRef(0);
  const wsGenRef = useRef(0);
  const hasLoadedCardsOnceRef = useRef(false);
  const lastCardsUserRef = useRef<string | null | undefined>(cacheUserId);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());
  const urlVideoIdOnMountRef = useRef<string | null>(readMyVideoIdFromLocation());
  const autoImportedUrlIdsRef = useRef<Set<string>>(new Set());

  // Master Video Player State
  const [activeVideo, setActiveVideoState] = useState<YouTubeVideoItem | null>(() => {
    const { session, savedVideos: initialVideos } = useVideoStore.getState();
    const initAuth = useUserStore.getState();
    const hasAuthId = Boolean(
      initAuth.user?.id &&
        isAuthenticatedUserId(initAuth.user.id) &&
        (initAuth.isAuthenticated || !initAuth.isCheckingSession)
    );
    if (hasAuthId && useVideoStore.getState().activeUserId !== initAuth.user?.id) {
      return null;
    }
    if (session.activeVideoId) {
      const found = initialVideos.find((v) => v.id === session.activeVideoId);
      if (found) return found;
    }
    return initialVideos.length > 0 ? initialVideos[0] : null;
  });

  // Only persist activeVideoId AFTER hydration finishes so initial SSR render never clobbers session
  useEffect(() => {
    if (!isHydratedRef.current) return;
    useVideoStore.getState().setSession({ activeVideoId: activeVideo?.id || null });
  }, [activeVideo?.id]);

  const setActiveVideo = useCallback(
    (videoOrUpdater: YouTubeVideoItem | null | ((prev: YouTubeVideoItem | null) => YouTubeVideoItem | null)) => {
      setActiveVideoState(videoOrUpdater);
    },
    []
  );

  const activeVideoIdRef = useRef(activeVideo?.id);
  useEffect(() => {
    activeVideoIdRef.current = activeVideo?.id;
  });

  const [rightPanelTab, setRightPanelTabState] = useState<"subtitles" | "dictation" | "study-set">(() => {
    const saved = useVideoStore.getState().session.rightPanelTab;
    if (saved === "dictation" || saved === "study-set") return saved;
    return "subtitles";
  });

  const setRightPanelTab = useCallback((tab: "subtitles" | "dictation" | "study-set") => {
    setRightPanelTabState(tab);
    useVideoStore.getState().setSession({ rightPanelTab: tab });
  }, []);

  const [subViewMode, setSubViewModeState] = useState<"rolling" | "full">(() => {
    return useVideoStore.getState().session.subViewMode || "rolling";
  });

  const setSubViewMode = useCallback((mode: "rolling" | "full") => {
    setSubViewModeState(mode);
    useVideoStore.getState().setSession({ subViewMode: mode });
  }, []);

  // Search & Filter state with Frame 0 session probe
  const [searchQuery, setSearchQueryState] = useState<string>(() => {
    return useVideoStore.getState().session.searchQuery || "";
  });

  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
    useVideoStore.getState().setSession({ searchQuery: query });
  }, []);

  const [selectedCategory, setSelectedCategoryState] = useState<string>(() => {
    return useVideoStore.getState().session.selectedCategory || "Tất cả";
  });

  const setSelectedCategory = useCallback((category: string) => {
    setSelectedCategoryState(category);
    useVideoStore.getState().setSession({ selectedCategory: category });
  }, []);

  const [selectedFilter, setSelectedFilterState] = useState<"all" | "learning" | "done" | "favorite">(() => {
    return useVideoStore.getState().session.selectedFilter || "all";
  });

  const setSelectedFilter = useCallback((filter: "all" | "learning" | "done" | "favorite") => {
    setSelectedFilterState(filter);
    useVideoStore.getState().setSession({ selectedFilter: filter });
  }, []);

  // Mobile View Mode Switcher state: "player" (focus study) vs "library" (browse & manage)
  const [mobileViewMode, setMobileViewMode] = useState<"player" | "library">("player");

  // Top-Down 2-Stage Progressive Loading & SWR States
  const initialWsCache = cacheUserId
    ? useVideoStore
        .getState()
        .getCachedWorkspaceSnapshot({ userId: cacheUserId, videoId: activeVideo?.id || null }) ||
      useVideoStore
        .getState()
        .getCachedWorkspaceSnapshot({ userId: cacheUserId, videoId: null })
    : null;
  const initialCardsChain = cacheUserId
    ? resolveCachedMyVideoCardsChain(useVideoStore.getState().cardsEntryByKey, {
        userId: cacheUserId,
        category: selectedCategory,
        filter: selectedFilter,
        search: searchQuery,
        limit: MYVIDEO_DEFAULT_LIBRARY_LIMIT,
      })
    : null;

  const isColdExternalHydration = isHydratingVideos && savedVideos.length === 0;

  const [workspaceStatus, setWorkspaceStatus] = useState<"loading" | "ready" | "error">(() => {
    if (isColdExternalHydration || isCheckingSession) return "loading";
    if (cacheUserId) return initialWsCache ? "ready" : "loading";
    return "ready";
  });
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [totalVideoCount, setTotalVideoCount] = useState<number>(() =>
    initialWsCache?.data?.totalCount ?? savedVideos.length
  );

  const [cardsStatus, setCardsStatus] = useState<"loading" | "ready" | "error">(() => {
    if (isColdExternalHydration || isCheckingSession) return "loading";
    if (cacheUserId) return initialCardsChain ? "ready" : "loading";
    return "loading";
  });
  const [cardsError, setCardsError] = useState<string | null>(null);
  const [libraryCards, setLibraryCards] = useState<MyVideoCardItem[]>(() => {
    if (initialCardsChain?.items) return initialCardsChain.items;
    if (cacheUserId) return [];
    return filterMyVideoCards(
      savedVideos.map((v) => pickMyVideoCardItem(v)),
      { category: selectedCategory, filter: selectedFilter, search: searchQuery }
    ).slice(0, MYVIDEO_DEFAULT_LIBRARY_LIMIT);
  });
  const [libraryFilteredTotal, setLibraryFilteredTotal] = useState<number>(() =>
    initialCardsChain?.total ?? (cacheUserId ? 0 : savedVideos.length)
  );
  const [libraryLoadedPage, setLibraryLoadedPage] = useState<number>(
    () => initialCardsChain?.loadedPage ?? 1
  );
  const [libraryHasMore, setLibraryHasMore] = useState<boolean>(() => {
    if (initialCardsChain) return initialCardsChain.hasMore;
    if (cacheUserId) return false;
    return (
      filterMyVideoCards(
        savedVideos.map((v) => pickMyVideoCardItem(v)),
        { category: selectedCategory, filter: selectedFilter, search: searchQuery }
      ).length > MYVIDEO_DEFAULT_LIBRARY_LIMIT
    );
  });
  const [isLoadingMoreCards, setIsLoadingMoreCards] = useState<boolean>(false);
  const [libraryLoadMoreError, setLibraryLoadMoreError] = useState<string | null>(null);
  const [isExpandedLibrary, setIsExpandedLibrary] = useState(false);
  const [workspaceRetryNonce, setWorkspaceRetryNonce] = useState(0);
  const [cardsRetryNonce, setCardsRetryNonce] = useState(0);

  // Sync SSR -> Client mount & hydrate lightweight sessionStorage SWR safely (Rule 2)
  useEffect(() => {
    const store = useVideoStore.getState();
    store.hydrateMyVideoSessionCaches();
    store.markClientHydrated();
    return () => {
      workspaceAbortRef.current?.abort();
      abortControllerRef.current?.abort();
    };
  }, []);

  // Stage 1 Effect: Active Video Workspace (runs ONLY on user/auth/retry change, NEVER on library filter/search)
  useEffect(() => {
    const store = useVideoStore.getState();
    store.hydrateMyVideoSessionCaches();

    const liveAuth = useUserStore.getState();
    const liveAuthUser = Boolean(
      liveAuth.user?.id &&
        isAuthenticatedUserId(liveAuth.user.id) &&
        (liveAuth.isAuthenticated || !liveAuth.isCheckingSession)
    );
    const liveCacheUserId = liveAuthUser ? liveAuth.user!.id! : null;
    const liveResolved = liveAuth.hasCheckedSession || liveAuthUser;

    if (
      (isCheckingSession && !isAuthResolved) ||
      (liveAuth.isCheckingSession && !liveResolved) ||
      liveCacheUserId !== cacheUserId
    ) {
      return;
    }

    let storedUid: string | null = null;
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.localStorage?.getItem === "function"
      ) {
        storedUid = window.localStorage.getItem("xp_voca_active_userId");
      }
    } catch {}
    if (!isAuthResolved && !liveAuthUser && storedUid && isAuthenticatedUserId(storedUid)) {
      return;
    }

    if (isHydratingVideos && store.savedVideos.length === 0) {
      return;
    }

    workspaceAbortRef.current?.abort();
    const controller = new AbortController();
    workspaceAbortRef.current = controller;
    const { signal } = controller;
    const currentWsGen = ++wsGenRef.current;

    const liveUrlVideoId = readMyVideoIdFromLocation() || urlVideoIdOnMountRef.current;
    const preferredId =
      liveUrlVideoId ||
      useVideoStore.getState().session.activeVideoId ||
      (isHydratedRef.current ? activeVideoIdRef.current : null) ||
      null;

    const promise = (async () => {
      await Promise.resolve();
      if (signal.aborted || wsGenRef.current !== currentWsGen) return;

      if (!cacheUserId) {
        store.loadSavedVideos("guest");
        const currentList = useVideoStore.getState().savedVideos;
        const { session } = useVideoStore.getState();
        const chosen =
          (liveUrlVideoId
            ? currentList.find((v) => v.id === liveUrlVideoId) ||
              PRESET_YOUTUBE_VIDEOS.find((v) => v.id === liveUrlVideoId)
            : undefined) ||
          (session.activeVideoId
            ? currentList.find((v) => v.id === session.activeVideoId)
            : undefined) ||
          currentList[0] ||
          null;
        setActiveVideo(chosen);
        setTotalVideoCount(currentList.length);
        setWorkspaceError(null);
        setWorkspaceStatus("ready");
        isHydratedRef.current = true;
        return;
      }

      const wsSnapshot =
        store.getCachedWorkspaceSnapshot({ userId: cacheUserId, videoId: preferredId }) ||
        (!liveUrlVideoId
          ? store.getCachedWorkspaceSnapshot({ userId: cacheUserId, videoId: null })
          : null);

      if (wsSnapshot && workspaceRetryNonce === 0) {
        const wsCard = wsSnapshot.data.videoCard;
        const existingInStore = wsCard
          ? useVideoStore.getState().videoDetailsById[wsCard.id] ||
            useVideoStore.getState().savedVideos.find((v) => v.id === wsCard.id) ||
            PRESET_YOUTUBE_VIDEOS.find((p) => p.id === wsCard.id)
          : null;

        if (existingInStore && (!wsCard || existingInStore.subtitles.length > 0)) {
          const mergedActive = wsCard
            ? { ...existingInStore, ...wsCard, subtitles: existingInStore.subtitles }
            : existingInStore;
          setActiveVideo(mergedActive);
          setTotalVideoCount(wsSnapshot.data.totalCount);
          setWorkspaceError(null);
          setWorkspaceStatus("ready");
          isHydratedRef.current = true;
        }

        if (wsSnapshot.isFresh && (existingInStore || !wsCard)) {
          return;
        }

        if (!existingInStore && wsCard) {
          setWorkspaceStatus("loading");
        }
        try {
          const res = await store.fetchWorkspaceVideo({
            userId: cacheUserId,
            videoId: preferredId,
            forceRefresh: wsSnapshot.isStale,
            signal,
          });
          if (signal.aborted || wsGenRef.current !== currentWsGen) return;
          isHydratedRef.current = true;
          setActiveVideo(res.video);
          setTotalVideoCount(res.totalCount);
          setWorkspaceError(null);
          setWorkspaceStatus("ready");
        } catch (err) {
          if (isAbortError(err) || wsGenRef.current !== currentWsGen) return;
          if (!existingInStore && wsCard === null) {
            setWorkspaceStatus("ready");
          } else if (!existingInStore) {
            setWorkspaceError(
              err instanceof Error ? err.message : "Không thể tải phòng học video"
            );
            setWorkspaceStatus("error");
          }
        }
        return;
      }

      setActiveVideo(null);
      setWorkspaceStatus("loading");
      setWorkspaceError(null);
      try {
        const res = await store.fetchWorkspaceVideo({
          userId: cacheUserId,
          videoId: preferredId,
          forceRefresh: workspaceRetryNonce > 0,
          signal,
        });
        if (signal.aborted || wsGenRef.current !== currentWsGen) return;
        isHydratedRef.current = true;
        setActiveVideo(res.video);
        setTotalVideoCount(res.totalCount);
        setWorkspaceError(null);
        setWorkspaceStatus("ready");
      } catch (err) {
        if (isAbortError(err) || wsGenRef.current !== currentWsGen) return;
        setWorkspaceError(
          err instanceof Error ? err.message : "Không thể tải phòng học video"
        );
        setWorkspaceStatus("error");
      }
    })();

    workspacePromiseRef.current = promise;

    return () => {
      controller.abort();
    };
  }, [
    cacheUserId,
    isAuthenticatedUser,
    isAuthResolved,
    isCheckingSession,
    isHydratingVideos,
    workspaceRetryNonce,
    setActiveVideo,
  ]);

  // Stage 2 Effect: Library Cards (strictly afterAbove Stage 1 Workspace, aborts cleanly on filter/search)
  useEffect(() => {
    const store = useVideoStore.getState();
    store.hydrateMyVideoSessionCaches();

    const liveAuth = useUserStore.getState();
    const liveAuthUser = Boolean(
      liveAuth.user?.id &&
        isAuthenticatedUserId(liveAuth.user.id) &&
        (liveAuth.isAuthenticated || !liveAuth.isCheckingSession)
    );
    const liveCacheUserId = liveAuthUser ? liveAuth.user!.id! : null;
    const liveResolved = liveAuth.hasCheckedSession || liveAuthUser;

    if (
      (isCheckingSession && !isAuthResolved) ||
      (liveAuth.isCheckingSession && !liveResolved) ||
      liveCacheUserId !== cacheUserId
    ) {
      return;
    }

    let storedUid: string | null = null;
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.localStorage?.getItem === "function"
      ) {
        storedUid = window.localStorage.getItem("xp_voca_active_userId");
      }
    } catch {}
    if (!isAuthResolved && !liveAuthUser && storedUid && isAuthenticatedUserId(storedUid)) {
      return;
    }

    if (isHydratingVideos && store.savedVideos.length === 0) {
      return;
    }

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const libraryLimit = isExpandedLibrary
      ? MYVIDEO_ALL_LIBRARY_LIMIT
      : MYVIDEO_DEFAULT_LIBRARY_LIMIT;

    if (lastCardsUserRef.current !== cacheUserId) {
      lastCardsUserRef.current = cacheUserId;
      hasLoadedCardsOnceRef.current = false;
    }

    const runLibrary = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;
      setIsLoadingMoreCards(false);
      setLibraryLoadMoreError(null);

      if (!cacheUserId) {
        void afterAbove(workspacePromiseRef.current, async () => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          const currentList = useVideoStore.getState().savedVideos;
          const allCards = currentList.map((v) => pickMyVideoCardItem(v));
          const filtered = filterMyVideoCards(allCards, {
            category: selectedCategory,
            filter: selectedFilter,
            search: searchQuery,
          });
          const sliced = filtered.slice(0, libraryLimit);
          setLibraryCards(sliced);
          setLibraryFilteredTotal(filtered.length);
          setLibraryLoadedPage(1);
          setLibraryHasMore(!isExpandedLibrary && filtered.length > sliced.length);
          setCardsError(null);
          setCardsStatus("ready");
        });
        return;
      }

      if (!isExpandedLibrary) {
        const cardsChain = resolveCachedMyVideoCardsChain(
          store.cardsEntryByKey,
          {
            userId: cacheUserId,
            category: selectedCategory,
            filter: selectedFilter,
            search: searchQuery,
            limit: MYVIDEO_DEFAULT_LIBRARY_LIMIT,
          }
        );

        if (cardsChain && cardsRetryNonce === 0) {
          setLibraryCards(cardsChain.items);
          setLibraryFilteredTotal(cardsChain.total);
          setLibraryLoadedPage(cardsChain.loadedPage);
          setLibraryHasMore(cardsChain.hasMore);
          if (cardsChain.allTotal && cardsChain.allTotal > 0) {
            setTotalVideoCount(cardsChain.allTotal);
          }
          hasLoadedCardsOnceRef.current = true;
          setCardsError(null);
          setCardsStatus("ready");

          if (cardsChain.isStale) {
            void afterAbove(workspacePromiseRef.current, () =>
              useVideoStore.getState().fetchLibraryCards({
                userId: cacheUserId,
                category: selectedCategory,
                filter: selectedFilter,
                search: searchQuery,
                page: 1,
                limit: MYVIDEO_DEFAULT_LIBRARY_LIMIT,
                forceRefresh: true,
                signal,
              })
            )
              .then((res) => {
                if (signal.aborted || sequenceGenRef.current !== currentGen) return;
                setLibraryCards((prev) => {
                  if (prev.length > res.cards.length) {
                    const merged = mergeDedupeMyVideoCards(prev, res.cards);
                    const nextTotal = Math.max(res.total, merged.length);
                    setLibraryFilteredTotal(nextTotal);
                    setLibraryHasMore(
                      merged.length < nextTotal && Boolean(cardsChain.hasMore)
                    );
                    return merged;
                  }
                  setLibraryFilteredTotal(res.total);
                  setLibraryLoadedPage(res.page || 1);
                  setLibraryHasMore(res.hasMore);
                  return res.cards;
                });
                if (res.allTotal > 0) setTotalVideoCount(res.allTotal);
                setCardsError(null);
                setCardsStatus("ready");
              })
              .catch(() => {
                // Rule 3: Keep stale library cards intact on background refresh error
              });
          }
          return;
        }
      } else {
        const cardsSnapshot = store.getCachedCardsSnapshot({
          userId: cacheUserId,
          category: selectedCategory,
          filter: selectedFilter,
          search: searchQuery,
          page: 1,
          limit: libraryLimit,
        });

        if (cardsSnapshot && cardsRetryNonce === 0) {
          setLibraryCards(cardsSnapshot.data.cards);
          setLibraryFilteredTotal(cardsSnapshot.data.total);
          setLibraryLoadedPage(1);
          setLibraryHasMore(false);
          if (cardsSnapshot.data.allTotal > 0) {
            setTotalVideoCount(cardsSnapshot.data.allTotal);
          }
          hasLoadedCardsOnceRef.current = true;
          setCardsError(null);
          setCardsStatus("ready");

          if (cardsSnapshot.isStale) {
            void afterAbove(workspacePromiseRef.current, () =>
              useVideoStore.getState().fetchLibraryCards({
                userId: cacheUserId,
                category: selectedCategory,
                filter: selectedFilter,
                search: searchQuery,
                page: 1,
                limit: libraryLimit,
                forceRefresh: true,
                signal,
              })
            )
              .then((res) => {
                if (signal.aborted || sequenceGenRef.current !== currentGen) return;
                setLibraryCards(res.cards);
                setLibraryFilteredTotal(res.total);
                setLibraryHasMore(res.hasMore);
                if (res.allTotal > 0) setTotalVideoCount(res.allTotal);
                setCardsError(null);
                setCardsStatus("ready");
              })
              .catch(() => {});
          }
          return;
        }
      }

      if (!hasLoadedCardsOnceRef.current || cardsRetryNonce > 0) {
        setCardsStatus("loading");
      }
      setCardsError(null);
      setLibraryLoadedPage(1);
      void afterAbove(workspacePromiseRef.current, () =>
        useVideoStore.getState().fetchLibraryCards({
          userId: cacheUserId,
          category: selectedCategory,
          filter: selectedFilter,
          search: searchQuery,
          page: 1,
          limit: libraryLimit,
          forceRefresh: cardsRetryNonce > 0,
          signal,
        })
      )
        .then((res) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          hasLoadedCardsOnceRef.current = true;
          setLibraryCards(res.cards);
          setLibraryFilteredTotal(res.total);
          setLibraryLoadedPage(res.page || 1);
          setLibraryHasMore(!isExpandedLibrary && res.hasMore);
          if (res.allTotal > 0) setTotalVideoCount(res.allTotal);
          setCardsError(null);
          setCardsStatus("ready");
        })
        .catch((err) => {
          if (isAbortError(err) || sequenceGenRef.current !== currentGen) return;
          hasLoadedCardsOnceRef.current = false;
          setLibraryCards([]);
          setLibraryHasMore(false);
          setCardsError(
            err instanceof Error ? err.message : "Không thể tải danh sách video"
          );
          setCardsStatus("error");
        });
    };

    void Promise.resolve().then(runLibrary);

    return () => {
      controller.abort();
    };
  }, [
    cacheUserId,
    isAuthenticatedUser,
    isAuthResolved,
    isCheckingSession,
    isHydratingVideos,
    selectedCategory,
    selectedFilter,
    searchQuery,
    isExpandedLibrary,
    cardsRetryNonce,
  ]);

  // Sync activeVideo with store changes (including subtitle, progress, favorite & AI studySet updates)
  useEffect(() => {
    const currentId = activeVideoIdRef.current;
    if (currentId) {
      const updatedVideo = savedVideos.find((v) => v.id === currentId);
      if (updatedVideo) {
        setActiveVideo((prev) => {
          if (!prev || prev.id !== currentId) return prev;
          if (
            updatedVideo.isFavorite !== prev.isFavorite ||
            updatedVideo.progressPercent !== prev.progressPercent ||
            updatedVideo.subtitles !== prev.subtitles ||
            updatedVideo.studySet !== prev.studySet
          ) {
            return updatedVideo;
          }
          return prev; // No change → no re-render
        });
      }
    }
  }, [savedVideos, setActiveVideo]);

  // Handler for AI Speech transcription when video has no subtitles
  const handleNewSubtitleCaptured = useCallback((rawItem: any) => {
    setActiveVideo((prev) => {
      if (!prev) return null;
      const exists = prev.subtitles.some(
        (s) =>
          Math.abs(s.startTime - rawItem.startTime) < 1.0 ||
          s.textEn.toLowerCase() === rawItem.textEn.toLowerCase()
      );
      if (exists) return prev;

      const newSub: SubtitleSentence = {
        id: `ai_${prev.id}_${prev.subtitles.length + 1}`,
        startTime: rawItem.startTime,
        endTime: rawItem.endTime,
        textEn: rawItem.textEn,
        textVn: rawItem.textVn,
        dictationWord: rawItem.dictationWord,
      };

      const updatedSubs = [...prev.subtitles, newSub].sort((a, b) => a.startTime - b.startTime);
      return {
        ...prev,
        subtitles: updatedSubs,
      };
    });
  }, [setActiveVideo]);

  // Hook 1: YouTube Player Synchronization Loop & Commands
  const setCurrentSubIndexRef = useRef<((index: number) => void) | null>(null);
  const rightPanelTabRef = useRef(rightPanelTab);
  const isDictationDirtyRef = useRef(false);
  const [exerciseSubIndex, setExerciseSubIndex] = useState(0);

  useEffect(() => {
    rightPanelTabRef.current = rightPanelTab;
  }, [rightPanelTab]);

  const persistedSyncOffset = activeVideo?.id
    ? videoSession.subtitleSyncOffsetsByVideo?.[activeVideo.id] ?? 0
    : 0;

  const {
    iframeRef,
    handleIframeReady,
    isPlaying,
    isLoopingSentence,
    toggleLoopSentence,
    playbackSpeed,
    changePlaybackSpeed,
    activeSubIndex,
    activeWordIndex,
    isCueSpeaking,
    togglePlayPause,
    pauseVideo,
    jumpToSubtitleIndex,
    jumpToRandomSubtitle,
    resetPlayerSync,
  } = useYouTubePlayerSync({
    activeVideo,
    currentSubIndex: exerciseSubIndex,
    initialSyncOffset: persistedSyncOffset,
    onSubIndexChange: (index) => {
      // Never yank the active dictation cue while learner is typing a draft answer
      if (rightPanelTabRef.current === "dictation" && isDictationDirtyRef.current) {
        return;
      }
      setCurrentSubIndexRef.current?.(index);
    },
    onNewSubtitleCaptured: handleNewSubtitleCaptured,
    addToast,
  });

  // Track active listening/dictation study time even during uninterrupted >90s playback
  useStudyTimeTracker("dictation", {
    activeCondition: activeVideo !== null && (isPlaying || rightPanelTab === "dictation"),
    allowPassiveMediaPlayback: isPlaying,
  });

  // Hook 2: Dictation & Shadowing Exercises
  const {
    currentSubIndex,
    setCurrentSubIndex,
    dictationInput,
    setDictationInput,
    dictationAnswered,
    dictationCorrect,
    nearMissFeedback,
    showHint,
    setShowHint,
    handleCheckDictation,
    handleNextDictation,
    isRecording,
    shadowingScore,
    waveformBars,
    toggleShadowingRecord,
    resetExercises,
  } = useVideoExercises({
    activeVideo,
    activeSubIndex,
    jumpToSubtitleIndex,
    updateProgress,
    awardXp,
    addToast,
    userId: user?.id,
  });

  // Sync ref for onSubIndexChange callback without hoisting issue
  useEffect(() => {
    setCurrentSubIndexRef.current = setCurrentSubIndex;
  }, [setCurrentSubIndex]);

  useEffect(() => {
    setExerciseSubIndex(currentSubIndex);
  }, [currentSubIndex]);

  useEffect(() => {
    isDictationDirtyRef.current = Boolean(dictationInput.trim()) && !dictationAnswered;
  }, [dictationInput, dictationAnswered]);

  // Hook 3: 1-Click Word Lookup & Vocabulary Sync
  const {
    wordLookupData,
    setWordLookupData,
    handleWordClick,
    handleSaveWordToNotebook,
    resetWordLookup,
  } = useWordLookup({
    user,
    awardXp,
    addToast,
    onPauseVideo: pauseVideo,
  });

  // Hook 4: AI Study Set (Flashcards, Comprehension Quiz, Bilingual Summary)
  const studySetHook = useVideoStudySet({
    activeVideo,
    user,
    awardXp,
    addToast,
  });

  // Select video & reset sub-states
  const selectVideoAndOpenSubtitles = useCallback(
    (video: YouTubeVideoItem) => {
      setActiveVideo(video);
      setRightPanelTab("subtitles");
      resetPlayerSync();
      resetExercises();
      resetWordLookup();
    },
    [setActiveVideo, setRightPanelTab, resetPlayerSync, resetExercises, resetWordLookup]
  );

  const jumpToPrevSubtitle = useCallback(() => {
    const currentIdx = activeSubIndex >= 0 ? activeSubIndex : currentSubIndex;
    jumpToSubtitleIndex(Math.max(0, currentIdx - 1));
  }, [activeSubIndex, currentSubIndex, jumpToSubtitleIndex]);

  const jumpToNextSubtitle = useCallback(() => {
    if (!activeVideo) return;
    const currentIdx = activeSubIndex >= 0 ? activeSubIndex : currentSubIndex;
    jumpToSubtitleIndex(Math.min(activeVideo.subtitles.length - 1, currentIdx + 1));
  }, [activeVideo, activeSubIndex, currentSubIndex, jumpToSubtitleIndex]);

  const scrollToWorkspaceTop = useCallback(() => {
    setTimeout(() => {
      const el = playerWorkspaceRef.current;
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 40);
  }, []);

  const handleDeleteVideo = useCallback(
    (id: string) => {
      const nextVideos = savedVideos.filter((v) => v.id !== id);
      removeVideo(id);
      setLibraryCards((prev) => prev.filter((c) => c.id !== id));
      setTotalVideoCount((prev) => Math.max(0, prev - 1));
      if (nextVideos.length > 0) {
        selectVideoAndOpenSubtitles(nextVideos[0]);
        syncBrowserMyVideoUrl(nextVideos[0].id, "replace");
      } else {
        setActiveVideo(null);
        syncBrowserMyVideoUrl(null, "replace");
      }
    },
    [savedVideos, removeVideo, selectVideoAndOpenSubtitles, setActiveVideo]
  );

  const handleSelectVideoWithScroll = useCallback(
    (cardOrVideo: MyVideoCardItem | YouTubeVideoItem, syncUrl = true) => {
      const store = useVideoStore.getState();
      const existingFull =
        store.videoDetailsById[cardOrVideo.id] ||
        store.savedVideos.find((v) => v.id === cardOrVideo.id && v.subtitles.length > 0) ||
        PRESET_YOUTUBE_VIDEOS.find((p) => p.id === cardOrVideo.id);

      const optimisticVideo: YouTubeVideoItem = existingFull
        ? { ...existingFull, ...cardOrVideo, subtitles: existingFull.subtitles }
        : {
            ...cardOrVideo,
            subtitles: "subtitles" in cardOrVideo ? cardOrVideo.subtitles : [],
            studySet: "studySet" in cardOrVideo ? cardOrVideo.studySet : null,
          };

      selectVideoAndOpenSubtitles(optimisticVideo);
      if (syncUrl) {
        syncBrowserMyVideoUrl(optimisticVideo.id, "push");
      }
      setMobileViewMode("player");
      scrollToWorkspaceTop();

      if (optimisticVideo.subtitles.length === 0) {
        void fetchVideoDetail(cardOrVideo.id, cacheUserId).then((fullVideo) => {
          if (fullVideo && activeVideoIdRef.current === cardOrVideo.id) {
            setActiveVideo(fullVideo);
          }
        });
      }
    },
    [
      selectVideoAndOpenSubtitles,
      scrollToWorkspaceTop,
      fetchVideoDetail,
      cacheUserId,
      setActiveVideo,
    ]
  );

  // Keyboard shortcuts listener — ref pattern to mount window listener once
  const keyboardStateRef = useRef({
    activeVideo,
    activeSubIndex,
    currentSubIndex,
    dictationAnswered,
    dictationInput,
    rightPanelTab,
    wordLookupData,
    isModalOpen: false,
    togglePlayPause,
    toggleLoopSentence,
    jumpToRandomSubtitle,
    jumpToSubtitleIndex,
    handleCheckDictation,
    handleNextDictation,
    resetWordLookup,
  });

  useEffect(() => {
    keyboardStateRef.current = {
      activeVideo,
      activeSubIndex,
      currentSubIndex,
      dictationAnswered,
      dictationInput,
      rightPanelTab,
      wordLookupData,
      isModalOpen: isRescueSrtOpen,
      togglePlayPause,
      toggleLoopSentence,
      jumpToRandomSubtitle,
      jumpToSubtitleIndex,
      handleCheckDictation,
      handleNextDictation,
      resetWordLookup,
    };
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = keyboardStateRef.current;
      if (state.isModalOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
      }

      if (e.key === "Enter" && state.rightPanelTab === "dictation" && state.dictationAnswered) {
        e.preventDefault();
        state.handleNextDictation();
        return;
      }

      switch (e.key) {
        case " ":
          e.preventDefault();
          state.togglePlayPause();
          break;
        case "r":
        case "R":
          e.preventDefault();
          state.toggleLoopSentence();
          break;
        case "s":
        case "S":
          e.preventDefault();
          state.jumpToRandomSubtitle();
          break;
        case "ArrowLeft":
        case "j":
        case "J": {
          e.preventDefault();
          const cur = state.activeSubIndex >= 0 ? state.activeSubIndex : state.currentSubIndex;
          state.jumpToSubtitleIndex(Math.max(0, cur - 1));
          break;
        }
        case "ArrowRight":
        case "l":
        case "L": {
          e.preventDefault();
          if (state.activeVideo) {
            const cur = state.activeSubIndex >= 0 ? state.activeSubIndex : state.currentSubIndex;
            state.jumpToSubtitleIndex(Math.min(state.activeVideo.subtitles.length - 1, cur + 1));
          }
          break;
        }
        case "1":
          e.preventDefault();
          setRightPanelTab("subtitles");
          break;
        case "2":
          e.preventDefault();
          setRightPanelTab("dictation");
          break;
        case "Escape":
          if (state.wordLookupData) state.resetWordLookup();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setRightPanelTab]);

  const importVideoByYouTubeId = useCallback(
    async (
      videoId: string,
      options?: { silentIfDuplicate?: boolean; urlSyncMode?: "push" | "replace" }
    ) => {
      const existingSaved = savedVideos.find((v) => v.id === videoId);
      if (existingSaved) {
        selectVideoAndOpenSubtitles(existingSaved);
        syncBrowserMyVideoUrl(existingSaved.id, options?.urlSyncMode || "push");
        setYoutubeInput("");
        setImportError(null);
        scrollToWorkspaceTop();
        if (!options?.silentIfDuplicate) {
          addToast({
            type: "info",
            title: "Đã mở video từ thư viện",
            message: existingSaved.title,
          });
        }
        return;
      }

      setIsImporting(true);
      setImportError(null);

      try {
        let title = "Video Học Tiếng Anh YouTube";
        let authorName = "YouTube Creator";

        try {
          const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
          const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(2000) });
          if (res.ok) {
            const data = await res.json();
            if (data.title) title = data.title;
            if (data.author_name) authorName = data.author_name;
          }
        } catch {}

        const { storeSubtitles, fullResult, metadata } = await processHighPrecisionSubtitles(
          videoId,
          title
        );

        if (metadata?.title && title === "Video Học Tiếng Anh YouTube") {
          title = metadata.title;
        }
        if (metadata?.authorName && authorName === "YouTube Creator") {
          authorName = metadata.authorName;
        }

        if (!storeSubtitles || storeSubtitles.length === 0) {
          setImportError(
            "Không tìm thấy dữ liệu phụ đề cho video YouTube này. Vui lòng thử video khác có sẵn phụ đề."
          );
          return;
        }

        const { category: detectedCategory, level: detectedLevel } =
          await classifyVideoWithAiFallback({
            videoId,
            title,
            authorName,
            subtitles: storeSubtitles,
          });

        const newVideo: YouTubeVideoItem = {
          id: videoId,
          youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
          title,
          authorName,
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          duration: formatCompactVideoDuration(fullResult.stats.totalDurationStr),
          category: detectedCategory,
          level: detectedLevel,
          savedAt: new Date().toISOString().split("T")[0],
          progressPercent: 0,
          isFavorite: false,
          subtitles: storeSubtitles,
        };

        addVideo(newVideo);
        setLibraryCards((prev) => [pickMyVideoCardItem(newVideo), ...prev]);
        setTotalVideoCount((c) => c + 1);
        setYoutubeInput("");
        setActiveVideo(newVideo);
        syncBrowserMyVideoUrl(newVideo.id, options?.urlSyncMode || "push");
        resetPlayerSync();
        resetExercises();
        resetWordLookup();
        setRightPanelTab("subtitles");
        scrollToWorkspaceTop();

        addToast({
          type: "success",
          title: `Đã trích xuất ${storeSubtitles.length} câu phụ đề!`,
          message: "Đã cập nhật phụ đề vào bài học.",
        });
      } catch (err: any) {
        setImportError(err?.message || "Không thể trích xuất phụ đề từ video YouTube này.");
      } finally {
        setIsImporting(false);
      }
    },
    [
      savedVideos,
      addVideo,
      selectVideoAndOpenSubtitles,
      scrollToWorkspaceTop,
      setActiveVideo,
      setRightPanelTab,
      resetPlayerSync,
      resetExercises,
      resetWordLookup,
      addToast,
    ]
  );

  // Handle YouTube URL Import (memoized — MED-04 fix)
  const handleImportYouTube = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!youtubeInput || !youtubeInput.trim()) {
        setImportError("Vui lòng dán đường dẫn video YouTube");
        return;
      }

      const videoId = extractYouTubeId(youtubeInput);
      if (!videoId) {
        setImportError(
          "Đường dẫn YouTube không hợp lệ. Vui lòng nhập link chuẩn (VD: https://www.youtube.com/watch?v=...)"
        );
        return;
      }

      await importVideoByYouTubeId(videoId, { urlSyncMode: "push" });
    },
    [youtubeInput, importVideoByYouTubeId]
  );

  // Rescue fallback: add video shell with empty subtitles so learner can import .SRT / .VTT directly
  const handleRescueShellImport = useCallback(async () => {
    const videoId = extractYouTubeId(youtubeInput);
    if (!videoId) return;

    const existing = savedVideos.find((v) => v.id === videoId);
    if (existing) {
      setActiveVideo(existing);
      syncBrowserMyVideoUrl(existing.id, "push");
      setImportError(null);
      setIsRescueSrtOpen(true);
      return;
    }

    let title = `Video YouTube (${videoId})`;
    let authorName = "YouTube Creator";
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (oembedRes.ok) {
        const meta = await oembedRes.json();
        if (meta?.title) title = meta.title;
        if (meta?.author_name) authorName = meta.author_name;
      }
    } catch {}

    const { category: detectedCategory, level: detectedLevel } =
      classifyVideoDeterministically({ videoId, title, authorName });

    const shellVideo: YouTubeVideoItem = {
      id: videoId,
      youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
      title,
      authorName,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      duration: "03:00",
      category: detectedCategory,
      level: detectedLevel,
      savedAt: new Date().toISOString().split("T")[0],
      progressPercent: 0,
      isFavorite: false,
      subtitles: [],
    };

    addVideo(shellVideo);
    setLibraryCards((prev) => [pickMyVideoCardItem(shellVideo), ...prev]);
    setTotalVideoCount((c) => c + 1);
    setActiveVideo(shellVideo);
    syncBrowserMyVideoUrl(shellVideo.id, "push");
    setYoutubeInput("");
    setImportError(null);
    setIsRescueSrtOpen(true);
  }, [
    youtubeInput,
    savedVideos,
    addVideo,
    setActiveVideo,
  ]);

  // Auto-load shared/bookmarked `/myvideo/watch?v=<id>` when video is not yet in saved library
  useEffect(() => {
    const urlId = readMyVideoIdFromLocation() || urlVideoIdOnMountRef.current;
    if (!urlId || workspaceStatus !== "ready") return;
    if (activeVideoIdRef.current === urlId) {
      urlVideoIdOnMountRef.current = null;
      return;
    }
    if (autoImportedUrlIdsRef.current.has(urlId)) return;

    autoImportedUrlIdsRef.current.add(urlId);
    urlVideoIdOnMountRef.current = null;
    void importVideoByYouTubeId(urlId, {
      silentIfDuplicate: true,
      urlSyncMode: "replace",
    });
  }, [workspaceStatus, importVideoByYouTubeId]);

  // Keep Browser Back/Forward (`popstate`) in sync with `/myvideo/watch?v=<id>`
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const targetId = readMyVideoIdFromLocation();
      if (!targetId || targetId === activeVideoIdRef.current) return;
      const store = useVideoStore.getState();
      const matched =
        store.videoDetailsById[targetId] ||
        store.savedVideos.find((v) => v.id === targetId) ||
        PRESET_YOUTUBE_VIDEOS.find((p) => p.id === targetId);
      if (matched) {
        handleSelectVideoWithScroll(matched, false);
      } else {
        void fetchVideoDetail(targetId, cacheUserId).then((fetched) => {
          if (fetched) {
            handleSelectVideoWithScroll(fetched, false);
          }
        });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [handleSelectVideoWithScroll, fetchVideoDetail, cacheUserId]);

  // Horizontal 2D on-demand loader: ONLY triggered when user swipes/clicks right in Library carousel
  const loadMoreLibraryCards = useCallback(
    (forceRetry = false) => {
      if (isExpandedLibrary || cardsStatus !== "ready") return;
      if (!libraryHasMore || isLoadingMoreCards) return;
      if (libraryLoadMoreError && !forceRetry) return;

      const nextPage = Math.max(1, libraryLoadedPage) + 1;

      if (!cacheUserId) {
        const allCards = useVideoStore
          .getState()
          .savedVideos.map((v) => pickMyVideoCardItem(v));
        const filtered = filterMyVideoCards(allCards, {
          category: selectedCategory,
          filter: selectedFilter,
          search: searchQuery,
        });
        const nextLimit = nextPage * MYVIDEO_DEFAULT_LIBRARY_LIMIT;
        const nextSlice = filtered.slice(0, nextLimit);
        setLibraryCards(nextSlice);
        setLibraryFilteredTotal(filtered.length);
        setLibraryLoadedPage(nextPage);
        setLibraryHasMore(filtered.length > nextSlice.length);
        setLibraryLoadMoreError(null);
        return;
      }

      const genSnapshot = sequenceGenRef.current;
      const flightKey = `${cacheUserId}|${selectedCategory}|${selectedFilter}|${searchQuery}|p=${nextPage}`;
      if (inFlightLoadMoreRef.current.has(flightKey)) return;

      inFlightLoadMoreRef.current.add(flightKey);
      const signal = abortControllerRef.current?.signal;
      setIsLoadingMoreCards(true);
      setLibraryLoadMoreError(null);

      void useVideoStore
        .getState()
        .fetchLibraryCards({
          userId: cacheUserId,
          category: selectedCategory,
          filter: selectedFilter,
          search: searchQuery,
          page: nextPage,
          limit: MYVIDEO_DEFAULT_LIBRARY_LIMIT,
          forceRefresh: forceRetry,
          signal,
        })
        .then(
          (res) => {
            if (signal?.aborted || sequenceGenRef.current !== genSnapshot) return;
            setLibraryCards((prev) => {
              const merged = mergeDedupeMyVideoCards(prev, res.cards);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.cards.length > 0 &&
                Boolean(res.hasMore);
              setLibraryFilteredTotal(nextTotal);
              setLibraryLoadedPage(nextPage);
              setLibraryHasMore(nextHasMore);
              return merged;
            });
            if (res.allTotal > 0) setTotalVideoCount(res.allTotal);
            setIsLoadingMoreCards(false);
            setLibraryLoadMoreError(null);
          },
          (err) => {
            if (
              signal?.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== genSnapshot
            ) {
              return;
            }
            setIsLoadingMoreCards(false);
            setLibraryLoadMoreError("Chưa tải thêm được video tiếp theo.");
          }
        )
        .finally(() => {
          inFlightLoadMoreRef.current.delete(flightKey);
        });
    },
    [
      isExpandedLibrary,
      cardsStatus,
      libraryHasMore,
      isLoadingMoreCards,
      libraryLoadMoreError,
      libraryLoadedPage,
      cacheUserId,
      selectedCategory,
      selectedFilter,
      searchQuery,
    ]
  );

  // Synchronize optimistic card mutations (favorite / progress / add / delete) cleanly over SWR cards
  const displayedLibraryCards = useMemo(() => {
    if (cardsError && libraryCards.length === 0) return [];
    const liveMap = new Map(savedVideos.map((v) => [v.id, v]));
    const limit = isExpandedLibrary
      ? MYVIDEO_ALL_LIBRARY_LIMIT
      : Math.max(1, libraryLoadedPage) * MYVIDEO_DEFAULT_LIBRARY_LIMIT;

    if (cacheUserId) {
      if (libraryCards.length > 0) {
        const patched = libraryCards.map((card) => {
          const live = liveMap.get(card.id);
          return live ? pickMyVideoCardItem({ ...card, ...live }) : card;
        });
        return filterMyVideoCards(patched, {
          category: selectedCategory,
          filter: selectedFilter,
          search: searchQuery,
        });
      }

      if (
        !cardsError &&
        selectedCategory === "Tất cả" &&
        selectedFilter === "all" &&
        !searchQuery.trim()
      ) {
        const storeState = useVideoStore.getState();
        const chainCards = isExpandedLibrary
          ? storeState.getCachedCardsSnapshot({
              userId: cacheUserId,
              category: "Tất cả",
              filter: "all",
              search: "",
              limit: MYVIDEO_ALL_LIBRARY_LIMIT,
            })?.data?.cards
          : resolveCachedMyVideoCardsChain(storeState.cardsEntryByKey, {
              userId: cacheUserId,
              category: "Tất cả",
              filter: "all",
              search: "",
              limit: MYVIDEO_DEFAULT_LIBRARY_LIMIT,
            })?.items;
        const sourceCards =
          chainCards ??
          (savedVideos.length > 0 && totalVideoCount === savedVideos.length
            ? savedVideos.map((v) => pickMyVideoCardItem(v)).slice(0, limit)
            : []);
        return sourceCards.map((card) => {
          const live = liveMap.get(card.id);
          return live ? pickMyVideoCardItem({ ...card, ...live }) : card;
        });
      }

      return [];
    }

    return filterMyVideoCards(
      savedVideos.map((v) => pickMyVideoCardItem(v)),
      { category: selectedCategory, filter: selectedFilter, search: searchQuery }
    ).slice(0, limit);
  }, [
    cacheUserId,
    cardsError,
    libraryCards,
    savedVideos,
    totalVideoCount,
    selectedCategory,
    selectedFilter,
    searchQuery,
    isExpandedLibrary,
    libraryLoadedPage,
  ]);

  const isAuthGatePending = isCheckingSession && !isAuthResolved;
  const isWaitingForLibraryData =
    !hasClientHydratedSession ||
    isAuthGatePending ||
    (isHydratingVideos && savedVideos.length === 0);

  const showMyVideoSection = topDown([
    isWaitingForLibraryData || workspaceStatus === "loading",
    isWaitingForLibraryData || cardsStatus === "loading",
  ]);
  const showWorkspaceSection = showMyVideoSection(0);
  const showLibrarySection = showMyVideoSection(1);
  const showPersonalProgress =
    hasClientHydratedSession && !isCheckingSession && (isAuthResolved || !cacheUserId);

  const displayedTotalCount = Math.max(totalVideoCount, displayedLibraryCards.length);
  const showHeaderStatsShimmer =
    !hasClientHydratedSession ||
    isCheckingSession ||
    !showWorkspaceSection ||
    (cacheUserId !== null && !isAuthResolved);

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 0. MOBILE-ONLY 56PX (h-14) TOP HEADER BAR (Hidden on Desktop lg:hidden) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={false}
        searchProps={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Tìm video hoặc kênh...",
          onClear: () => setSearchQuery(""),
          hideDesktopInput: true,
        }}
      />

      {/* MAIN STUDIO & EDITORIAL LIBRARY CANVAS */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5 sm:space-y-6">
        {/* DESKTOP INLINE EDITORIAL HEADER (Unified with /study/reading, /study/dictation, /study/exam-prep) */}
        <header className="hidden lg:flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-main font-display">
              Video của tôi
            </h1>
            {showHeaderStatsShimmer ? (
              <span aria-busy="true" className="inline-flex">
                <ShimmerText className="h-3.5 w-24 rounded-md" />
              </span>
            ) : (
              <span className="text-xs font-medium text-muted-theme tabular-nums">
                {displayedTotalCount} video cá nhân
              </span>
            )}
          </div>
          {showWorkspaceSection && !showHeaderStatsShimmer && activeVideo && (
            <span className="text-xs font-medium text-sub truncate max-w-md">
              Đang phát: <strong className="font-semibold text-main">{activeVideo.title}</strong>
            </span>
          )}
        </header>

        {/* MOBILE VIEW MODE UNDERLINE TABS (lg:hidden) */}
        {(showWorkspaceSection ? Boolean(activeVideo) : true) && (
          <div className="lg:hidden border-b border-theme grid grid-cols-2 select-none">
            {!hasClientHydratedSession ? (
              <>
                <span className="py-2.5 px-3 text-xs font-bold font-display flex items-center justify-center gap-1.5 border-b-2 -mb-px border-brand text-brand-text">
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span>Phòng Học</span>
                </span>
                <span className="py-2.5 px-3 text-xs font-bold font-display flex items-center justify-center gap-1.5 border-b-2 -mb-px border-transparent text-sub">
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>Thư Viện</span>
                </span>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMobileViewMode("player")}
                  className={`py-2.5 px-3 text-xs font-bold font-display transition-colors flex items-center justify-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                    mobileViewMode === "player"
                      ? "border-brand text-brand-text"
                      : "border-transparent text-sub hover:text-main"
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>Phòng Học</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileViewMode("library")}
                  className={`py-2.5 px-3 text-xs font-bold font-display transition-colors flex items-center justify-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                    mobileViewMode === "library"
                      ? "border-brand text-brand-text"
                      : "border-transparent text-sub hover:text-main"
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Thư Viện</span>
                </button>
              </>
            )}
          </div>
        )}

        {/* 1. COMPACT INLINE YOUTUBE IMPORT STRIP */}
        <div className={showWorkspaceSection && activeVideo && mobileViewMode === "player" ? "hidden lg:block" : ""}>
          <YouTubeImportDeck
            youtubeInput={youtubeInput}
            setYoutubeInput={setYoutubeInput}
            isImporting={isImporting}
            importError={importError}
            setImportError={setImportError}
            onImport={handleImportYouTube}
            hasActiveVideo={Boolean(showWorkspaceSection && activeVideo)}
            onRescueShellImport={extractYouTubeId(youtubeInput) ? handleRescueShellImport : undefined}
          />
        </div>

        {/* 2. MASTER-DETAIL 2-COLUMN SPLIT WORKSPACE */}
        {!showWorkspaceSection ? (
          <div className={mobileViewMode === "library" ? "hidden lg:block" : ""}>
            <MyVideoWorkspaceSkeleton />
          </div>
        ) : workspaceError && !activeVideo ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/5 px-5 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-main">
                  Chưa tải được phòng học video lúc này
                </p>
                <p className="text-xs text-sub">{workspaceError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWorkspaceRetryNonce((n) => n + 1)}
              className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/50 text-xs font-bold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : activeVideo && (
          <div
            ref={playerWorkspaceRef}
            className={`${
              mobileViewMode === "library" ? "hidden lg:grid " : "grid "
            }grid-cols-1 lg:grid-cols-[1.42fr_1fr] gap-5 xl:gap-6 items-stretch scroll-mt-4 animate-section-reveal`}
          >
            {/* CỘT TRÁI (1.62fr): VIDEO PLAYER STUDIO */}
            <VideoPlayerStudio
              activeVideo={activeVideo}
              iframeRef={iframeRef}
              onIframeReady={handleIframeReady}
              isPlaying={isPlaying}
              togglePlayPause={togglePlayPause}
              jumpToRandomSubtitle={jumpToRandomSubtitle}
              jumpToPrevSubtitle={jumpToPrevSubtitle}
              jumpToNextSubtitle={jumpToNextSubtitle}
              isLoopingSentence={isLoopingSentence}
              toggleLoopSentence={toggleLoopSentence}
              playbackSpeed={playbackSpeed}
              changePlaybackSpeed={changePlaybackSpeed}
              toggleFavorite={toggleFavorite}
              onDeleteVideo={handleDeleteVideo}
              addToast={addToast}
            />

            {/* CỘT PHẢI (1fr): INTERACTIVE MULTI-TAB DOCK */}
            <InteractiveStudyDock
              activeVideo={activeVideo}
              savedVideos={savedVideos}
              rightPanelTab={rightPanelTab}
              setRightPanelTab={setRightPanelTab}
              wordLookupData={wordLookupData}
              setWordLookupData={setWordLookupData}
              handleWordClick={handleWordClick}
              handleSaveWordToNotebook={handleSaveWordToNotebook}
              subViewMode={subViewMode}
              setSubViewMode={setSubViewMode}
              activeSubIndex={activeSubIndex}
              activeWordIndex={activeWordIndex}
              isCueSpeaking={isCueSpeaking}
              handleSeekTo={(_, index) => jumpToSubtitleIndex(index)}
              currentSubIndex={currentSubIndex}
              setCurrentSubIndex={setCurrentSubIndex}
              dictationInput={dictationInput}
              setDictationInput={setDictationInput}
              dictationAnswered={dictationAnswered}
              dictationCorrect={dictationCorrect}
              nearMissFeedback={nearMissFeedback}
              showHint={showHint}
              setShowHint={setShowHint}
              handleCheckDictation={handleCheckDictation}
              handleNextDictation={handleNextDictation}
              isRecording={isRecording}
              waveformBars={waveformBars}
              shadowingScore={shadowingScore}
              toggleShadowingRecord={toggleShadowingRecord}
              studySetHook={studySetHook}
            />
          </div>
        )}

        {/* 3. SEARCH & VIDEO LIBRARY GRID */}
        {!showLibrarySection && (!hasClientHydratedSession || workspaceStatus === "loading") ? (
          <div className={showWorkspaceSection && activeVideo && mobileViewMode === "player" ? "hidden lg:block" : ""}>
            <MyVideoLibrarySkeleton count={5} from={2} />
          </div>
        ) : (
        <div className={showWorkspaceSection && activeVideo && mobileViewMode === "player" ? "hidden lg:block" : "space-y-3"}>
          {activeVideo && mobileViewMode === "library" && (
            <div className="lg:hidden pb-1">
              <button
                type="button"
                onClick={() => {
                  setMobileViewMode("player");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="w-full min-h-[2.5rem] py-2.5 px-4 rounded-full bg-brand-tint border border-brand-subtle text-brand-text text-xs font-bold flex items-center justify-between cursor-pointer active:scale-98 transition-all"
              >
                <div className="flex items-center gap-2 truncate">
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="truncate">Đang học: {activeVideo.title}</span>
                </div>
                <span className="text-xs font-semibold shrink-0 ml-2">Quay lại phòng học →</span>
              </button>
            </div>
          )}
          <VideoLibraryGrid
            videos={displayedLibraryCards}
            activeVideoId={activeVideo?.id}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedFilter={selectedFilter}
            setSelectedFilter={setSelectedFilter}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onSelectVideo={handleSelectVideoWithScroll}
            onToggleFavorite={toggleFavorite}
            onRemoveVideo={handleDeleteVideo}
            isLoadingCards={!showLibrarySection}
            loadError={cardsError}
            onRetry={() => setCardsRetryNonce((n) => n + 1)}
            hasMore={libraryHasMore}
            isLoadingMore={isLoadingMoreCards}
            loadMoreError={libraryLoadMoreError}
            onTriggerLoadMore={() => loadMoreLibraryCards(false)}
            onRetryLoadMore={() => loadMoreLibraryCards(true)}
            isExpanded={isExpandedLibrary}
            onToggleExpand={() => setIsExpandedLibrary((prev) => !prev)}
            totalCount={libraryFilteredTotal}
            showPersonalProgress={showPersonalProgress}
          />
        </div>
        )}
      </div>

      {/* Rescue SRT & Real Transcript Import Modal */}
      <SrtImportModal
        isOpen={isRescueSrtOpen}
        onClose={() => setIsRescueSrtOpen(false)}
        activeVideo={activeVideo}
        onImportSuccess={(subs: SubtitleSentence[]) => {
          if (!activeVideo) return;
          updateVideoSubtitles(activeVideo.id, subs);
          const lastEnd = subs.length > 0 ? subs[subs.length - 1]?.endTime : 0;
          const nextDuration =
            lastEnd > 0 ? formatCompactVideoDuration(lastEnd) : formatCompactVideoDuration(activeVideo.duration);
          const classified = classifyVideoDeterministically({
            videoId: activeVideo.id,
            title: activeVideo.title,
            authorName: activeVideo.authorName,
            subtitles: subs,
          });
          setActiveVideo({
            ...activeVideo,
            subtitles: subs,
            duration: nextDuration,
            category: classified.category,
            level: classified.level,
          });
          setRightPanelTab("subtitles");
        }}
        addToast={addToast}
      />
    </div>
  );
}
