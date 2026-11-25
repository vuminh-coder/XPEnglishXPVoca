"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";
import { useAudioCatalogStore } from "@/stores/audioCatalogStore";
import { speakLessonText, stopTTS, prefetchAudioSentence } from "@/shared/utils/ttsEngine";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { findVideoLessonByKey } from "@/features/listening/data/curatedVideoCatalog";
import { useDeepWordLookup } from "@/shared/hooks/useDeepWordLookup";
import { pick10RandomLessons } from "@/features/listening/utils/randomLessonPicker";
import { formatLevelBadge } from "@/features/listening/components/InteractiveTranscriptSidebar";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import dynamic from "next/dynamic";
import { ListeningListingView } from "./ListeningListingView";
import { ListeningCompletionScreen } from "./ListeningCompletionScreen";
import { ListeningStudioWorkspace } from "./ListeningStudioWorkspace";
import {
  ListeningListingSkeleton,
  ListeningStudioSkeleton,
  VideoListingSkeleton,
  VideoStudioSkeleton,
} from "./LoadingSkeletons";

const SentenceReportModal = dynamic(
  () => import("@/features/listening").then((m) => m.SentenceReportModal),
  { ssr: false }
);

import {
  resolveCanonicalLessonId,
  isSameLessonId,
  isAuthenticatedUserId,
} from "@/features/listening/utils/lessonIdHelper";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import { processHighPrecisionSubtitles, getLastFetchedVideoMeta } from "@/features/listening/services/youtubeSubtitleService";
import { syncRoadmapSessionProgress } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  parseRoadmapUrlContext,
  buildRoadmapReturnUrl,
  applyTranscriptClipLimit,
} from "@/features/roadmap/utils/roadmapNavigation";

// Dual Row Level Definition Sets
const BASIC_LEVELS = new Set(["Easy", "Beginner", "A1", "A2"]);
const ADVANCED_LEVELS = new Set(["Hard", "Advanced", "C1", "C2"]);

const INITIAL_AUDIO_FALLBACK_LESSONS = MOCK_LESSONS_DATA.filter(
  (l: any) =>
    !l.isVideo &&
    !String(l.id).startsWith("vid_") &&
    !String(l.id).startsWith("yt_") &&
    !String(l.id).startsWith("video_") &&
    !String(l.audioUrl || "").includes("youtube") &&
    !String(l.audioUrl || "").includes("youtu.be")
);

function parseCompletedSentencesMap(arr: any[]): { [idx: number]: boolean } {
  const compMap: { [idx: number]: boolean } = {};
  if (!Array.isArray(arr)) return compMap;
  arr.forEach((val: any) => {
    if (typeof val === "number" && !isNaN(val)) {
      compMap[val] = true;
    } else if (typeof val === "string") {
      const parsed = parseInt(val.replace(/\D/g, ""), 10);
      if (!isNaN(parsed)) {
        if (val.startsWith("seg_") && parsed >= 1) {
          compMap[parsed - 1] = true;
        } else {
          compMap[parsed] = true;
        }
      }
    }
  });
  return compMap;
}

export interface DictationPageContentProps {
  basePath?: string;
  initialMode?: "audio" | "video";
}

export function DictationPageContent({
  basePath = "/study/dictation/audio",
  initialMode = "audio",
}: DictationPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawIdParam = searchParams.get("id") || searchParams.get("lessonId");
  const roadmapCtx = useMemo(() => parseRoadmapUrlContext(searchParams), [searchParams]);
  const roadmapReturnUrl = useMemo(
    () => buildRoadmapReturnUrl(roadmapCtx.unitNumber),
    [roadmapCtx.unitNumber]
  );

  const user = useAuthStore((s) => s.user);
  const awardXp = useAuthStore((s) => s.awardXp);
  const addToast = useNotificationStore((s) => s.addToast);
  const setCurrentLessonId = useListeningStore((s) => s.setCurrentLessonId);
  const markLessonCompleted = useListeningStore((s) => s.markLessonCompleted);
  const completedLessonIds = useListeningStore((s) => s.completedLessonIds);
  const setSidebarCollapsed = useUiStore((s) => s.setSidebarCollapsed);
  const setHideBottomNav = useUiStore((s) => s.setHideBottomNav);

  // Hydration guard to eliminate SSR-client mismatches
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Global Audio SWR & Zustand Store hooks
  const cachedAudioLessons = useAudioCatalogStore((s) => s.audioLessons);
  const isAudioLessonsLoading = useAudioCatalogStore((s) => s.isAudioLessonsLoading);
  const fetchAudioLessons = useAudioCatalogStore((s) => s.fetchAudioLessons);
  const fetchAudioLessonDetail = useAudioCatalogStore((s) => s.fetchAudioLessonDetail);
  const audioFilters = useAudioCatalogStore((s) => s.filters);
  const setListingSearch = useAudioCatalogStore((s) => s.setListingSearch);
  const setShuffleSeedBasic = useAudioCatalogStore((s) => s.setShuffleSeedBasic);
  const setShuffleSeedAdvanced = useAudioCatalogStore((s) => s.setShuffleSeedAdvanced);
  const listingSearch = audioFilters.listingSearch;
  const shuffleSeedBasic = audioFilters.shuffleSeedBasic;
  const shuffleSeedAdvanced = audioFilters.shuffleSeedAdvanced;

  // Frame 0 Synchronous Cache Read for lessons list (0ms instant UI return)
  const [lessonsList, setLessonsList] = useState<any[]>(() =>
    cachedAudioLessons && cachedAudioLessons.length > 0
      ? cachedAudioLessons
      : INITIAL_AUDIO_FALLBACK_LESSONS
  );

  useEffect(() => {
    if (cachedAudioLessons && cachedAudioLessons.length > 0) {
      setLessonsList(cachedAudioLessons);
    }
  }, [cachedAudioLessons]);

  const isLoadingLessons = isAudioLessonsLoading && lessonsList.length === 0;

  // Frame 0 Synchronous Cache Read for initial lesson detail
  const initialCachedLessonDetail = useMemo(() => {
    if (!rawIdParam) return null;
    const lookup = resolveCanonicalLessonId(rawIdParam) || rawIdParam;
    return useAudioCatalogStore.getState().audioDetailCache[lookup]?.data || null;
  }, [rawIdParam]);

  // Detailed lessons map with multi-key aliasing
  const [detailedLessonsMap, setDetailedLessonsMap] = useState<Record<string, any>>(() => {
    if (initialCachedLessonDetail && initialCachedLessonDetail.id) {
      return {
        [initialCachedLessonDetail.id]: initialCachedLessonDetail,
        ...(rawIdParam ? { [rawIdParam]: initialCachedLessonDetail } : {}),
      };
    }
    return {};
  });

  const [isLoadingLessonDetail, setIsLoadingLessonDetail] = useState<boolean>(() =>
    Boolean(rawIdParam && !initialCachedLessonDetail)
  );

  // Selected lesson state (Frame 0 Synchronous Canonical Normalization)
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(() => {
    if (!rawIdParam) return null;
    return resolveCanonicalLessonId(rawIdParam) || rawIdParam;
  });
  const [isInPlaceSwitchingLesson, setIsInPlaceSwitchingLesson] = useState<boolean>(false);

  // Universal lesson resolution helper with full alias support
  const rawCurrentLesson = useMemo(() => {
    if (!selectedLessonId && !rawIdParam) return null;
    const lookupKey = selectedLessonId || rawIdParam || "";
    const canonical = resolveCanonicalLessonId(lookupKey, lessonsList);

    // 1. Direct match in detailedLessonsMap by canonical or lookupKey
    if (canonical && detailedLessonsMap[canonical]?.transcript?.length) {
      return detailedLessonsMap[canonical];
    }
    if (detailedLessonsMap[lookupKey]?.transcript?.length) {
      return detailedLessonsMap[lookupKey];
    }

    // 2. Pad3 / numeric alias match in detailed map
    // GUARD: Only attempt numeric alias resolution for pure digits or lesson-prefixed IDs
    // Never for UUIDs (e.g. "1481dc60-fe8a-4fa9-830b-9a227ede9b6e")
    const isNumericLookup = /^\d+$/.test(lookupKey) || /^(?:listen|lesson|toeic|ielts)[\w-]*?_?\d+$/i.test(lookupKey);
    if (isNumericLookup) {
      const num = parseInt(lookupKey.replace(/\D/g, "") || lookupKey, 10);
      if (!isNaN(num)) {
        const pad3 = String(num).padStart(3, "0");
        if (detailedLessonsMap[pad3]?.transcript?.length) return detailedLessonsMap[pad3];
        if (detailedLessonsMap[`listen_${pad3}`]?.transcript?.length) return detailedLessonsMap[`listen_${pad3}`];
        if (detailedLessonsMap[String(num)]?.transcript?.length) return detailedLessonsMap[String(num)];
      }
    }

    // 2b. Iterate detailedLessonsMap values with isSameLessonId (UUID-safe)
    for (const val of Object.values(detailedLessonsMap)) {
      if (val && (isSameLessonId(val.id, lookupKey) || isSameLessonId(val.id, canonical))) {
        if (val.transcript?.length) return val;
      }
    }

    // 3. Match from lessonsList (from DB or SWR Cache)
    if (lessonsList.length > 0) {
      const resolvedId = canonical || resolveCanonicalLessonId(lookupKey, lessonsList);
      if (resolvedId) {
        if (detailedLessonsMap[resolvedId]?.transcript?.length) return detailedLessonsMap[resolvedId];
        const fromList = lessonsList.find((l) => isSameLessonId(l.id, resolvedId));
        if (fromList?.transcript?.length) return fromList;
      }
      const directFromList = lessonsList.find((l) => isSameLessonId(l.id, lookupKey));
      if (directFromList?.transcript?.length) return directFromList;
    }

    // 4. TRUE SWR: Offline in-memory mock fallback in RAM (0ms instant display)
    // Never freeze user for 5-8s while Neon DB cold starts!
    const fallbackId = canonical || resolveCanonicalLessonId(lookupKey, MOCK_LESSONS_DATA) || lookupKey;
    const fromMock = MOCK_LESSONS_DATA.find((l) => isSameLessonId(l.id, fallbackId));
    if (fromMock?.transcript?.length) return fromMock;

    // 4b. Video lesson mock fallback (curated catalog first, then legacy video lessons)
    const fromVideoMock =
      findVideoLessonByKey(lookupKey) ||
      MOCK_VIDEO_LESSONS.find(
        (v) => v.id === lookupKey || v.slug === lookupKey || v.externalId === lookupKey
      );
    if (fromVideoMock?.segments?.length) {
      return {
        id: fromVideoMock.id,
        title: fromVideoMock.title,
        description: fromVideoMock.description,
        level: fromVideoMock.cefrLevel,
        audioUrl: `https://www.youtube.com/watch?v=${fromVideoMock.externalId}`,
        duration: fromVideoMock.durationSeconds,
        category: fromVideoMock.categoryName,
        imageUrl: fromVideoMock.thumbnailUrl,
        totalSentences: fromVideoMock.segments.length,
        transcript: fromVideoMock.segments.map((seg, idx) => ({
          id: `seg_${idx + 1}`,
          startTime: seg.startTime,
          endTime: seg.endTime,
          text: seg.text,
          ipaUs: seg.ipaUs || "",
          ipaUk: "",
          translationVi: seg.translationVi,
          explanationVi: seg.explanationAi || "",
          properNouns: seg.properNouns || [],
          keywords: seg.keywords || [],
          wordTimings: Array.isArray(seg.wordTimings) ? seg.wordTimings : undefined,
        })),
        videoMetadata: {
          sourceType: fromVideoMock.sourceType,
          externalId: fromVideoMock.externalId,
          thumbnailUrl: fromVideoMock.thumbnailUrl,
          supportedTypes: fromVideoMock.supportedTypes,
          cefrLevel: fromVideoMock.cefrLevel,
          wpmSpeed: fromVideoMock.wpmSpeed,
        },
      };
    }

    // 5. While DB is actively fetching detail for an unknown lesson, wait for DB
    if (isLoadingLessonDetail) return null;

    return null;
  }, [selectedLessonId, rawIdParam, detailedLessonsMap, lessonsList, isLoadingLessonDetail]);

  const currentLesson = useMemo(
    () => applyTranscriptClipLimit(rawCurrentLesson, roadmapCtx.clipLimit),
    [rawCurrentLesson, roadmapCtx.clipLimit]
  );

  // Dynamic page title synchronization
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (currentLesson?.title) {
      document.title = `${currentLesson.title} - Luyện Nghe Chép Chính Tả | XP English`;
    } else {
      document.title = "Luyện Nghe Chép Chính Tả (Dictation) | XP English";
    }
  }, [currentLesson?.title]);

  // Single-sentence focus states
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [playingSentenceText, setPlayingSentenceText] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [sentencePlaybackTime, setSentencePlaybackTime] = useState<number>(0);
  const [isLessonFinished, setIsLessonFinished] = useState(false);
  const [completedSentences, setCompletedSentences] = useState<{
    [idx: number]: boolean;
  }>({});
  const [sentenceStatsMap, setSentenceStatsMap] = useState<Record<number, { matched: number; total: number }>>({});

  const calculatedAccuracy = useMemo(() => {
    const entries = Object.values(sentenceStatsMap);
    if (entries.length === 0) return 100;
    let totalMatched = 0;
    let totalWords = 0;
    entries.forEach((e) => {
      totalMatched += e.matched;
      totalWords += e.total;
    });
    if (totalWords === 0) return 100;
    return Math.round((totalMatched / totalWords) * 100);
  }, [sentenceStatsMap]);

  const currentSentence =
    currentLesson?.transcript?.[currentSentenceIndex] ||
    (currentLesson?.transcript && currentLesson.transcript.length > 0
      ? currentLesson.transcript[0]
      : null);

  const totalSentencesCount = currentLesson?.transcript?.length || 0;

  const isCurrentLessonVideo = Boolean(
    (currentLesson as any)?.videoMetadata ||
    (currentLesson as any)?.sourceType === "YOUTUBE" ||
    currentLesson?.audioUrl?.includes("youtube.com") ||
    currentLesson?.audioUrl?.includes("youtu.be") ||
    extractYouTubeVideoId(
      currentLesson?.audioUrl || (currentLesson as any)?.videoMetadata?.externalId || currentLesson?.id || ""
    )
  );

  // Isolated practice timer (updated by StudioTimerBadge)
  const elapsedTimeRef = useRef(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const handleElapsedTimeTick = useCallback((sec: number) => {
    elapsedTimeRef.current = sec;
  }, []);

  // Debounce ref for background database progress sync (1.2s debounce)
  const progressDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (progressDebounceTimerRef.current) {
        clearTimeout(progressDebounceTimerRef.current);
      }
    };
  }, []);

  // Sentence Utility Toolbar States
  const [savedSentenceKeys, setSavedSentenceKeys] = useState<string[]>([]);
  const [, setCloudNoteText] = useState("");

  const [fontSizeLevel, setFontSizeLevel] = useState<number>(0);
  const [autoNextSentence, setAutoNextSentence] = useState<boolean>(true);
  const [hideTranslation, setHideTranslation] = useState<boolean>(false);
  const [currentAccent, setCurrentAccent] = useState<string>("en-US");
  const [currentVolume, setCurrentVolume] = useState<number>(1.0);

  // Sync client persistent preferences safely after mount
  useEffect(() => {
    try {
      const fsRaw = localStorage.getItem("xp_listening_font_size");
      if (fsRaw) setFontSizeLevel(parseInt(fsRaw, 10));

      const anRaw = localStorage.getItem("xp_listening_auto_next");
      if (anRaw !== null) setAutoNextSentence(JSON.parse(anRaw));

      const htRaw = localStorage.getItem("xp_listening_hide_trans");
      if (htRaw !== null) setHideTranslation(JSON.parse(htRaw));

      const volRaw = localStorage.getItem("xp_listening_volume");
      if (volRaw) setCurrentVolume(parseFloat(volRaw));
    } catch {}
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect -- Sync accent from current lesson */
  useEffect(() => {
    if (currentLesson?.accent) {
      setCurrentAccent(currentLesson.accent);
    }
  }, [currentLesson?.accent]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Zero-latency Audio Prefetch: Prefetch sentence N+1 in memory
  useEffect(() => {
    if (!currentLesson?.transcript) return;
    const nextSentence = currentLesson.transcript[currentSentenceIndex + 1];
    if (nextSentence?.text) {
      prefetchAudioSentence(nextSentence.text, currentAccent);
    }
  }, [currentLesson, currentSentenceIndex, currentAccent]);

  // 1. SWR Audio Lessons Fetch via useAudioCatalogStore
  useEffect(() => {
    fetchAudioLessons({ userId: user?.id, mode: initialMode });
  }, [user?.id, initialMode, fetchAudioLessons]);

  const [, setIsSyncingDb] = useState(false);
  const [isShufflingBasic, setIsShufflingBasic] = useState(false);
  const [isShufflingAdvanced, setIsShufflingAdvanced] = useState(false);
  const [isShufflingRecommendations, setIsShufflingRecommendations] = useState(false);

  // Sync URL ?id= param with database lessons (Dashboard Architecture with SWR)
  // Cache guard uses ref & alias comparison to prevent infinite re-fetching
  const lastFetchedLessonRef = useRef<string | null>(null);
  const isLeavingStudioRef = useRef(false);

  // Synchronous resolution of canonical lesson id
  const canonicalQueryId = useMemo(() => {
    return resolveCanonicalLessonId(selectedLessonId || rawIdParam, lessonsList);
  }, [selectedLessonId, rawIdParam, lessonsList]);

  // 2. SWR Instant 0ms Local Cache Hydration & Background Neon DB Fetch for Lesson Detail (Dashboard Architecture)
  /* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- SWR single lesson detail hydration and fetch */
  useEffect(() => {
    if (!selectedLessonId && !rawIdParam) {
      setIsLoadingLessonDetail(false);
      lastFetchedLessonRef.current = null;
      return;
    }

    if (isLeavingStudioRef.current) return;

    const queryLessonId: string = canonicalQueryId || selectedLessonId || rawIdParam || "";
    if (!queryLessonId) return;

    // Cache guard: If already fetched or present in detailedLessonsMap, do not re-fetch
    if (
      lastFetchedLessonRef.current &&
      isSameLessonId(lastFetchedLessonRef.current, queryLessonId) &&
      detailedLessonsMap[queryLessonId]?.transcript?.length
    ) {
      setIsLoadingLessonDetail(false);
      return;
    }

    let isMounted = true;
    const detailCacheKey = `xp_voca_listening_detail_${queryLessonId}_${user?.id || "guest"}`;

    // Tầng 1: SWR 0ms Instant Local Cache Hydration
    if (typeof window !== "undefined") {
      try {
        const canonical = resolveCanonicalLessonId(queryLessonId);
        const isNumericOrPrefix = /^\d+$/.test(queryLessonId) || /^(?:listen|lesson)[\w-]*?_?\d+$/i.test(queryLessonId);
        const num = isNumericOrPrefix ? parseInt(queryLessonId.match(/_?(\d+)$/)?.[1] || queryLessonId, 10) : NaN;
        const pad3 = !isNaN(num) ? String(num).padStart(3, "0") : "";

        const keysToProbe = [
          detailCacheKey,
          `xp_voca_listening_detail_${queryLessonId}`,
          canonical ? `xp_voca_listening_detail_${canonical}_${user?.id || "guest"}` : null,
          canonical ? `xp_voca_listening_detail_${canonical}` : null,
          pad3 ? `xp_voca_listening_detail_listen_${pad3}_${user?.id || "guest"}` : null,
          pad3 ? `xp_voca_listening_detail_listen_${pad3}` : null,
        ].filter(Boolean) as string[];

        let raw: string | null = null;
        for (const k of keysToProbe) {
          const item = localStorage.getItem(k);
          if (item) {
            raw = item;
            break;
          }
        }

        if (raw) {
          const cached = JSON.parse(raw);
          const isMatchingLesson =
            cached &&
            cached.id &&
            cached._timelineRev === "v3_20261125" &&
            (isSameLessonId(cached.id, queryLessonId) || (canonical && isSameLessonId(cached.id, canonical)));
          if (isMatchingLesson && Array.isArray(cached.transcript) && cached.transcript.length > 0) {
            setDetailedLessonsMap((prev) => {
              const next: Record<string, any> = {
                ...prev,
                [cached.id]: cached,
                [queryLessonId]: cached,
              };
              if (rawIdParam) next[rawIdParam] = cached;
              if (canonical) next[canonical] = cached;
              return next;
            });
            setIsLoadingLessonDetail(false);
            if (cached.userProgress) {
              const prog = cached.userProgress;
              if (Array.isArray(prog.completedSentences)) {
                setCompletedSentences(parseCompletedSentencesMap(prog.completedSentences));
              }
              if (Array.isArray(prog.bookmarkedSentences)) {
                setSavedSentenceKeys(prog.bookmarkedSentences);
              }
              if (prog.timeSpent && prog.timeSpent > 0) {
                elapsedTimeRef.current = prog.timeSpent;
              }
              if (prog.status === "COMPLETED") {
                setIsLessonFinished(true);
              }
            }
            if (cached.userNote !== undefined) {
              setCloudNoteText(cached.userNote || "");
            }
          } else if (cached && cached.id && !isMatchingLesson) {
            // Remove corrupted cache from earlier faulty API response
            for (const k of keysToProbe) {
              try { localStorage.removeItem(k); } catch {}
            }
          }
        }
      } catch (err) {
        console.warn("[Listening] Failed to load cached lesson detail:", err);
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    // Tầng 2: Background Neon Database Reconciliation
    const fetchLessonDetail = async () => {
      try {
        const res = await fetch(
          `/api/listening/lessons/${queryLessonId}?userId=${user?.id || ""}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          }
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        if (isMounted && json.success && json.data) {
          const detail = json.data;
          const canonical = resolveCanonicalLessonId(queryLessonId);
          const isMatchingLesson =
            isSameLessonId(detail.id, queryLessonId) || (canonical && isSameLessonId(detail.id, canonical));

          if (!isMatchingLesson) {
            console.warn(`[Listening] Discarding mismatched lesson detail response: requested ${queryLessonId}, received ${detail.id}`);
            setIsLoadingLessonDetail(false);
            return;
          }

          lastFetchedLessonRef.current = detail.id;

          setDetailedLessonsMap((prev) => {
            const next: Record<string, any> = {
              ...prev,
              [detail.id]: detail,
              [queryLessonId]: detail,
            };
            if (rawIdParam) next[rawIdParam] = detail;
            // Only create pad3/listen_NNN aliases for genuine numeric or listen-prefixed lesson IDs
            const isNumericId = /^\d+$/.test(detail.id || "") || /^(?:listen|lesson)[\w-]*?_?\d+$/i.test(detail.id || "");
            if (isNumericId) {
              const num = parseInt((detail.id || "").replace(/\D/g, "") || rawIdParam || "", 10);
              if (!isNaN(num)) {
                const pad3 = String(num).padStart(3, "0");
                next[pad3] = detail;
                next[`listen_${pad3}`] = detail;
                next[String(num)] = detail;
              }
            }
            return next;
          });

          if (selectedLessonId !== detail.id && !isSameLessonId(selectedLessonId, detail.id)) {
            setSelectedLessonId(detail.id);
            setCurrentLessonId(detail.id);
          }

          try {
            const payloadToCache = JSON.stringify({ ...detail, _timelineRev: "v3_20261125" });
            localStorage.setItem(detailCacheKey, payloadToCache);
            localStorage.setItem(`xp_voca_listening_detail_${detail.id}_${user?.id || "guest"}`, payloadToCache);
            if (rawIdParam) {
              localStorage.setItem(`xp_voca_listening_detail_${rawIdParam}_${user?.id || "guest"}`, payloadToCache);
            }
          } catch {}

          setLessonsList((prev) => {
            const idx = prev.findIndex((l) => isSameLessonId(l.id, detail.id));
            if (idx !== -1) {
              const updated = [...prev];
              updated[idx] = { ...updated[idx], ...detail };
              return updated;
            }
            return prev.length > 0 ? [detail, ...prev] : prev;
          });

          if (detail.userProgress) {
            const prog = detail.userProgress;
            if (Array.isArray(prog.completedSentences)) {
              setCompletedSentences(parseCompletedSentencesMap(prog.completedSentences));
            }
            if (Array.isArray(prog.bookmarkedSentences)) {
              setSavedSentenceKeys(prog.bookmarkedSentences);
            }
            if (prog.timeSpent && prog.timeSpent > 0) {
              elapsedTimeRef.current = prog.timeSpent;
              setElapsedTime(prog.timeSpent);
            }
            if (prog.status === "COMPLETED") {
              setIsLessonFinished(true);
            }
          }
          if (detail.userNote !== undefined) {
            setCloudNoteText(detail.userNote || "");
          }
        }
      } catch (err: any) {
        if (!isMounted) return;
        if (err?.name === "AbortError") {
          console.warn("[Listening] Lesson detail request timed out.");
        } else {
          console.warn("[Listening] Detail DB fetch fallback to local lesson:", err?.message || err);
        }
        if (isMounted) {
          const fallbackLesson =
            MOCK_LESSONS_DATA.find((l) => isSameLessonId(l.id, queryLessonId)) ||
            MOCK_LESSONS_DATA.find((l) => l.id === queryLessonId);
          if (fallbackLesson) {
            lastFetchedLessonRef.current = fallbackLesson.id;
            setDetailedLessonsMap((prev) => ({
              ...prev,
              [fallbackLesson.id]: fallbackLesson,
              [queryLessonId]: fallbackLesson,
            }));
          } else {
            const fallbackVideo = MOCK_VIDEO_LESSONS.find(
              (v) => v.id === queryLessonId || v.slug === queryLessonId || v.externalId === queryLessonId
            );
            if (fallbackVideo) {
              const mappedVideo = {
                id: fallbackVideo.id,
                title: fallbackVideo.title,
                description: fallbackVideo.description,
                level: fallbackVideo.cefrLevel,
                audioUrl: `https://www.youtube.com/watch?v=${fallbackVideo.externalId}`,
                duration: fallbackVideo.durationSeconds,
                category: fallbackVideo.categoryName,
                imageUrl: fallbackVideo.thumbnailUrl,
                totalSentences: fallbackVideo.segments.length,
                transcript: fallbackVideo.segments.map((seg, idx) => ({
                  id: `seg_${idx + 1}`,
                  startTime: seg.startTime,
                  endTime: seg.endTime,
                  text: seg.text,
                  ipaUs: seg.ipaUs || "",
                  ipaUk: "",
                  translationVi: seg.translationVi,
                  explanationVi: seg.explanationAi || "",
                  properNouns: seg.properNouns || [],
                  keywords: seg.keywords || [],
                })),
                videoMetadata: {
                  sourceType: fallbackVideo.sourceType,
                  externalId: fallbackVideo.externalId,
                  thumbnailUrl: fallbackVideo.thumbnailUrl,
                  supportedTypes: fallbackVideo.supportedTypes,
                  cefrLevel: fallbackVideo.cefrLevel,
                  wpmSpeed: fallbackVideo.wpmSpeed,
                },
              };
              lastFetchedLessonRef.current = mappedVideo.id;
              setDetailedLessonsMap((prev) => ({
                ...prev,
                [mappedVideo.id]: mappedVideo,
                [queryLessonId]: mappedVideo,
              }));
            }
          }
        }
      } finally {
        clearTimeout(timeoutId);
        if (isMounted) setIsLoadingLessonDetail(false);
      }
    };
    fetchLessonDetail();
    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [canonicalQueryId, user?.id, rawIdParam, addToast]);
  /* eslint-enable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

  // Current sentence bookmark key
  const currentSentenceKey = `${selectedLessonId || "lesson"}_${currentSentenceIndex}`;
  const isCurrentSentenceBookmarked = savedSentenceKeys.includes(currentSentenceKey);

  const handleToggleBookmark = useCallback(async () => {
    let nextKeys: string[];
    if (isCurrentSentenceBookmarked) {
      nextKeys = savedSentenceKeys.filter((k) => k !== currentSentenceKey);
      addToast({ type: "info", title: "Đã bỏ lưu câu khỏi sổ tay! 🔖" });
    } else {
      nextKeys = [...savedSentenceKeys, currentSentenceKey];
      awardXp(5, "dictation");
      addToast({
        type: "success",
        title: "⭐ Đã lưu câu vào sổ tay luyện tập! (+5 XP)",
        message: currentSentence?.text
          ? `"${currentSentence.text.slice(0, 45)}..."`
          : "Đã lưu câu thành công!",
      });
    }
    setSavedSentenceKeys(nextKeys);

    if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
      setIsSyncingDb(true);
      try {
        await fetch("/api/listening/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            lessonId: currentLesson.id,
            bookmarkedSentences: nextKeys,
          }),
        });
      } catch (e) {
        console.error("Error persisting bookmark to DB:", e);
      } finally {
        setIsSyncingDb(false);
      }
    }
  }, [isCurrentSentenceBookmarked, savedSentenceKeys, currentSentenceKey, addToast, awardXp, currentSentence, currentLesson, user]);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<string>("spelling");
  const [reportDescription, setReportDescription] = useState<string>("");

  const handleReportSentence = useCallback(() => {
    setShowReportModal(true);
  }, []);

  const handleSubmitReport = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setShowReportModal(false);
    setReportDescription("");
    addToast({
      type: "success",
      title: "🚩 Đã gửi phản ánh thành công!",
      message:
        "Cảm ơn bạn đã đóng góp! Ban biên tập sẽ kiểm tra và cập nhật câu trong 24h.",
    });
  }, [addToast]);

  const handleAdjustFontSize = useCallback(
    (delta: number) => {
      const nextLevel = Math.max(0, Math.min(3, fontSizeLevel + delta));
      if (nextLevel === fontSizeLevel) return;

      setFontSizeLevel(nextLevel);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("xp_listening_font_size", String(nextLevel));
        } catch {}
      }
      const labels = [
        "Tiêu chuẩn (14px)",
        "Vừa (16px)",
        "Lớn (18px)",
        "Rất lớn (20px)",
      ];
      addToast({ type: "info", title: `Cỡ chữ: ${labels[nextLevel]}` });
    },
    [fontSizeLevel, addToast]
  );

  // Practice time tracker
  useStudyTimeTracker("dictation", {
    activeCondition: !!selectedLessonId,
  });

  // Sentence Audio Timer (Only for synthetic TTS / local audio; VideoCinemaFrame is authoritative for video lessons)
  useEffect(() => {
    if (isCurrentLessonVideo) return;
    if (!playingSentenceText || !currentSentence?.text) return;

    const sentenceDuration =
      (currentSentence as any)?.startTime !== undefined &&
      (currentSentence as any)?.endTime !== undefined &&
      (currentSentence as any)?.endTime > (currentSentence as any)?.startTime
        ? Number(((currentSentence as any).endTime - (currentSentence as any).startTime).toFixed(1))
        : Math.max(
            3,
            Math.ceil(currentSentence.text.trim().split(/\s+/).length / (2.2 * playbackSpeed))
          );

    const timer = setInterval(() => {
      setSentencePlaybackTime((prev) => {
        if (prev >= sentenceDuration) {
          return sentenceDuration;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [playingSentenceText, currentSentence?.text, playbackSpeed, isCurrentLessonVideo]);

  const formatElapsedTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Sync URL & Auto collapse sidebar
  /* eslint-disable react-hooks/set-state-in-effect -- Sync URL query param to selectedLessonId */
  useEffect(() => {
    if (rawIdParam && !isLeavingStudioRef.current) {
      const canonical = resolveCanonicalLessonId(rawIdParam, lessonsList);
      if (canonical && !isSameLessonId(selectedLessonId, canonical)) {
        setSelectedLessonId(canonical);
        setCurrentLessonId(canonical);
        setSidebarCollapsed(true);
      }
    }
  }, [rawIdParam, lessonsList, selectedLessonId, setCurrentLessonId, setSidebarCollapsed]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Automatically ensure sidebar is collapsed when in listening studio workspace
  useEffect(() => {
    if (selectedLessonId) {
      setSidebarCollapsed(true);
      setHideBottomNav(true);
      return () => {
        setHideBottomNav(false);
      };
    } else {
      setHideBottomNav(false);
    }
  }, [selectedLessonId, setSidebarCollapsed, setHideBottomNav]);

  // Stabilize completedLessonIds key to prevent unnecessary re-computations
  const completedLessonIdsKey = useMemo(() => {
    return Array.isArray(completedLessonIds) ? completedLessonIds.join(",") : "";
  }, [completedLessonIds]);

  const displayedBasicLessons = useMemo(() => {
    const easyPool = lessonsList.filter((l) => {
      const lvl = (l.level || "").toUpperCase();
      return (
        BASIC_LEVELS.has(l.level) ||
        lvl.includes("A1") ||
        lvl.includes("A2") ||
        lvl.includes("EASY") ||
        lvl.includes("BEGINNER")
      );
    });
    const safeBasic = easyPool.length > 0 ? easyPool : lessonsList.slice(0, Math.ceil(lessonsList.length / 3));

    if (listingSearch.trim()) {
      const q = listingSearch.toLowerCase();
      return safeBasic.filter(
        (l) => l.title.toLowerCase().includes(q) || l.category?.toLowerCase().includes(q)
      );
    }
    if (shuffleSeedBasic === 0) return safeBasic;
    const offset = (shuffleSeedBasic * 5) % Math.max(1, safeBasic.length);
    return [...safeBasic.slice(offset), ...safeBasic.slice(0, offset)];
  }, [lessonsList, listingSearch, shuffleSeedBasic]);

  const displayedAdvancedLessons = useMemo(() => {
    const hardPool = lessonsList.filter((l) => {
      const lvl = (l.level || "").toUpperCase();
      return (
        ADVANCED_LEVELS.has(l.level) ||
        lvl.includes("C1") ||
        lvl.includes("C2") ||
        lvl.includes("HARD") ||
        lvl.includes("ADVANCED")
      );
    });
    const safeAdv = hardPool.length > 0 ? hardPool : lessonsList.slice(Math.ceil((lessonsList.length * 2) / 3));

    if (listingSearch.trim()) {
      const q = listingSearch.toLowerCase();
      return safeAdv.filter(
        (l) => l.title.toLowerCase().includes(q) || l.category?.toLowerCase().includes(q)
      );
    }
    if (shuffleSeedAdvanced === 0) return safeAdv;
    const offset = (shuffleSeedAdvanced * 5) % Math.max(1, safeAdv.length);
    return [...safeAdv.slice(offset), ...safeAdv.slice(0, offset)];
  }, [lessonsList, listingSearch, shuffleSeedAdvanced]);

  const handleShuffleBasic = useCallback(() => {
    setIsShufflingBasic(true);
    setTimeout(() => {
      setShuffleSeedBasic((prev) => prev + 1);
      setIsShufflingBasic(false);
      addToast({ type: "info", title: "Đã đổi 5 bài cơ bản ngẫu nhiên mới!" });
    }, 180);
  }, [addToast]);

  const handleShuffleAdvanced = useCallback(() => {
    setIsShufflingAdvanced(true);
    setTimeout(() => {
      setShuffleSeedAdvanced((prev) => prev + 1);
      setIsShufflingAdvanced(false);
      addToast({ type: "info", title: "Đã đổi 5 bài nâng cao ngẫu nhiên mới!" });
    }, 180);
  }, [addToast]);

  const handleSelectLesson = useCallback((lessonId: string) => {
    stopTTS();
    setPlayingSentenceText(null);
    const canonical = resolveCanonicalLessonId(lessonId, lessonsList);
    const isCached =
      !!detailedLessonsMap[lessonId]?.transcript?.length ||
      (canonical ? !!detailedLessonsMap[canonical]?.transcript?.length : false);

    if (selectedLessonId && isCached) {
      setIsInPlaceSwitchingLesson(true);
      setTimeout(() => {
        setIsInPlaceSwitchingLesson(false);
      }, 180);
    } else {
      setIsLoadingLessonDetail(!isCached);
    }

    setSelectedLessonId(canonical || lessonId);
    setCurrentLessonId(canonical || lessonId);
    setIsLessonFinished(false);
    setCurrentSentenceIndex(0);
    setSentencePlaybackTime(0);
    setSentenceStatsMap({});
    setSidebarCollapsed(true);
    try {
      localStorage.setItem("xp_voca_last_listening_lesson", canonical || lessonId);
    } catch {}

    const isVideo =
      lessonId.startsWith("vid_") ||
      lessonId.startsWith("yt_") ||
      lessonId.startsWith("video_") ||
      MOCK_VIDEO_LESSONS.some((v) => v.id === lessonId || v.slug === lessonId || v.externalId === lessonId);

    // CRITICAL: When the user is in Audio mode, stay on Audio route!
    // Never force-redirect to /video unless explicitly in video mode or on video branch.
    const targetRoute =
      initialMode === "video" || (!basePath.includes("/audio") && isVideo)
        ? "/study/dictation/video"
        : basePath;

    const lessonIdx = lessonsList.findIndex((l) => isSameLessonId(l.id, lessonId));
    if (lessonIdx !== -1 && !isVideo) {
      router.push(`${targetRoute}?id=${lessonIdx + 1}`);
    } else {
      router.push(`${targetRoute}?id=${lessonId}`);
    }
  }, [lessonsList, router, setCurrentLessonId, setSidebarCollapsed, detailedLessonsMap, basePath, selectedLessonId, initialMode]);

  const handleBackToListing = useCallback(() => {
    isLeavingStudioRef.current = true;
    stopTTS();
    setPlayingSentenceText(null);
    setSelectedLessonId(null);
    setCurrentLessonId("");
    setIsLessonFinished(false);
    setCurrentSentenceIndex(0);
    setSentencePlaybackTime(0);
    setSidebarCollapsed(false);
    lastFetchedLessonRef.current = null;
    localStorage.removeItem("xp_voca_last_listening_lesson");
    router.push(roadmapCtx.isFromRoadmap ? roadmapReturnUrl : basePath);
    setTimeout(() => {
      isLeavingStudioRef.current = false;
    }, 400);
  }, [router, basePath, roadmapCtx.isFromRoadmap, roadmapReturnUrl, setCurrentLessonId, setSidebarCollapsed]);

  // Form State: Create New Article
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createModeTab, setCreateModeTab] = useState<"text" | "youtube">("text");
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const [newThumbnail, setNewThumbnail] = useState("");
  const [newAccent, setNewAccent] = useState("en-US");
  const [newLevel, setNewLevel] = useState("B1");
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isExtractingYoutube, setIsExtractingYoutube] = useState(false);

  const extractYoutubeId = (url: string): string | null => {
    return extractYouTubeVideoId(url);
  };

  const handleExtractYoutubeSubtitles = async () => {
    const videoId = extractYoutubeId(youtubeUrl);
    if (!videoId) {
      addToast({
        type: "warning",
        title: "Link YouTube không hợp lệ",
        message: "Hỗ trợ mọi định dạng: watch?v=..., youtu.be/..., shorts/..., hoặc live/...",
      });
      return;
    }

    try {
      setIsExtractingYoutube(true);
      addToast({
        type: "info",
        title: "Đang bóc tách & chuẩn hóa phụ đề từ YouTube...",
      });

      const { storeSubtitles, metadata } = await processHighPrecisionSubtitles(
        videoId,
        newTitle.trim() || undefined
      );
      const serverMeta = getLastFetchedVideoMeta();

      const sentences = storeSubtitles
        .map((sub, idx) => {
          const startTime = Number.isFinite(sub.startTime) ? sub.startTime : idx * 5;
          const endTime =
            Number.isFinite(sub.endTime) && sub.endTime > startTime
              ? sub.endTime
              : startTime + 4;
          return {
            id: idx + 1,
            text: sub.textEn,
            translation: sub.textVn || "",
            startTime,
            endTime,
            wordTimings: sub.wordTimings,
          };
        })
        .filter((s) => s.text.trim().length > 0);

      if (sentences.length === 0) {
        throw new Error("Không trích xuất được phụ đề văn bản hợp lệ");
      }

      const lastEnd = sentences[sentences.length - 1]?.endTime ?? 180;
      const autoTitle =
        newTitle.trim() || metadata?.title || serverMeta?.title || `YouTube Dictation: ${videoId}`;
      const autoThumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

      const createRes = await fetch("/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: autoTitle,
          category: "YouTube Dictation",
          level: newLevel,
          accent: newAccent,
          duration: `${Math.max(1, Math.ceil(lastEnd / 60))} min`,
          audioUrl: `https://www.youtube.com/watch?v=${videoId}`,
          imageUrl: newThumbnail.trim() || autoThumbnail,
          transcript: sentences,
        }),
      });

      const createJson = await createRes.json();
      if (createJson.success && createJson.data) {
        setLessonsList((prev) => [createJson.data, ...prev]);
        setShowCreateForm(false);
        setYoutubeUrl("");
        setNewTitle("");
        handleSelectLesson(createJson.data.id);
        awardXp(20, "dictation");
        addToast({
          type: "success",
          title: "🎉 Đã tạo bài Video Dictation thành công! (+20 XP)",
          message: `Đã chuẩn hóa ${sentences.length} câu phụ đề khớp mốc thời gian.`,
        });
      } else {
        throw new Error(createJson.error || "Không thể lưu bài học");
      }
    } catch (err: any) {
      console.error("Error extracting YouTube captions:", err);
      addToast({
        type: "error",
        title: "Không trích xuất được phụ đề tự động",
        message:
          err?.message ||
          "Video chưa có CC tiếng Anh. Bạn có thể chuyển sang tab Video YouTube -> Thêm Video YouTube để dán .SRT hoặc Transcript thật.",
      });
    } finally {
      setIsExtractingYoutube(false);
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createModeTab === "youtube") {
      await handleExtractYoutubeSubtitles();
      return;
    }
    if (!newTitle.trim() || !newText.trim() || isCreatingLesson) {
      addToast({
        type: "warning",
        title: "Vui lòng nhập đầy đủ tiêu đề và nội dung đoạn văn!",
      });
      return;
    }

    setIsCreatingLesson(true);
    const sentences = newText
      .split(/(?<=[.?!])\s+/)
      .filter((s) => s.trim().length > 0)
      .map((s, idx) => ({
        id: idx + 1,
        text: s.trim(),
        translation: "Đoạn văn được tạo bởi AI (Chưa có bản dịch song ngữ)",
        startTime: idx * 5,
        endTime: (idx + 1) * 5,
      }));

    try {
      const res = await fetch("/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: "Bài học của bạn (Custom AI)",
          level: newLevel,
          accent: newAccent,
          duration: `${Math.max(1, Math.ceil(sentences.length * 0.4))} min`,
          imageUrl: newThumbnail.trim() || undefined,
          transcript: sentences,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        const createdLesson = json.data;
        setLessonsList((prev) => [createdLesson, ...prev]);
        setShowCreateForm(false);
        setNewTitle("");
        setNewText("");
        setNewThumbnail("");

        handleSelectLesson(createdLesson.id);
        awardXp(15, "dictation");
        addToast({
          type: "success",
          title: "🎉 Đã tạo bài nghe và lưu vào CSDL! (+15 XP)",
        });
      } else {
        addToast({
          type: "error",
          title: "Lỗi",
          message: json.error || "Không thể tạo bài nghe lúc này.",
        });
      }
    } catch (err) {
      console.error("Error creating custom lesson:", err);
      addToast({
        type: "error",
        title: "Lỗi mạng",
        message: "Không thể kết nối máy chủ để lưu bài nghe.",
      });
    } finally {
      setIsCreatingLesson(false);
    }
  };

  // Unboxed Inline Word Dictionary Lookup Hook
  const {
    selectedWord,
    isWordLookupLoading,
    lookupWord,
    clearWordLookup,
  } = useDeepWordLookup();

  useEffect(() => {
    clearWordLookup();
  }, [currentSentenceIndex, selectedLessonId, clearWordLookup]);

  const handleWordClick = useCallback((word: string) => {
    const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();
    if (!cleanWord) return;

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile) {
      speakLessonText(cleanWord, {
        lessonId: currentLesson?.id,
        accent: currentAccent || currentLesson?.accent,
        rate: 1.0,
      });
    }

    lookupWord(cleanWord, currentSentence?.text);
  }, [currentLesson?.id, currentLesson?.accent, currentAccent, currentSentence?.text, lookupWord]);

  const handleSpeakSentence = useCallback((text: string, index: number) => {
    speakLessonText(text, {
      rate: playbackSpeed,
      lessonId: currentLesson?.id,
      speakerIndex: index % 2,
      accent: currentAccent || currentLesson?.accent,
      volume: currentVolume,
      onEnd: () => {
        setPlayingSentenceText(null);
        setSentencePlaybackTime(0);
      },
    });
  }, [playbackSpeed, currentLesson?.id, currentLesson?.accent, currentAccent, currentVolume]);

  const handleTogglePlayCurrentSentence = useCallback(() => {
    if (!currentSentence) return;
    if (playingSentenceText === currentSentence.text) {
      stopTTS();
      setPlayingSentenceText(null);
    } else {
      setPlayingSentenceText(currentSentence.text);
      const ytId = extractYouTubeVideoId(
        currentLesson?.audioUrl || (currentLesson as any)?.videoMetadata?.externalId || currentLesson?.id || ""
      );
      if (!ytId) {
        handleSpeakSentence(currentSentence.text, currentSentenceIndex);
      }
    }
  }, [currentSentence, playingSentenceText, handleSpeakSentence, currentSentenceIndex, currentLesson]);

  const notifyRoadmapListeningCompleted = useCallback(
    (lessonId?: string | null) => {
      if (lessonId) {
        markLessonCompleted(lessonId);
      }
      syncRoadmapSessionProgress({
        themeId: roadmapCtx.themeId,
        unitNumber: roadmapCtx.unitNumber,
        lessonId: lessonId || rawIdParam || undefined,
        skillType: "LISTENING",
        completedPart: 1,
        totalParts: 1,
      });
    },
    [markLessonCompleted, roadmapCtx.themeId, roadmapCtx.unitNumber, rawIdParam]
  );

  const handleNextSentenceInStudio = useCallback(() => {
    stopTTS();
    setPlayingSentenceText(null);
    setSentencePlaybackTime(0);
    if (currentSentenceIndex < totalSentencesCount - 1) {
      setCurrentSentenceIndex((prev) => prev + 1);
    } else {
      setElapsedTime(elapsedTimeRef.current);
      setIsLessonFinished(true);
      notifyRoadmapListeningCompleted(currentLesson?.id);
      awardXp(50, "dictation");
      addToast({
        type: "success",
        title: "🎉 HOÀN THÀNH BÀI HỌC!",
        message: "Chúc mừng bạn đã hoàn thành xuất sắc toàn bộ bài nghe! +50 XP thưởng.",
      });

      if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
        if (progressDebounceTimerRef.current) {
          clearTimeout(progressDebounceTimerRef.current);
          progressDebounceTimerRef.current = null;
        }
        const allIndices = Array.from({ length: totalSentencesCount }, (_, i) => i);
        fetch("/api/listening/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            lessonId: currentLesson.id,
            status: "COMPLETED",
            completedSentences: allIndices,
            bookmarkedSentences: savedSentenceKeys,
            timeSpent: Math.max(5, elapsedTimeRef.current),
            xpEarned: 50,
          }),
        }).catch((e) => console.error("Error saving complete progress to DB:", e));
      }
    }
  }, [currentSentenceIndex, totalSentencesCount, currentLesson, notifyRoadmapListeningCompleted, awardXp, addToast, user, savedSentenceKeys]);

  const handleSentenceCompleted = useCallback((stats?: { matchedCount: number; totalCount: number }) => {
    if (stats && stats.totalCount > 0) {
      setSentenceStatsMap((prev) => ({
        ...prev,
        [currentSentenceIndex]: { matched: stats.matchedCount, total: stats.totalCount },
      }));
    }
    const nextCompleted = {
      ...completedSentences,
      [currentSentenceIndex]: true,
    };
    setCompletedSentences(nextCompleted);
    awardXp(20, "dictation");
    addToast({
      type: "success",
      title: "🎉 Hoàn thành câu!",
      message: "+20 XP! Bạn đã gõ chính xác 100% câu này.",
    });

    if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
      const completedArr = Object.keys(nextCompleted)
        .filter((k) => nextCompleted[Number(k)])
        .map(Number);
      const isCompleted = completedArr.length >= totalSentencesCount;

      if (isCompleted) {
        if (progressDebounceTimerRef.current) {
          clearTimeout(progressDebounceTimerRef.current);
          progressDebounceTimerRef.current = null;
        }
        notifyRoadmapListeningCompleted(currentLesson.id);
        fetch("/api/listening/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            lessonId: currentLesson.id,
            status: "COMPLETED",
            completedSentences: completedArr,
            bookmarkedSentences: savedSentenceKeys,
            timeSpent: Math.max(5, elapsedTimeRef.current),
            xpEarned: 50,
          }),
        }).catch((e) => console.error("Error saving completed progress to DB:", e));

        setTimeout(() => {
          stopTTS();
          setPlayingSentenceText(null);
          setElapsedTime(elapsedTimeRef.current);
          setIsLessonFinished(true);
        }, 1000);
      } else {
        // Debounced non-blocking background sync (1.2s): reduces database write load by ~80%
        if (progressDebounceTimerRef.current) {
          clearTimeout(progressDebounceTimerRef.current);
        }
        progressDebounceTimerRef.current = setTimeout(() => {
          fetch("/api/listening/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: user.id,
              lessonId: currentLesson.id,
              status: "IN_PROGRESS",
              completedSentences: completedArr,
              bookmarkedSentences: savedSentenceKeys,
              timeSpent: Math.max(5, elapsedTimeRef.current),
              xpEarned: 20,
            }),
          }).catch((e) => console.error("Error saving sentence progress to DB:", e));
        }, 1200);
      }
    } else if (currentLesson) {
      const completedArr = Object.keys(nextCompleted)
        .filter((k) => nextCompleted[Number(k)])
        .map(Number);
      if (completedArr.length >= totalSentencesCount) {
        notifyRoadmapListeningCompleted(currentLesson.id);
        setTimeout(() => {
          stopTTS();
          setPlayingSentenceText(null);
          setElapsedTime(elapsedTimeRef.current);
          setIsLessonFinished(true);
        }, 1000);
      }
    }

    if (autoNextSentence && currentSentenceIndex < totalSentencesCount - 1) {
      setTimeout(() => {
        stopTTS();
        setPlayingSentenceText(null);
        setCurrentSentenceIndex((prev) => prev + 1);
        setSentencePlaybackTime(0);
      }, 700);
    }
  }, [completedSentences, currentSentenceIndex, awardXp, addToast, currentLesson, totalSentencesCount, user, savedSentenceKeys, autoNextSentence, notifyRoadmapListeningCompleted]);

  const handleAccentChange = useCallback((acc: string) => {
    setCurrentAccent(acc);
    addToast({
      type: "info",
      title: `Đã đổi giọng sang ${acc === "en-US" ? "Mỹ (US)" : acc === "en-GB" ? "Anh (UK)" : "Úc (AU)"}`,
    });
  }, [addToast]);

  const handleShuffleRecommendations = useCallback(() => {
    setIsShufflingRecommendations(true);
    setTimeout(() => {
      setLessonsList((prev) => [...prev].sort(() => 0.5 - Math.random()));
      setIsShufflingRecommendations(false);
      addToast({
        type: "info",
        title: "Đã làm mới danh sách gợi ý bài học! ↺",
      });
    }, 200);
  }, [addToast]);

  const handleWordMatched = useCallback(() => {
    awardXp(5, "dictation");
  }, [awardXp]);

  const handleResetProgress = useCallback(() => {
    setCompletedSentences({});
    addToast({
      type: "info",
      title: "Đã đặt lại tiến độ bài học! ↺",
      message: "Tiến độ học câu của bài đã được làm mới về 0%.",
    });
  }, [addToast]);

  // Keyboard shortcuts listener (Space = Play/Pause Audio & Video anywhere outside other inputs/dialogs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isInsideDialog = Boolean(target?.closest?.('[role="dialog"]'));
      const isTyping =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);

      const sentenceDuration = Math.max(
        3,
        Math.ceil(
          ((currentLesson?.transcript?.[currentSentenceIndex]?.text || "").trim().split(/\s+/).length) /
            (2.2 * playbackSpeed)
        )
      );

      if (e.code === "Space" && !isTyping && !isInsideDialog && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleTogglePlayCurrentSentence();
      } else if ((e.key === "Control" || (e.ctrlKey && e.code === "KeyR")) && !isTyping && !isInsideDialog) {
        e.preventDefault();
        stopTTS();
        setSentencePlaybackTime(0);
        const sentence = currentLesson?.transcript?.[currentSentenceIndex];
        if (sentence?.text) {
          setPlayingSentenceText(null);
          setTimeout(() => {
            setPlayingSentenceText(sentence.text);
            const ytId = extractYouTubeVideoId(
              currentLesson?.audioUrl || (currentLesson as any)?.videoMetadata?.externalId || currentLesson?.id || ""
            );
            if (!ytId && !isCurrentLessonVideo) {
              handleSpeakSentence(sentence.text, currentSentenceIndex);
            }
          }, 30);
          addToast({ type: "info", title: "Nghe lại câu hiện tại (Ctrl)" });
        }
      } else if (e.code === "Enter" && !isTyping) {
        e.preventDefault();
        if (currentSentenceIndex < totalSentencesCount - 1) {
          stopTTS();
          setPlayingSentenceText(null);
          setSentencePlaybackTime(0);
          setCurrentSentenceIndex((prev) => prev + 1);
        }
      } else if (e.code === "ArrowLeft" && !isTyping) {
        e.preventDefault();
        if (isCurrentLessonVideo) {
          setSentencePlaybackTime((prev) => Math.max(0, prev - 5));
          addToast({ type: "info", title: "Tua lùi 5s" });
        } else {
          stopTTS();
          setPlayingSentenceText(null);
          setSentencePlaybackTime(0);
          const sentence = currentLesson?.transcript?.[currentSentenceIndex];
          if (sentence?.text) {
            setTimeout(() => {
              setPlayingSentenceText(sentence.text);
              handleSpeakSentence(sentence.text, currentSentenceIndex);
            }, 30);
            addToast({ type: "info", title: "Phát lại câu từ đầu" });
          }
        }
      } else if (e.code === "ArrowRight" && !isTyping) {
        e.preventDefault();
        setSentencePlaybackTime((prev) => Math.min(sentenceDuration, prev + 5));
        addToast({ type: "info", title: "Tua nhanh 5s" });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentLesson,
    currentSentenceIndex,
    playingSentenceText,
    playbackSpeed,
    totalSentencesCount,
    addToast,
    handleSpeakSentence,
    handleTogglePlayCurrentSentence,
    isCurrentLessonVideo,
  ]);

  // Loading Fallbacks (0px CLS Geometric Skeletons tailored specifically to Audio vs Video)
  if (!hasMounted) {
    if (rawIdParam || selectedLessonId) {
      const isVideoStudio =
        initialMode === "video" ||
        (!basePath.includes("/audio") &&
          (isCurrentLessonVideo ||
            rawIdParam?.startsWith("vid_") ||
            rawIdParam?.startsWith("yt_") ||
            rawIdParam?.startsWith("video_") ||
            selectedLessonId?.startsWith("vid_") ||
            selectedLessonId?.startsWith("yt_") ||
            selectedLessonId?.startsWith("video_") ||
            MOCK_VIDEO_LESSONS.some(
              (v) =>
                v.id === rawIdParam ||
                v.externalId === rawIdParam ||
                v.id === selectedLessonId ||
                v.externalId === selectedLessonId
            )));

      return isVideoStudio ? <VideoStudioSkeleton /> : <ListeningStudioSkeleton />;
    }
    return initialMode === "video" ? <VideoListingSkeleton /> : <ListeningListingSkeleton />;
  }

  if ((rawIdParam || selectedLessonId) && !isInPlaceSwitchingLesson) {
    if (!currentLesson && (isLoadingLessonDetail || isLoadingLessons)) {
      const isVideoStudio =
        initialMode === "video" ||
        (!basePath.includes("/audio") &&
          (isCurrentLessonVideo ||
            rawIdParam?.startsWith("vid_") ||
            rawIdParam?.startsWith("yt_") ||
            rawIdParam?.startsWith("video_") ||
            selectedLessonId?.startsWith("vid_") ||
            selectedLessonId?.startsWith("yt_") ||
            selectedLessonId?.startsWith("video_") ||
            MOCK_VIDEO_LESSONS.some(
              (v) =>
                v.id === rawIdParam ||
                v.externalId === rawIdParam ||
                v.id === selectedLessonId ||
                v.externalId === selectedLessonId
            )));

      return isVideoStudio ? <VideoStudioSkeleton /> : <ListeningStudioSkeleton />;
    }
    // Chỉ hiển thị màn hình thông báo khi đã tải xong cả detail lẫn catalog mà vẫn không xác định được bài học
    if (!currentLesson && !isLoadingLessonDetail && !isLoadingLessons) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 text-2xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            Không tìm thấy bài học yêu cầu
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
            Mã bài học không tồn tại trong hệ thống hoặc đang được cập nhật. Vui lòng chọn bài học khác từ danh mục.
          </p>
          <button
            type="button"
            onClick={handleBackToListing}
            className="px-5 py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Quay lại danh mục bài học
          </button>
        </div>
      );
    }
  } else if (isLoadingLessons && !selectedLessonId && initialMode !== "video") {
    return <ListeningListingSkeleton />;
  }

  return (
    <div
      className={`w-full min-w-0 max-w-none font-sans ${
        selectedLessonId
          ? "h-full max-h-[100dvh] overflow-hidden p-0 bg-[#fffefb] dark:bg-slate-950"
          : "min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col"
      }`}
    >
      <AnimatePresence mode="wait">
        {!selectedLessonId ? (
          <motion.div
            key={`listening-listing-${initialMode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full flex-1 flex flex-col"
          >
            <ListeningListingView
              lessonsList={lessonsList}
              selectedLessonId={selectedLessonId}
              onSelectLesson={handleSelectLesson}
              completedLessonIds={completedLessonIds}
              listingSearch={listingSearch}
              setListingSearch={setListingSearch}
              showCreateForm={showCreateForm}
              setShowCreateForm={setShowCreateForm}
              createModeTab={createModeTab}
              setCreateModeTab={setCreateModeTab}
              youtubeUrl={youtubeUrl}
              setYoutubeUrl={setYoutubeUrl}
              newTitle={newTitle}
              setNewTitle={setNewTitle}
              newThumbnail={newThumbnail}
              setNewThumbnail={setNewThumbnail}
              newText={newText}
              setNewText={setNewText}
              newAccent={newAccent}
              setNewAccent={setNewAccent}
              newLevel={newLevel}
              setNewLevel={setNewLevel}
              isExtractingYoutube={isExtractingYoutube}
              isCreatingLesson={isCreatingLesson}
              handleCreateArticle={handleCreateArticle}
              handleShuffleBasic={handleShuffleBasic}
              handleShuffleAdvanced={handleShuffleAdvanced}
              isShufflingBasic={isShufflingBasic}
              isShufflingAdvanced={isShufflingAdvanced}
              displayedBasicLessons={displayedBasicLessons}
              displayedAdvancedLessons={displayedAdvancedLessons}
              activeHubMode={initialMode}
              basePath={basePath}
            />
          </motion.div>
        ) : isLessonFinished ? (
          <motion.div
            key={`listening-completed-${selectedLessonId}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="w-full flex-1 flex flex-col"
          >
            <ListeningCompletionScreen
              currentLesson={currentLesson}
              lessonsList={lessonsList}
              totalSentencesCount={totalSentencesCount}
              elapsedTime={elapsedTime}
              accuracy={calculatedAccuracy}
              onRestart={() => {
                setIsLessonFinished(false);
                setCurrentSentenceIndex(0);
                setSentencePlaybackTime(0);
                setCompletedSentences({});
                setSentenceStatsMap({});
              }}
              onNextLesson={(nextLessonId) => {
                handleSelectLesson(nextLessonId);
                setIsLessonFinished(false);
                setCurrentSentenceIndex(0);
                setCompletedSentences({});
                setSentenceStatsMap({});
              }}
              onSelectLesson={(recId) => {
                handleSelectLesson(recId);
                setIsLessonFinished(false);
                setCurrentSentenceIndex(0);
                setCompletedSentences({});
                setSentenceStatsMap({});
              }}
              onBackToListing={handleBackToListing}
              roadmapReturnUrl={roadmapCtx.isFromRoadmap ? roadmapReturnUrl : undefined}
              roadmapUnitNumber={roadmapCtx.unitNumber}
              formatElapsedTime={formatElapsedTime}
              formatLevelBadge={formatLevelBadge}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`listening-studio-${selectedLessonId}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full flex flex-col min-h-0"
          >
            {currentSentence ? (
              <ListeningStudioWorkspace
                currentLesson={currentLesson}
                lessonsList={lessonsList}
                selectedLessonId={selectedLessonId}
                rawIdParam={rawIdParam}
                isInPlaceSwitchingLesson={isInPlaceSwitchingLesson}
                currentSentenceIndex={currentSentenceIndex}
                setCurrentSentenceIndex={setCurrentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                currentSentence={currentSentence}
                playingSentenceText={playingSentenceText}
                setPlayingSentenceText={setPlayingSentenceText}
                sentencePlaybackTime={sentencePlaybackTime}
                setSentencePlaybackTime={setSentencePlaybackTime}
                playbackSpeed={playbackSpeed}
                setPlaybackSpeed={setPlaybackSpeed}
                currentVolume={currentVolume}
                setCurrentVolume={setCurrentVolume}
                currentAccent={currentAccent}
                onAccentChange={handleAccentChange}
                isCurrentSentenceBookmarked={isCurrentSentenceBookmarked}
                onToggleBookmark={handleToggleBookmark}
                onReportSentence={handleReportSentence}
                fontSizeLevel={fontSizeLevel}
                onAdjustFontSize={handleAdjustFontSize}
                autoNextSentence={autoNextSentence}
                setAutoNextSentence={setAutoNextSentence}
                hideTranslation={hideTranslation}
                setHideTranslation={setHideTranslation}
                completedSentences={completedSentences}
                completedLessonIds={completedLessonIds}
                isLoadingLessonDetail={isLoadingLessonDetail}
                isShufflingRecommendations={isShufflingRecommendations}
                onShuffleRecommendations={handleShuffleRecommendations}
                elapsedTime={elapsedTime}
                onElapsedTimeTick={handleElapsedTimeTick}
                formatElapsedTime={formatElapsedTime}
                onBackToListing={handleBackToListing}
                onSelectLesson={handleSelectLesson}
                onSentenceCompleted={handleSentenceCompleted}
                onWordMatched={handleWordMatched}
                onWordClick={handleWordClick}
                onTogglePlayCurrentSentence={handleTogglePlayCurrentSentence}
                onSpeakSentence={handleSpeakSentence}
                onStopTTS={stopTTS}
                onNextSentenceInStudio={handleNextSentenceInStudio}
                onResetProgress={handleResetProgress}
                onToast={addToast}
                selectedWord={selectedWord}
                isWordLookupLoading={isWordLookupLoading}
                onCloseWordLookup={clearWordLookup}
                onSpeakWord={(word) =>
                  speakLessonText(word, {
                    lessonId: currentLesson?.id,
                    accent: currentAccent || currentLesson?.accent,
                    rate: 1.0,
                  })
                }
              />
            ) : (
              <ListeningStudioSkeleton />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* SENTENCE REPORT MODAL */}
      <SentenceReportModal
        isOpen={showReportModal}
        sentenceIndex={currentSentenceIndex}
        reportReason={reportReason}
        onReasonChange={setReportReason}
        reportDescription={reportDescription}
        onDescriptionChange={setReportDescription}
        onSubmit={handleSubmitReport}
        onClose={() => setShowReportModal(false)}
      />
    </div>
  );
}

export function DictationAudioSuspenseFallback() {
  const [isStudio] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const search = window.location.search;
      return search.includes("id=") || search.includes("lessonId=");
    }
    return false;
  });

  if (isStudio) {
    return <ListeningStudioSkeleton />;
  }

  return <ListeningListingSkeleton />;
}

export function DictationVideoSuspenseFallback() {
  const [isStudio] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const search = window.location.search;
      return search.includes("id=") || search.includes("lessonId=");
    }
    return false;
  });

  if (isStudio) {
    return <VideoStudioSkeleton />;
  }

  return <VideoListingSkeleton />;
}

export function DictationSuspenseFallback() {
  const [mode] = useState<{ isStudio: boolean; isVideo: boolean }>(() => {
    if (typeof window !== "undefined") {
      const search = window.location.search;
      const isStudio = search.includes("id=") || search.includes("lessonId=");
      const isVideo =
        window.location.pathname.includes("/video") ||
        (!window.location.pathname.includes("/audio") &&
          (search.includes("vid_") ||
            search.includes("yt_") ||
            search.includes("video_")));
      return { isStudio, isVideo };
    }
    return { isStudio: false, isVideo: false };
  });

  if (mode.isStudio) {
    return mode.isVideo ? <VideoStudioSkeleton /> : <ListeningStudioSkeleton />;
  }

  return mode.isVideo ? <VideoListingSkeleton /> : <ListeningListingSkeleton />;
}

export default function DictationPage({
  basePath = "/study/dictation",
}: DictationPageContentProps) {
  return (
    <Suspense fallback={<DictationSuspenseFallback />}>
      <DictationPageContent basePath={basePath} />
    </Suspense>
  );
}
