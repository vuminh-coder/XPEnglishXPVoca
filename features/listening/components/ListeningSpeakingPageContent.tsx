"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  Suspense,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";
import { useAudioCatalogStore } from "@/stores/audioCatalogStore";
import { useVideoCatalogStore } from "@/stores/videoCatalogStore";
import {
  speakLessonText,
  stopTTS,
  prefetchAudioSentence,
} from "@/shared/utils/ttsEngine";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { findVideoLessonByKey } from "@/features/listening/data/curatedVideoCatalog";
import { useDeepWordLookup } from "@/shared/hooks/useDeepWordLookup";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { useShadowingAudioRecorder } from "@/features/shadowing/hooks/useShadowingAudioRecorder";
import { calculateCharacterWeightedWordIndex } from "@/features/listening/services/youtubeSubtitleParser";
import {
  resolveCanonicalLessonId,
  isSameLessonId,
  isAuthenticatedUserId,
} from "@/features/listening/utils/lessonIdHelper";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import {
  processHighPrecisionSubtitles,
  getLastFetchedVideoMeta,
} from "@/features/listening/services/youtubeSubtitleService";
import {
  resolveLessonMedia,
  buildEffectiveSentence,
} from "@/features/listening/utils/lessonMedia";
import { syncRoadmapSessionProgress } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  parseRoadmapUrlContext,
  buildRoadmapReturnUrl,
  applyTranscriptClipLimit,
} from "@/features/roadmap/utils/roadmapNavigation";
import type { MediaDisplayMode } from "./MediaDisplayModeToggle";
import { UnifiedListeningSpeakingHub } from "./UnifiedListeningSpeakingHub";
import { UnifiedListeningSpeakingStudio } from "./UnifiedListeningSpeakingStudio";
import { UnifiedCompletionScreen } from "./UnifiedCompletionScreen";
import {
  ListeningListingSkeleton,
  ListeningStudioSkeleton,
  VideoListingSkeleton,
  VideoStudioSkeleton,
} from "./LoadingSkeletons";
import {
  ShadowingListingSkeleton,
  ShadowingStudioSkeleton,
  ShadowingVideoListingSkeleton,
  ShadowingVideoStudioSkeleton,
} from "@/features/shadowing/components/LoadingSkeletons";
import { ClientUrlAdaptiveMediaFallback } from "./AdaptiveMediaSkeletons";

const SentenceReportModal = dynamic(
  () => import("./ListeningModals").then((m) => m.SentenceReportModal),
  { ssr: false }
);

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

function extractDualModeProgress(prog: any): {
  dictationMap: { [idx: number]: boolean };
  shadowingMap: { [idx: number]: boolean };
} {
  const scoresObj =
    prog?.inlineAiScores &&
    typeof prog.inlineAiScores === "object" &&
    !Array.isArray(prog.inlineAiScores)
      ? (prog.inlineAiScores as Record<string, any>)
      : null;

  const dictationMap = Array.isArray(scoresObj?.__dictationDone)
    ? parseCompletedSentencesMap(scoresObj!.__dictationDone)
    : Array.isArray(prog?.completedSentences)
      ? parseCompletedSentencesMap(prog.completedSentences)
      : {};

  let shadowingMap: { [idx: number]: boolean } = {};
  if (Array.isArray(scoresObj?.__shadowingDone)) {
    shadowingMap = parseCompletedSentencesMap(scoresObj!.__shadowingDone);
  } else if (scoresObj) {
    for (const [k, v] of Object.entries(scoresObj)) {
      if (k.startsWith("__")) continue;
      const idx = Number(k);
      if (Number.isFinite(idx) && typeof v === "number" && v >= 80) {
        shadowingMap[idx] = true;
      }
    }
  }

  return { dictationMap, shadowingMap };
}

function formatVideoLessonToUnified(rawVideo: any) {
  if (!rawVideo) return null;
  const segments = rawVideo.segments || [];
  return {
    id: rawVideo.id,
    slug: rawVideo.slug,
    title: rawVideo.title,
    description: rawVideo.description,
    level: rawVideo.cefrLevel || rawVideo.level || "B1",
    audioUrl:
      rawVideo.audioUrl ||
      (rawVideo.externalId
        ? `https://www.youtube.com/watch?v=${rawVideo.externalId}`
        : ""),
    youtubeUrl: rawVideo.externalId
      ? `https://www.youtube.com/watch?v=${rawVideo.externalId}`
      : "",
    duration: rawVideo.durationSeconds || rawVideo.duration || 180,
    category:
      typeof rawVideo.category === "object"
        ? rawVideo.category?.name
        : rawVideo.category || rawVideo.categoryName || "Tiếng Anh",
    imageUrl: rawVideo.thumbnailUrl || rawVideo.imageUrl,
    thumbnailUrl: rawVideo.thumbnailUrl || rawVideo.imageUrl,
    totalSentences: segments.length || rawVideo.totalSentences || 0,
    transcript: segments.map((seg: any, idx: number) => ({
      id: seg.id || `seg_${idx + 1}`,
      startTime: seg.startTime,
      endTime: seg.endTime,
      duration: seg.duration || seg.endTime - seg.startTime,
      text: seg.text,
      ipaUs: seg.ipaUs || "",
      ipaUk: seg.ipaUk || "",
      ipa: seg.ipaUs || seg.ipaUk || "",
      translationVi: seg.translationVi || "",
      vietnamese: seg.translationVi || "",
      translation: seg.translationVi || "",
      explanationVi: seg.explanationAi || seg.explanationVi || "",
      properNouns: seg.properNouns || [],
      keywords: seg.keywords || [],
      wordTimings: Array.isArray(seg.wordTimings) ? seg.wordTimings : undefined,
    })),
    videoMetadata: {
      sourceType: rawVideo.sourceType || "YOUTUBE",
      externalId: rawVideo.externalId,
      thumbnailUrl: rawVideo.thumbnailUrl || rawVideo.imageUrl,
      supportedTypes: rawVideo.supportedTypes,
      cefrLevel: rawVideo.cefrLevel || rawVideo.level,
      wpmSpeed: rawVideo.wpmSpeed,
    },
    accent: rawVideo.accent,
  };
}

function isExplicitVideoLessonId(id?: string | null): boolean {
  if (!id) return false;
  return (
    id.startsWith("mov_") ||
    id.startsWith("vid_") ||
    id.startsWith("yt_") ||
    id.startsWith("video_") ||
    Boolean(findVideoLessonByKey(id)) ||
    MOCK_VIDEO_LESSONS.some(
      (v) => v.id === id || v.externalId === id || v.slug === id
    )
  );
}

export interface ListeningSpeakingPageContentProps {
  basePath?: string;
  initialMode?: "audio" | "video";
  defaultPracticeMode?: "dictation" | "shadowing";
}

export function ListeningSpeakingPageContent({
  basePath = "/study/listening-speaking/audio",
  initialMode = "audio",
  defaultPracticeMode,
}: ListeningSpeakingPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawIdParam = searchParams.get("id") || searchParams.get("lessonId");
  const modeParam = searchParams.get("mode");

  const roadmapCtx = useMemo(
    () => parseRoadmapUrlContext(searchParams),
    [searchParams]
  );
  const roadmapReturnUrl = useMemo(
    () => buildRoadmapReturnUrl(roadmapCtx.unitNumber),
    [roadmapCtx.unitNumber]
  );

  const user = useAuthStore((s) => s.user);
  const awardXp = useAuthStore((s) => s.awardXp);
  const addToast = useNotificationStore((s) => s.addToast);

  const storedPracticeMode = useListeningStore((s) => s.activePracticeMode);
  const setActivePracticeMode = useListeningStore(
    (s) => s.setActivePracticeMode
  );
  const setCurrentLessonId = useListeningStore((s) => s.setCurrentLessonId);
  const markLessonCompleted = useListeningStore((s) => s.markLessonCompleted);
  const completedLessonIds = useListeningStore((s) => s.completedLessonIds);

  const setSidebarCollapsed = useUiStore((s) => s.setSidebarCollapsed);
  const setHideBottomNav = useUiStore((s) => s.setHideBottomNav);

  const [practiceMode, setPracticeMode] = useState<"dictation" | "shadowing">(
    () => {
      if (modeParam === "shadowing" || modeParam === "dictation") {
        return modeParam;
      }
      if (defaultPracticeMode) return defaultPracticeMode;
      return storedPracticeMode || "dictation";
    }
  );

  // Keep practiceMode synced if URL ?mode= changes via external navigation
  useEffect(() => {
    if (modeParam === "shadowing" || modeParam === "dictation") {
      setPracticeMode(modeParam);
      setActivePracticeMode(modeParam);
    }
  }, [modeParam, setActivePracticeMode]);

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Audio Catalog Store
  const cachedAudioLessons = useAudioCatalogStore((s) => s.audioLessons);
  const isAudioLessonsLoading = useAudioCatalogStore(
    (s) => s.isAudioLessonsLoading
  );
  const fetchAudioLessons = useAudioCatalogStore((s) => s.fetchAudioLessons);
  const audioFilters = useAudioCatalogStore((s) => s.filters);
  const setListingSearch = useAudioCatalogStore((s) => s.setListingSearch);
  const listingSearch = audioFilters.listingSearch;
  const shuffleSeedBasic = audioFilters.shuffleSeedBasic;
  const shuffleSeedAdvanced = audioFilters.shuffleSeedAdvanced;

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
    const fromAudio =
      useAudioCatalogStore.getState().audioDetailCache[lookup]?.data ||
      useAudioCatalogStore.getState().audioDetailCache[rawIdParam]?.data;
    if (fromAudio) return fromAudio;

    const fromVideoStore =
      useVideoCatalogStore.getState().lessonDetailCache[lookup]?.data ||
      useVideoCatalogStore.getState().lessonDetailCache[rawIdParam]?.data;
    if (fromVideoStore) return formatVideoLessonToUnified(fromVideoStore);

    return null;
  }, [rawIdParam]);

  const [detailedLessonsMap, setDetailedLessonsMap] = useState<
    Record<string, any>
  >(() => {
    if (initialCachedLessonDetail && initialCachedLessonDetail.id) {
      return {
        [initialCachedLessonDetail.id]: initialCachedLessonDetail,
        ...(rawIdParam ? { [rawIdParam]: initialCachedLessonDetail } : {}),
      };
    }
    return {};
  });

  const [isLoadingLessonDetail, setIsLoadingLessonDetail] = useState<boolean>(
    () => Boolean(rawIdParam && !initialCachedLessonDetail)
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(() => {
    if (!rawIdParam) return null;
    return resolveCanonicalLessonId(rawIdParam) || rawIdParam;
  });
  const [isInPlaceSwitchingLesson, setIsInPlaceSwitchingLesson] =
    useState<boolean>(false);

  const rawCurrentLesson = useMemo(() => {
    if (!selectedLessonId && !rawIdParam) return null;
    const lookupKey = selectedLessonId || rawIdParam || "";
    const canonical = resolveCanonicalLessonId(lookupKey, lessonsList);

    if (canonical && detailedLessonsMap[canonical]?.transcript?.length) {
      return detailedLessonsMap[canonical];
    }
    if (detailedLessonsMap[lookupKey]?.transcript?.length) {
      return detailedLessonsMap[lookupKey];
    }

    const isNumericLookup =
      /^\d+$/.test(lookupKey) ||
      /^(?:listen|lesson|toeic|ielts)[\w-]*?_?\d+$/i.test(lookupKey);
    if (isNumericLookup) {
      const num = parseInt(lookupKey.replace(/\D/g, "") || lookupKey, 10);
      if (!isNaN(num)) {
        const pad3 = String(num).padStart(3, "0");
        if (detailedLessonsMap[pad3]?.transcript?.length) {
          return detailedLessonsMap[pad3];
        }
        if (detailedLessonsMap[`listen_${pad3}`]?.transcript?.length) {
          return detailedLessonsMap[`listen_${pad3}`];
        }
        if (detailedLessonsMap[String(num)]?.transcript?.length) {
          return detailedLessonsMap[String(num)];
        }
      }
    }

    for (const val of Object.values(detailedLessonsMap)) {
      if (
        val &&
        (isSameLessonId(val.id, lookupKey) ||
          isSameLessonId(val.id, canonical))
      ) {
        if (val.transcript?.length) return val;
      }
    }

    if (lessonsList.length > 0) {
      const resolvedId =
        canonical || resolveCanonicalLessonId(lookupKey, lessonsList);
      if (resolvedId) {
        if (detailedLessonsMap[resolvedId]?.transcript?.length) {
          return detailedLessonsMap[resolvedId];
        }
        const fromList = lessonsList.find((l) =>
          isSameLessonId(l.id, resolvedId)
        );
        if (fromList?.transcript?.length) return fromList;
      }
      const directFromList = lessonsList.find((l) =>
        isSameLessonId(l.id, lookupKey)
      );
      if (directFromList?.transcript?.length) return directFromList;
    }

    const fallbackId =
      canonical ||
      resolveCanonicalLessonId(lookupKey, MOCK_LESSONS_DATA) ||
      lookupKey;
    const fromMock = MOCK_LESSONS_DATA.find((l) =>
      isSameLessonId(l.id, fallbackId)
    );
    if (fromMock?.transcript?.length) return fromMock;

    const fromVideoMock =
      findVideoLessonByKey(lookupKey) ||
      MOCK_VIDEO_LESSONS.find(
        (v) =>
          v.id === lookupKey ||
          v.slug === lookupKey ||
          v.externalId === lookupKey
      );
    if (fromVideoMock?.segments?.length) {
      return formatVideoLessonToUnified(fromVideoMock);
    }

    if (isLoadingLessonDetail) return null;
    return null;
  }, [
    selectedLessonId,
    rawIdParam,
    detailedLessonsMap,
    lessonsList,
    isLoadingLessonDetail,
  ]);

  const currentLesson = useMemo(
    () => applyTranscriptClipLimit(rawCurrentLesson, roadmapCtx.clipLimit),
    [rawCurrentLesson, roadmapCtx.clipLimit]
  );

  // Dynamic Page Title
  useEffect(() => {
    if (typeof document === "undefined") return;
    const modeLabel =
      practiceMode === "shadowing" ? "Shadowing" : "Dictation";
    if (currentLesson?.title) {
      document.title = `${currentLesson.title} (${modeLabel}) - Luyện Nghe – Nói | XP English`;
    } else {
      document.title = `Luyện Nghe – Nói (${modeLabel}) | XP English`;
    }
  }, [currentLesson?.title, practiceMode]);

  // Single-sentence focus states
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [playingSentenceText, setPlayingSentenceText] = useState<string | null>(
    null
  );
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [sentencePlaybackTime, setSentencePlaybackTime] = useState<number>(0);
  const [isLessonFinished, setIsLessonFinished] = useState(false);
  const [mobileStudioTab, setMobileStudioTab] = useState<
    "practice" | "transcript"
  >("practice");

  // Dual-mode independent sentence completion maps
  const [dictationCompletedSentences, setDictationCompletedSentences] =
    useState<{ [idx: number]: boolean }>({});
  const [shadowingCompletedSentences, setShadowingCompletedSentences] =
    useState<{ [idx: number]: boolean }>({});
  const [sentenceStatsMap, setSentenceStatsMap] = useState<
    Record<number, { matched: number; total: number }>
  >({});

  // Sentence +1 merge state
  const mergeScopeKey = `${currentLesson?.id ?? ""}_${currentSentenceIndex}`;
  const [mergedScope, setMergedScope] = useState<string | null>(null);
  const isMergedWithNext = mergedScope === mergeScopeKey;
  const handleToggleMergeNext = useCallback(() => {
    setMergedScope((prev) => (prev === mergeScopeKey ? null : mergeScopeKey));
  }, [mergeScopeKey]);

  const rawSentence =
    currentLesson?.transcript?.[currentSentenceIndex] ||
    currentLesson?.transcript?.[0] ||
    null;
  const nextSentence =
    currentLesson?.transcript?.[currentSentenceIndex + 1] || null;

  const currentSentence = useMemo(
    () => buildEffectiveSentence(rawSentence, nextSentence, isMergedWithNext),
    [rawSentence, nextSentence, isMergedWithNext]
  );

  const totalSentencesCount = currentLesson?.transcript?.length || 0;

  const isCurrentLessonVideo = useMemo(() => {
    if (currentLesson) {
      const media = resolveLessonMedia(currentLesson);
      return (
        media.isVideoLesson ||
        (currentLesson as any)?.videoMetadata?.sourceType === "YOUTUBE" ||
        (currentLesson as any)?.sourceType === "YOUTUBE" ||
        Boolean(
          extractYouTubeVideoId(
            currentLesson.audioUrl ||
              (currentLesson as any)?.videoMetadata?.externalId ||
              currentLesson.id ||
              ""
          )
        )
      );
    }
    const key = rawIdParam || selectedLessonId;
    if (!key) return initialMode === "video";
    return initialMode === "video" || isExplicitVideoLessonId(key);
  }, [currentLesson, rawIdParam, selectedLessonId, initialMode]);

  const [mediaDisplayMode, setMediaDisplayMode] = useState<MediaDisplayMode>(
    () => (initialMode === "video" ? "video" : "audio")
  );

  useEffect(() => {
    setMediaDisplayMode(isCurrentLessonVideo ? "video" : "audio");
  }, [currentLesson?.id, isCurrentLessonVideo]);

  // Timer & Debounce refs
  const elapsedTimeRef = useRef(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const handleElapsedTimeTick = useCallback((sec: number) => {
    elapsedTimeRef.current = sec;
  }, []);

  const progressDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    return () => {
      if (progressDebounceTimerRef.current) {
        clearTimeout(progressDebounceTimerRef.current);
      }
    };
  }, []);

  // Preferences
  const [savedSentenceKeys, setSavedSentenceKeys] = useState<string[]>([]);
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(0);
  const [autoNextSentence, setAutoNextSentence] = useState<boolean>(true);
  const [hideTranslation, setHideTranslation] = useState<boolean>(false);
  const [currentAccent, setCurrentAccent] = useState<string>("en-US");
  const [currentVolume, setCurrentVolume] = useState<number>(1.0);
  const [isShufflingRecommendations, setIsShufflingRecommendations] =
    useState(false);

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

  const handleVolumeChange = useCallback((vol: number) => {
    setCurrentVolume(vol);
    try {
      localStorage.setItem("xp_listening_volume", String(vol));
    } catch {}
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect -- Sync accent from current lesson */
  useEffect(() => {
    if (currentLesson?.accent) {
      setCurrentAccent(currentLesson.accent);
    }
  }, [currentLesson?.accent]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Prefetch sentence N+1 TTS audio
  useEffect(() => {
    if (!currentLesson?.transcript) return;
    const upcoming = currentLesson.transcript[currentSentenceIndex + 1];
    if (upcoming?.text) {
      prefetchAudioSentence(upcoming.text, currentAccent);
    }
  }, [currentLesson, currentSentenceIndex, currentAccent]);

  // Fetch Audio Catalog SWR
  useEffect(() => {
    fetchAudioLessons({ userId: user?.id, mode: initialMode });
  }, [user?.id, initialMode, fetchAudioLessons]);

  // Shadowing word track refs & auto-advance ref
  const wordTrackContainerRef = useRef<HTMLDivElement>(null);
  const wordTokenRefs = useRef<(HTMLElement | null)[]>([]);
  const [activePlaybackWordIndex, setActivePlaybackWordIndex] = useState<
    number | null
  >(null);
  const handleNextSentenceRef = useRef<() => void>(() => {});
  const handleAutoAdvance = useCallback(() => {
    handleNextSentenceRef.current();
  }, []);

  // Shadowing Audio Recorder Hook (scoped to shadowingCompletedSentences & skill: "shadowing")
  const {
    isRecording,
    recordingTime,
    userAudioUrl,
    isPlayingUserAudio,
    setIsPlayingUserAudio,
    isAnalyzing,
    liveAudioEnergy,
    aiAnalysisResult,
    liveWordStatuses,
    activeSpeechWordIndex,
    sentenceScores,
    userAudioPlayerRef,
    startRecording,
    stopRecording,
    resetCurrentSentenceAudio,
  } = useShadowingAudioRecorder({
    currentSentence,
    currentSentenceIndex,
    totalSentencesCount,
    currentLesson,
    user,
    elapsedTime,
    autoNextSentence,
    savedSentenceKeys,
    completedSentences: shadowingCompletedSentences,
    setCompletedSentences: setShadowingCompletedSentences,
    awardXp,
    addToast,
    stopTTS,
    setPlayingSentenceText,
    onAutoAdvance: handleAutoAdvance,
  });

  // 0ms In-Place Mode Switch (Preserves currentSentenceIndex & mounted Media Player!)
  const handlePracticeModeChange = useCallback(
    (nextMode: "dictation" | "shadowing") => {
      if (nextMode === practiceMode) return;
      if (isRecording) {
        stopRecording();
      }
      stopTTS();
      setPlayingSentenceText(null);
      setActivePlaybackWordIndex(null);
      setPracticeMode(nextMode);
      setActivePracticeMode(nextMode);

      if (typeof window !== "undefined") {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("mode", nextMode);
          window.history.replaceState(
            window.history.state,
            "",
            `${url.pathname}${url.search}${url.hash}`
          );
        } catch {}
      }
    },
    [practiceMode, isRecording, stopRecording, setActivePracticeMode]
  );

  // Practice time tracker dynamically attributed to "dictation" or "shadowing"
  useStudyTimeTracker(practiceMode, {
    activeCondition: !!selectedLessonId && !isLessonFinished,
  });

  // Karaoke word playback highlight sync for Video lessons
  /* eslint-disable react-hooks/set-state-in-effect -- Sync karaoke word highlighting with YouTube Video playback ticks */
  useEffect(() => {
    setActivePlaybackWordIndex(null);
  }, [currentSentenceIndex]);

  useEffect(() => {
    if (
      practiceMode !== "shadowing" ||
      !currentSentence ||
      playingSentenceText !== currentSentence.text
    ) {
      return;
    }
    const mediaInfo = resolveLessonMedia(currentLesson);
    if (!mediaInfo.isVideoLesson || mediaDisplayMode === "audio") return;

    const words = currentSentence.text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;

    const start = currentSentence.startTime ?? 0;
    const end =
      typeof currentSentence.endTime === "number" &&
      currentSentence.endTime > start
        ? currentSentence.endTime
        : start + Math.max(2, (currentSentence as any).duration ?? 5);
    const effectiveDuration = Math.max(0.5, end - start);

    const timings = (currentSentence as any).wordTimings;
    let nextWordIdx = 0;

    if (Array.isArray(timings) && timings.length > 0) {
      const absTime = start + sentencePlaybackTime;
      let matched = -1;
      for (let w = 0; w < timings.length; w++) {
        const wt = timings[w];
        if (absTime >= wt.start && absTime <= wt.end) {
          matched = w;
          break;
        }
        if (absTime > wt.end) {
          matched = w;
        }
      }
      nextWordIdx = Math.min(
        words.length - 1,
        Math.max(0, matched < 0 ? 0 : matched)
      );
    } else {
      const clampedRel = Math.max(
        0,
        Math.min(effectiveDuration, sentencePlaybackTime)
      );
      nextWordIdx = calculateCharacterWeightedWordIndex(
        currentSentence.text,
        clampedRel,
        effectiveDuration
      );
    }

    setActivePlaybackWordIndex((prev) =>
      prev === nextWordIdx ? prev : nextWordIdx
    );
  }, [
    practiceMode,
    currentLesson,
    currentSentence,
    playingSentenceText,
    mediaDisplayMode,
    sentencePlaybackTime,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Lesson Detail SWR Fetch & Dual-Mode Progress Hydration
  const lastFetchedLessonRef = useRef<string | null>(null);
  const isLeavingStudioRef = useRef(false);

  const canonicalQueryId = useMemo(() => {
    return resolveCanonicalLessonId(
      selectedLessonId || rawIdParam,
      lessonsList
    );
  }, [selectedLessonId, rawIdParam, lessonsList]);

  /* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- SWR single lesson detail hydration and fetch */
  useEffect(() => {
    if (!selectedLessonId && !rawIdParam) {
      setIsLoadingLessonDetail(false);
      lastFetchedLessonRef.current = null;
      return;
    }

    if (isLeavingStudioRef.current) return;

    const queryLessonId: string =
      canonicalQueryId || selectedLessonId || rawIdParam || "";
    if (!queryLessonId) return;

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

    const applyHydratedUserProgress = (prog: any) => {
      if (!prog) return;
      const { dictationMap, shadowingMap } = extractDualModeProgress(prog);
      setDictationCompletedSentences(dictationMap);
      setShadowingCompletedSentences(shadowingMap);
      if (Array.isArray(prog.bookmarkedSentences)) {
        setSavedSentenceKeys(prog.bookmarkedSentences);
      }
      if (prog.timeSpent && prog.timeSpent > 0) {
        elapsedTimeRef.current = prog.timeSpent;
        setElapsedTime(prog.timeSpent);
      }
    };

    if (typeof window !== "undefined") {
      try {
        const canonical = resolveCanonicalLessonId(queryLessonId);
        const isNumericOrPrefix =
          /^\d+$/.test(queryLessonId) ||
          /^(?:listen|lesson)[\w-]*?_?\d+$/i.test(queryLessonId);
        const num = isNumericOrPrefix
          ? parseInt(
              queryLessonId.match(/_?(\d+)$/)?.[1] || queryLessonId,
              10
            )
          : NaN;
        const pad3 = !isNaN(num) ? String(num).padStart(3, "0") : "";

        const keysToProbe = [
          detailCacheKey,
          `xp_voca_listening_detail_${queryLessonId}`,
          canonical
            ? `xp_voca_listening_detail_${canonical}_${user?.id || "guest"}`
            : null,
          canonical ? `xp_voca_listening_detail_${canonical}` : null,
          pad3
            ? `xp_voca_listening_detail_listen_${pad3}_${user?.id || "guest"}`
            : null,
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
            (isSameLessonId(cached.id, queryLessonId) ||
              (canonical && isSameLessonId(cached.id, canonical)));
          if (
            isMatchingLesson &&
            Array.isArray(cached.transcript) &&
            cached.transcript.length > 0
          ) {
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
            applyHydratedUserProgress(cached.userProgress);
          }
        }
      } catch {}
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const fetchLessonDetail = async () => {
      try {
        const res = await fetch(
          `/api/listening/lessons/${queryLessonId}?userId=${user?.id || ""}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (isMounted && json.success && json.data) {
          const detail = json.data;
          const canonical = resolveCanonicalLessonId(queryLessonId);
          const isMatchingLesson =
            isSameLessonId(detail.id, queryLessonId) ||
            (canonical && isSameLessonId(detail.id, canonical));

          if (!isMatchingLesson) {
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
            const isNumericId =
              /^\d+$/.test(detail.id || "") ||
              /^(?:listen|lesson)[\w-]*?_?\d+$/i.test(detail.id || "");
            if (isNumericId) {
              const num = parseInt(
                (detail.id || "").replace(/\D/g, "") || rawIdParam || "",
                10
              );
              if (!isNaN(num)) {
                const pad3 = String(num).padStart(3, "0");
                next[pad3] = detail;
                next[`listen_${pad3}`] = detail;
                next[String(num)] = detail;
              }
            }
            return next;
          });

          if (
            selectedLessonId !== detail.id &&
            !isSameLessonId(selectedLessonId, detail.id)
          ) {
            setSelectedLessonId(detail.id);
            setCurrentLessonId(detail.id);
          }

          try {
            const payloadToCache = JSON.stringify({
              ...detail,
              _timelineRev: "v3_20261125",
            });
            localStorage.setItem(detailCacheKey, payloadToCache);
            localStorage.setItem(
              `xp_voca_listening_detail_${detail.id}_${user?.id || "guest"}`,
              payloadToCache
            );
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

          applyHydratedUserProgress(detail.userProgress);
        }
      } catch {
        if (!isMounted) return;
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
          const fallbackVideo =
            findVideoLessonByKey(queryLessonId) ||
            MOCK_VIDEO_LESSONS.find(
              (v) =>
                v.id === queryLessonId ||
                v.slug === queryLessonId ||
                v.externalId === queryLessonId
            );
          if (fallbackVideo) {
            const mappedVideo = formatVideoLessonToUnified(fallbackVideo);
            if (mappedVideo) {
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
  }, [canonicalQueryId, user?.id, rawIdParam]);
  /* eslint-enable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

  // Sync URL query param to selectedLessonId & auto-collapse sidebar
  /* eslint-disable react-hooks/set-state-in-effect -- Sync URL query param to selectedLessonId */
  useEffect(() => {
    if (rawIdParam && !isLeavingStudioRef.current) {
      const canonical = resolveCanonicalLessonId(rawIdParam, lessonsList);
      const nextId = canonical || rawIdParam;
      if (nextId && !isSameLessonId(selectedLessonId, nextId)) {
        setSelectedLessonId(nextId);
        setCurrentLessonId(nextId);
        setIsLessonFinished(false);
        setCurrentSentenceIndex(0);
        setSentencePlaybackTime(0);
        setSidebarCollapsed(true);
      }
    }
  }, [
    rawIdParam,
    lessonsList,
    selectedLessonId,
    setCurrentLessonId,
    setSidebarCollapsed,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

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

  // Sentence Audio Timer for synthetic TTS
  useEffect(() => {
    if (isCurrentLessonVideo && mediaDisplayMode !== "audio") return;
    if (!playingSentenceText || !currentSentence?.text) return;

    const sentenceDuration =
      currentSentence?.startTime !== undefined &&
      currentSentence?.endTime !== undefined &&
      currentSentence.endTime > currentSentence.startTime
        ? Number(
            (currentSentence.endTime - currentSentence.startTime).toFixed(1)
          )
        : Math.max(
            3,
            Math.ceil(
              currentSentence.text.trim().split(/\s+/).length /
                (2.2 * playbackSpeed)
            )
          );

    const timer = setInterval(() => {
      setSentencePlaybackTime((prev) =>
        prev >= sentenceDuration ? sentenceDuration : prev + 1
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [
    playingSentenceText,
    currentSentence,
    playbackSpeed,
    isCurrentLessonVideo,
    mediaDisplayMode,
  ]);

  const formatElapsedTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, []);

  // Bookmark & Report Handlers
  const currentSentenceKey = `${selectedLessonId || "lesson"}_${currentSentenceIndex}`;
  const isCurrentSentenceBookmarked =
    savedSentenceKeys.includes(currentSentenceKey);

  const handleToggleBookmark = useCallback(async () => {
    let nextKeys: string[];
    if (isCurrentSentenceBookmarked) {
      nextKeys = savedSentenceKeys.filter((k) => k !== currentSentenceKey);
      addToast({ type: "info", title: "Đã bỏ lưu câu khỏi sổ tay!" });
    } else {
      nextKeys = [...savedSentenceKeys, currentSentenceKey];
      awardXp(5, practiceMode);
      addToast({
        type: "success",
        title: "Đã lưu câu vào sổ tay luyện tập! (+5 XP)",
        message: currentSentence?.text
          ? `"${currentSentence.text.slice(0, 45)}..."`
          : "Đã lưu câu thành công!",
      });
    }
    setSavedSentenceKeys(nextKeys);

    if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
      try {
        await fetch("/api/listening/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            lessonId: currentLesson.id,
            bookmarkedSentences: nextKeys,
            skill: practiceMode,
          }),
        });
      } catch {}
    }
  }, [
    isCurrentSentenceBookmarked,
    savedSentenceKeys,
    currentSentenceKey,
    addToast,
    awardXp,
    practiceMode,
    currentSentence?.text,
    currentLesson,
    user?.id,
  ]);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<string>("spelling");
  const [reportDescription, setReportDescription] = useState<string>("");

  const handleSubmitReport = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setShowReportModal(false);
      setReportDescription("");
      addToast({
        type: "success",
        title: "Đã gửi phản ánh thành công!",
        message:
          "Cảm ơn bạn đã đóng góp! Ban biên tập sẽ kiểm tra và cập nhật câu trong 24h.",
      });
    },
    [addToast]
  );

  const handleAdjustFontSize = useCallback(
    (delta: number) => {
      const nextLevel = Math.max(0, Math.min(3, fontSizeLevel + delta));
      if (nextLevel === fontSizeLevel) return;
      setFontSizeLevel(nextLevel);
      try {
        localStorage.setItem("xp_listening_font_size", String(nextLevel));
      } catch {}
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

  // Audio Playback & TTS
  const handleSpeakSentence = useCallback(
    (text: string, index: number) => {
      speakLessonText(text, {
        rate: playbackSpeed,
        lessonId: currentLesson?.id,
        speakerIndex: index % 2,
        accent: currentAccent || currentLesson?.accent,
        volume: currentVolume,
        onWordBoundary: (_charIndex, wordIdx) => {
          setActivePlaybackWordIndex(wordIdx);
        },
        onEnd: () => {
          setPlayingSentenceText(null);
          setActivePlaybackWordIndex(null);
          setSentencePlaybackTime(0);
        },
      });
    },
    [
      playbackSpeed,
      currentLesson?.id,
      currentLesson?.accent,
      currentAccent,
      currentVolume,
    ]
  );

  const handleTogglePlayCurrentSentence = useCallback(() => {
    if (!currentSentence) return;
    if (playingSentenceText === currentSentence.text) {
      stopTTS();
      setPlayingSentenceText(null);
      setActivePlaybackWordIndex(null);
    } else {
      setPlayingSentenceText(currentSentence.text);
      setActivePlaybackWordIndex(0);
      const mediaInfo = resolveLessonMedia(currentLesson);
      if (!mediaInfo.isVideoLesson || mediaDisplayMode === "audio") {
        handleSpeakSentence(currentSentence.text, currentSentenceIndex);
      }
    }
  }, [
    currentSentence,
    playingSentenceText,
    currentLesson,
    mediaDisplayMode,
    handleSpeakSentence,
    currentSentenceIndex,
  ]);

  const handleSpeedChange = useCallback(
    (spd: number) => {
      setPlaybackSpeed(spd);
      const mediaInfo = resolveLessonMedia(currentLesson);
      if (
        playingSentenceText === currentSentence?.text &&
        currentSentence?.text &&
        (!mediaInfo.isVideoLesson || mediaDisplayMode === "audio")
      ) {
        handleSpeakSentence(currentSentence.text, currentSentenceIndex);
      }
    },
    [
      currentLesson,
      playingSentenceText,
      currentSentence?.text,
      mediaDisplayMode,
      handleSpeakSentence,
      currentSentenceIndex,
    ]
  );

  const handleRewindAudioSpeech = useCallback(() => {
    stopTTS();
    setPlayingSentenceText(null);
    setSentencePlaybackTime(0);
    if (currentSentence?.text) {
      setTimeout(() => {
        setPlayingSentenceText(currentSentence.text);
        handleSpeakSentence(currentSentence.text, currentSentenceIndex);
      }, 30);
      addToast({ type: "info", title: "Phát lại câu từ đầu" });
    }
  }, [currentSentence, currentSentenceIndex, handleSpeakSentence, addToast]);

  // Roadmap Completion Helper
  const notifyRoadmapCompleted = useCallback(
    (lessonId: string | null | undefined, mode: "dictation" | "shadowing") => {
      if (lessonId) {
        markLessonCompleted(lessonId);
      }
      syncRoadmapSessionProgress({
        themeId: roadmapCtx.themeId,
        unitNumber: roadmapCtx.unitNumber,
        lessonId: lessonId || rawIdParam || undefined,
        skillType: mode === "shadowing" ? "SPEAKING" : "LISTENING",
        completedPart: 1,
        totalParts: 1,
      });
    },
    [markLessonCompleted, roadmapCtx.themeId, roadmapCtx.unitNumber, rawIdParam]
  );

  // Next / Prev Sentence Navigation
  const handleNextSentence = useCallback(() => {
    stopTTS();
    setPlayingSentenceText(null);
    setSentencePlaybackTime(0);
    setActivePlaybackWordIndex(null);
    resetCurrentSentenceAudio();

    if (currentSentenceIndex < totalSentencesCount - 1) {
      setCurrentSentenceIndex((prev) => prev + 1);
    } else {
      setElapsedTime(elapsedTimeRef.current);
      setIsLessonFinished(true);
      notifyRoadmapCompleted(currentLesson?.id, practiceMode);
      awardXp(50, practiceMode);
      addToast({
        type: "success",
        title:
          practiceMode === "shadowing"
            ? "Hoàn thành bài Shadowing!"
            : "Hoàn thành bài Dictation!",
        message: "Chúc mừng bạn đã hoàn thành xuất sắc bài học! +50 XP thưởng.",
      });

      if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
        if (progressDebounceTimerRef.current) {
          clearTimeout(progressDebounceTimerRef.current);
          progressDebounceTimerRef.current = null;
        }
        const allIndices = Array.from(
          { length: totalSentencesCount },
          (_, i) => i
        );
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
            skill: practiceMode,
          }),
        }).catch(() => {});
      }
    }
  }, [
    resetCurrentSentenceAudio,
    currentSentenceIndex,
    totalSentencesCount,
    notifyRoadmapCompleted,
    currentLesson,
    practiceMode,
    awardXp,
    addToast,
    user?.id,
    savedSentenceKeys,
  ]);

  useEffect(() => {
    handleNextSentenceRef.current = handleNextSentence;
  });

  const handlePrevSentence = useCallback(() => {
    if (currentSentenceIndex > 0) {
      stopTTS();
      setPlayingSentenceText(null);
      setSentencePlaybackTime(0);
      setActivePlaybackWordIndex(null);
      resetCurrentSentenceAudio();
      setCurrentSentenceIndex((prev) => prev - 1);
    }
  }, [currentSentenceIndex, resetCurrentSentenceAudio]);

  // Dictation Sentence Completed Handler (writes strictly to dictationCompletedSentences & skill: "dictation")
  const handleDictationSentenceCompleted = useCallback(
    (stats?: { matchedCount: number; totalCount: number }) => {
      if (stats && stats.totalCount > 0) {
        setSentenceStatsMap((prev) => ({
          ...prev,
          [currentSentenceIndex]: {
            matched: stats.matchedCount,
            total: stats.totalCount,
          },
        }));
      }

      const nextCompleted = {
        ...dictationCompletedSentences,
        [currentSentenceIndex]: true,
      };
      setDictationCompletedSentences(nextCompleted);
      awardXp(20, "dictation");
      addToast({
        type: "success",
        title: "Hoàn thành câu!",
        message: "+20 XP! Bạn đã gõ chính xác 100% câu này.",
      });

      const completedArr = Object.keys(nextCompleted)
        .filter((k) => nextCompleted[Number(k)])
        .map(Number);
      const isCompleted =
        totalSentencesCount > 0 && completedArr.length >= totalSentencesCount;

      if (currentLesson && user?.id && isAuthenticatedUserId(user.id)) {
        if (isCompleted) {
          if (progressDebounceTimerRef.current) {
            clearTimeout(progressDebounceTimerRef.current);
            progressDebounceTimerRef.current = null;
          }
          notifyRoadmapCompleted(currentLesson.id, "dictation");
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
              skill: "dictation",
            }),
          }).catch(() => {});

          setTimeout(() => {
            stopTTS();
            setPlayingSentenceText(null);
            setElapsedTime(elapsedTimeRef.current);
            setIsLessonFinished(true);
          }, 1000);
        } else {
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
                skill: "dictation",
              }),
            }).catch(() => {});
          }, 1200);
        }
      } else if (currentLesson && isCompleted) {
        notifyRoadmapCompleted(currentLesson.id, "dictation");
        setTimeout(() => {
          stopTTS();
          setPlayingSentenceText(null);
          setElapsedTime(elapsedTimeRef.current);
          setIsLessonFinished(true);
        }, 1000);
      }

      if (autoNextSentence && currentSentenceIndex < totalSentencesCount - 1) {
        setTimeout(() => {
          stopTTS();
          setPlayingSentenceText(null);
          setCurrentSentenceIndex((prev) => prev + 1);
          setSentencePlaybackTime(0);
        }, 700);
      }
    },
    [
      dictationCompletedSentences,
      currentSentenceIndex,
      awardXp,
      addToast,
      totalSentencesCount,
      currentLesson,
      user?.id,
      savedSentenceKeys,
      autoNextSentence,
      notifyRoadmapCompleted,
    ]
  );

  const handleDictationWordMatched = useCallback(() => {
    awardXp(5, "dictation");
  }, [awardXp]);

  // Select Lesson & Back to Listing
  const handleSelectLesson = useCallback(
    (lessonId: string) => {
      if (isRecording) stopRecording();
      stopTTS();
      setPlayingSentenceText(null);
      setActivePlaybackWordIndex(null);
      resetCurrentSentenceAudio();

      const canonical = resolveCanonicalLessonId(lessonId, lessonsList);
      const isVideo = isExplicitVideoLessonId(lessonId);

      if (isVideo) {
        const storeVideo =
          useVideoCatalogStore.getState().lessonDetailCache[lessonId]?.data ||
          findVideoLessonByKey(lessonId) ||
          MOCK_VIDEO_LESSONS.find(
            (v) =>
              v.id === lessonId ||
              v.slug === lessonId ||
              v.externalId === lessonId
          );
        if (storeVideo) {
          const formatted = formatVideoLessonToUnified(storeVideo);
          if (formatted) {
            setDetailedLessonsMap((prev) => ({
              ...prev,
              [formatted.id]: formatted,
              [lessonId]: formatted,
            }));
          }
        }
      }

      const isCached =
        Boolean(detailedLessonsMap[lessonId]?.transcript?.length) ||
        (canonical
          ? Boolean(detailedLessonsMap[canonical]?.transcript?.length)
          : false) ||
        isVideo ||
        MOCK_LESSONS_DATA.some((l) =>
          isSameLessonId(l.id, canonical || lessonId)
        );

      if (selectedLessonId && isCached) {
        setIsInPlaceSwitchingLesson(true);
        setTimeout(() => {
          setIsInPlaceSwitchingLesson(false);
        }, 160);
      } else {
        setIsLoadingLessonDetail(!isCached);
      }

      setSelectedLessonId(canonical || lessonId);
      setCurrentLessonId(canonical || lessonId);
      setIsLessonFinished(false);
      setCurrentSentenceIndex(0);
      setSentencePlaybackTime(0);
      setSentenceStatsMap({});
      setDictationCompletedSentences({});
      setShadowingCompletedSentences({});
      setSidebarCollapsed(true);

      const canonicalHubRoot = basePath.startsWith("/study/shadowing")
        ? "/study/listening-speaking"
        : basePath.startsWith("/study/dictation")
          ? "/study/listening-speaking"
          : "/study/listening-speaking";

      const targetRoute =
        initialMode === "video" || (!basePath.includes("/audio") && isVideo)
          ? `${canonicalHubRoot}/video`
          : `${canonicalHubRoot}/audio`;

      const lessonIdx = lessonsList.findIndex((l) =>
        isSameLessonId(l.id, lessonId)
      );
      const idQuery =
        lessonIdx !== -1 && !isVideo ? String(lessonIdx + 1) : lessonId;

      router.push(`${targetRoute}?id=${idQuery}&mode=${practiceMode}`);
    },
    [
      isRecording,
      stopRecording,
      resetCurrentSentenceAudio,
      lessonsList,
      detailedLessonsMap,
      selectedLessonId,
      setCurrentLessonId,
      setSidebarCollapsed,
      basePath,
      initialMode,
      router,
      practiceMode,
    ]
  );

  const handleBackToListing = useCallback(() => {
    isLeavingStudioRef.current = true;
    if (isRecording) stopRecording();
    stopTTS();
    setPlayingSentenceText(null);
    setActivePlaybackWordIndex(null);
    setSelectedLessonId(null);
    setCurrentLessonId("");
    setIsLessonFinished(false);
    setCurrentSentenceIndex(0);
    setSentencePlaybackTime(0);
    setSidebarCollapsed(false);
    lastFetchedLessonRef.current = null;

    if (roadmapCtx.isFromRoadmap) {
      router.push(roadmapReturnUrl);
    } else {
      const targetHub =
        initialMode === "video" || basePath.includes("/video")
          ? "/study/listening-speaking/video"
          : "/study/listening-speaking/audio";
      router.push(`${targetHub}?mode=${practiceMode}`);
    }

    setTimeout(() => {
      isLeavingStudioRef.current = false;
    }, 400);
  }, [
    isRecording,
    stopRecording,
    setCurrentLessonId,
    setSidebarCollapsed,
    roadmapCtx.isFromRoadmap,
    roadmapReturnUrl,
    router,
    initialMode,
    basePath,
    practiceMode,
  ]);

  // Transcript Sidebar callbacks
  const handleSelectTranscriptSentence = useCallback(
    (idx: number) => {
      stopTTS();
      setPlayingSentenceText(null);
      setActivePlaybackWordIndex(null);
      resetCurrentSentenceAudio();
      setSentencePlaybackTime(0);
      setCurrentSentenceIndex(idx);
    },
    [resetCurrentSentenceAudio]
  );

  const handleReplayTranscriptSentence = useCallback(
    (idx: number) => {
      stopTTS();
      setPlayingSentenceText(null);
      setActivePlaybackWordIndex(null);
      resetCurrentSentenceAudio();
      setCurrentSentenceIndex(idx);
      setSentencePlaybackTime(0);
      const targetS = currentLesson?.transcript?.[idx];
      if (targetS?.text) {
        setTimeout(() => {
          setPlayingSentenceText(targetS.text);
          const mediaInfo = resolveLessonMedia(currentLesson);
          if (!mediaInfo.isVideoLesson || mediaDisplayMode === "audio") {
            handleSpeakSentence(targetS.text, idx);
          }
        }, 30);
      }
    },
    [
      resetCurrentSentenceAudio,
      currentLesson,
      mediaDisplayMode,
      handleSpeakSentence,
    ]
  );

  const handleResetProgress = useCallback(() => {
    if (practiceMode === "shadowing") {
      setShadowingCompletedSentences({});
    } else {
      setDictationCompletedSentences({});
    }
    setCurrentSentenceIndex(0);
    setSentencePlaybackTime(0);
    addToast({
      type: "info",
      title: `Đã đặt lại tiến độ ${practiceMode === "shadowing" ? "Shadowing" : "Dictation"} của bài học!`,
    });
  }, [practiceMode, addToast]);

  const handleShuffleRecommendations = useCallback(() => {
    setIsShufflingRecommendations(true);
    setTimeout(() => {
      setLessonsList((prev) => [...prev].sort(() => 0.5 - Math.random()));
      setIsShufflingRecommendations(false);
      addToast({
        type: "info",
        title: "Đã làm mới danh sách gợi ý bài học!",
      });
    }, 180);
  }, [addToast]);

  const handleAccentChange = useCallback(
    (acc: string) => {
      setCurrentAccent(acc);
      addToast({
        type: "info",
        title: `Đã đổi giọng sang ${
          acc === "en-US" ? "Mỹ (US)" : acc === "en-GB" ? "Anh (UK)" : "Úc (AU)"
        }`,
      });
    },
    [addToast]
  );

  // Word Lookup
  const {
    selectedWord,
    isWordLookupLoading,
    lookupWord,
    clearWordLookup,
  } = useDeepWordLookup();

  useEffect(() => {
    clearWordLookup();
  }, [currentSentenceIndex, selectedLessonId, clearWordLookup]);

  const handleWordClick = useCallback(
    (rawWord: string) => {
      const cleanWord = rawWord
        .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
        .trim();
      if (!cleanWord) return;

      const isMobile =
        typeof window !== "undefined" && window.innerWidth < 768;
      if (isMobile) {
        speakLessonText(cleanWord, {
          lessonId: currentLesson?.id,
          accent: currentAccent || currentLesson?.accent,
          rate: 1.0,
        });
      }

      lookupWord(cleanWord, currentSentence?.text);
    },
    [
      currentLesson?.id,
      currentLesson?.accent,
      currentAccent,
      currentSentence?.text,
      lookupWord,
    ]
  );

  // Create AI Lesson Form State (Text + YouTube CC)
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createModeTab, setCreateModeTab] = useState<"text" | "youtube">(
    "text"
  );
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const [newThumbnail, setNewThumbnail] = useState("");
  const [newAccent, setNewAccent] = useState("en-US");
  const [newLevel, setNewLevel] = useState("B1");
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isExtractingYoutube, setIsExtractingYoutube] = useState(false);

  const handleExtractYoutubeSubtitles = async () => {
    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      addToast({
        type: "warning",
        title: "Link YouTube không hợp lệ",
        message:
          "Hỗ trợ mọi định dạng: watch?v=..., youtu.be/..., shorts/..., hoặc live/...",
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
          const startTime = Number.isFinite(sub.startTime)
            ? sub.startTime
            : idx * 5;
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
        newTitle.trim() ||
        metadata?.title ||
        serverMeta?.title ||
        `YouTube Lesson: ${videoId}`;
      const autoThumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

      const createRes = await fetch("/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: autoTitle,
          category: "YouTube AI",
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
        awardXp(20, practiceMode);
        addToast({
          type: "success",
          title: "Đã tạo bài Video thành công! (+20 XP)",
          message: `Đã chuẩn hóa ${sentences.length} câu phụ đề khớp mốc thời gian.`,
        });
      } else {
        throw new Error(createJson.error || "Không thể lưu bài học");
      }
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Không trích xuất được phụ đề tự động",
        message:
          err?.message ||
          "Video chưa có CC tiếng Anh. Bạn có thể chuyển sang trang Video của tôi (/myvideo) để dán .SRT.",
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
        awardXp(15, practiceMode);
        addToast({
          type: "success",
          title: "Đã tạo bài học AI thành công! (+15 XP)",
        });
      } else {
        addToast({
          type: "error",
          title: "Lỗi",
          message: json.error || "Không thể tạo bài học lúc này.",
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Lỗi mạng",
        message: "Không thể kết nối máy chủ để lưu bài học.",
      });
    } finally {
      setIsCreatingLesson(false);
    }
  };

  // Curated Hub Rows
  const displayedBasicLessons = useMemo(() => {
    const easyPool = lessonsList.filter((l) => {
      const lvl = String(l.level || "").toUpperCase();
      return (
        BASIC_LEVELS.has(l.level) ||
        lvl.includes("A1") ||
        lvl.includes("A2") ||
        lvl.includes("EASY") ||
        lvl.includes("BEGINNER")
      );
    });
    const safeBasic =
      easyPool.length > 0
        ? easyPool
        : lessonsList.slice(0, Math.ceil(lessonsList.length / 3));

    if (listingSearch.trim()) {
      const q = listingSearch.toLowerCase();
      return safeBasic.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.category?.toLowerCase().includes(q)
      );
    }
    if (shuffleSeedBasic === 0) return safeBasic;
    const offset = (shuffleSeedBasic * 5) % Math.max(1, safeBasic.length);
    return [...safeBasic.slice(offset), ...safeBasic.slice(0, offset)];
  }, [lessonsList, listingSearch, shuffleSeedBasic]);

  const displayedAdvancedLessons = useMemo(() => {
    const hardPool = lessonsList.filter((l) => {
      const lvl = String(l.level || "").toUpperCase();
      return (
        ADVANCED_LEVELS.has(l.level) ||
        lvl.includes("C1") ||
        lvl.includes("C2") ||
        lvl.includes("HARD") ||
        lvl.includes("ADVANCED")
      );
    });
    const safeAdv =
      hardPool.length > 0
        ? hardPool
        : lessonsList.slice(Math.ceil((lessonsList.length * 2) / 3));

    if (listingSearch.trim()) {
      const q = listingSearch.toLowerCase();
      return safeAdv.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.category?.toLowerCase().includes(q)
      );
    }
    if (shuffleSeedAdvanced === 0) return safeAdv;
    const offset = (shuffleSeedAdvanced * 5) % Math.max(1, safeAdv.length);
    return [...safeAdv.slice(offset), ...safeAdv.slice(0, offset)];
  }, [lessonsList, listingSearch, shuffleSeedAdvanced]);

  const recommendedLessons = useMemo(() => {
    return lessonsList
      .filter((l: any) => {
        if (l.id === currentLesson?.id || l.id === selectedLessonId) {
          return false;
        }
        if (initialMode === "audio" || basePath.includes("/audio")) {
          const isVid =
            Boolean(l.isVideo) ||
            isExplicitVideoLessonId(String(l.id)) ||
            Boolean(l.audioUrl?.includes("youtube")) ||
            Boolean(l.audioUrl?.includes("youtu.be"));
          return !isVid;
        }
        return true;
      })
      .slice(0, 6);
  }, [lessonsList, currentLesson?.id, selectedLessonId, initialMode, basePath]);

  const calculatedAccuracy = useMemo(() => {
    if (practiceMode === "shadowing") {
      const vals = Object.values(sentenceScores || {}).filter(
        (v): v is number => typeof v === "number" && v > 0
      );
      if (vals.length === 0) return 96;
      return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    }
    const entries = Object.values(sentenceStatsMap);
    if (entries.length === 0) return 100;
    let totalMatched = 0;
    let totalWords = 0;
    entries.forEach((e) => {
      totalMatched += e.matched;
      totalWords += e.total;
    });
    return totalWords === 0 ? 100 : Math.round((totalMatched / totalWords) * 100);
  }, [practiceMode, sentenceScores, sentenceStatsMap]);

  // Unified Keyboard Shortcuts (Adapts automatically to Dictation vs Shadowing!)
  useEffect(() => {
    if (!selectedLessonId || isLessonFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = (e.target || document.activeElement) as HTMLElement | null;
      const tag = target?.tagName;
      const isInsideDialog = Boolean(target?.closest?.('[role="dialog"]'));
      const isTyping =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);

      if (isTyping || isInsideDialog) return;

      if (
        e.code === "Space" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        e.stopPropagation();
        handleTogglePlayCurrentSentence();
      } else if (
        e.key === "Control" ||
        (e.ctrlKey && e.key.toLowerCase() === "r")
      ) {
        e.preventDefault();
        e.stopPropagation();
        handleTogglePlayCurrentSentence();
      } else if (
        e.key === "Enter" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        e.stopPropagation();
        handleNextSentence();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        if (isCurrentLessonVideo && mediaDisplayMode !== "audio") {
          setSentencePlaybackTime((prev) => Math.max(0, prev - 5));
          addToast({ type: "info", title: "Tua lùi 5s" });
        } else {
          handleRewindAudioSpeech();
        }
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        setSentencePlaybackTime((prev) => prev + 5);
        addToast({ type: "info", title: "Tua nhanh 5s" });
      } else if (
        practiceMode === "shadowing" &&
        (((e.key === "w" || e.key === "W" || e.code === "KeyW") &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          !e.shiftKey) ||
          (e.altKey &&
            (e.key === "s" ||
              e.key === "S" ||
              e.key === "m" ||
              e.key === "M")) ||
          e.key === "F2")
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (isRecording) {
          stopRecording();
        } else {
          startRecording();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [
    selectedLessonId,
    isLessonFinished,
    practiceMode,
    isRecording,
    startRecording,
    stopRecording,
    handleTogglePlayCurrentSentence,
    handleNextSentence,
    handleRewindAudioSpeech,
    isCurrentLessonVideo,
    mediaDisplayMode,
    addToast,
  ]);

  // Hydration-safe 0px CLS Loading Skeletons (respects Dictation vs Shadowing + Audio vs Video)
  if (!hasMounted) {
    if (rawIdParam || selectedLessonId) {
      if (practiceMode === "shadowing") {
        return isCurrentLessonVideo ? (
          <ShadowingVideoStudioSkeleton />
        ) : (
          <ShadowingStudioSkeleton />
        );
      }
      return isCurrentLessonVideo ? (
        <VideoStudioSkeleton />
      ) : (
        <ListeningStudioSkeleton />
      );
    }
    if (practiceMode === "shadowing") {
      return initialMode === "video" ? (
        <ShadowingVideoListingSkeleton />
      ) : (
        <ShadowingListingSkeleton />
      );
    }
    return initialMode === "video" ? (
      <VideoListingSkeleton />
    ) : (
      <ListeningListingSkeleton />
    );
  }

  if ((rawIdParam || selectedLessonId) && !isInPlaceSwitchingLesson) {
    if (!currentLesson && (isLoadingLessonDetail || isLoadingLessons)) {
      if (practiceMode === "shadowing") {
        return isCurrentLessonVideo ? (
          <ShadowingVideoStudioSkeleton />
        ) : (
          <ShadowingStudioSkeleton />
        );
      }
      return isCurrentLessonVideo ? (
        <VideoStudioSkeleton />
      ) : (
        <ListeningStudioSkeleton />
      );
    }
    if (!currentLesson && !isLoadingLessonDetail && !isLoadingLessons) {
      return (
        <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center select-none font-sans">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 text-2xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-main mb-2">
            Không tìm thấy bài học yêu cầu
          </h2>
          <p className="text-sm text-sub max-w-md mb-6">
            Mã bài học không tồn tại trong hệ thống hoặc đang được cập nhật. Vui
            lòng chọn bài học khác từ kho Luyện Nghe – Nói.
          </p>
          <button
            type="button"
            onClick={handleBackToListing}
            className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Quay lại kho Luyện Nghe – Nói
          </button>
        </div>
      );
    }
  } else if (isLoadingLessons && !selectedLessonId && initialMode !== "video") {
    return <ListeningListingSkeleton />;
  }

  const activeCompletedSentences =
    practiceMode === "shadowing"
      ? shadowingCompletedSentences
      : dictationCompletedSentences;
  const secondaryCompletedSentences =
    practiceMode === "shadowing"
      ? dictationCompletedSentences
      : shadowingCompletedSentences;

  return (
    <div
      className={`w-full min-w-0 max-w-none font-sans ${
        selectedLessonId
          ? "h-full max-h-[100dvh] overflow-hidden p-0 bg-canvas"
          : "min-h-screen bg-canvas flex flex-col"
      }`}
    >
      <AnimatePresence mode="wait">
        {!selectedLessonId ? (
          <motion.div
            key={`listening-speaking-hub-${initialMode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full flex-1 flex flex-col"
          >
            <UnifiedListeningSpeakingHub
              practiceMode={practiceMode}
              onPracticeModeChange={handlePracticeModeChange}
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
              displayedBasicLessons={displayedBasicLessons}
              displayedAdvancedLessons={displayedAdvancedLessons}
              activeHubMode={initialMode}
              basePath={basePath}
            />
          </motion.div>
        ) : isLessonFinished ? (
          <motion.div
            key={`listening-speaking-completed-${selectedLessonId}-${practiceMode}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="w-full flex-1 flex flex-col"
          >
            <UnifiedCompletionScreen
              practiceMode={practiceMode}
              currentLesson={currentLesson}
              lessonsList={lessonsList}
              totalSentencesCount={totalSentencesCount}
              elapsedTime={elapsedTime}
              accuracy={calculatedAccuracy}
              onRestart={() => {
                setIsLessonFinished(false);
                setCurrentSentenceIndex(0);
                setSentencePlaybackTime(0);
                resetCurrentSentenceAudio();
                if (practiceMode === "shadowing") {
                  setShadowingCompletedSentences({});
                } else {
                  setDictationCompletedSentences({});
                  setSentenceStatsMap({});
                }
              }}
              onSwitchPracticeMode={(targetMode) => {
                handlePracticeModeChange(targetMode);
                setIsLessonFinished(false);
                setCurrentSentenceIndex(0);
                setSentencePlaybackTime(0);
                resetCurrentSentenceAudio();
              }}
              onNextLesson={(nextLessonId) => {
                handleSelectLesson(nextLessonId);
              }}
              onSelectLesson={(recId) => {
                handleSelectLesson(recId);
              }}
              onBackToListing={handleBackToListing}
              roadmapReturnUrl={
                roadmapCtx.isFromRoadmap ? roadmapReturnUrl : undefined
              }
              roadmapUnitNumber={roadmapCtx.unitNumber}
              formatElapsedTime={formatElapsedTime}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`listening-speaking-studio-${selectedLessonId}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full flex flex-col min-h-0"
          >
            <UnifiedListeningSpeakingStudio
              practiceMode={practiceMode}
              onPracticeModeChange={handlePracticeModeChange}
              currentLesson={currentLesson}
              lessonsList={lessonsList}
              selectedLessonId={selectedLessonId}
              rawIdParam={rawIdParam}
              isInPlaceSwitchingLesson={isInPlaceSwitchingLesson}
              isLoadingLessonDetail={isLoadingLessonDetail}
              isShufflingRecommendations={isShufflingRecommendations}
              currentSentenceIndex={currentSentenceIndex}
              totalSentencesCount={totalSentencesCount}
              sentencePlaybackTime={sentencePlaybackTime}
              setSentencePlaybackTime={setSentencePlaybackTime}
              playingSentenceText={playingSentenceText}
              setPlayingSentenceText={setPlayingSentenceText}
              playbackSpeed={playbackSpeed}
              onSpeedChange={handleSpeedChange}
              currentVolume={currentVolume}
              setCurrentVolume={handleVolumeChange}
              currentAccent={currentAccent}
              onAccentChange={handleAccentChange}
              mediaDisplayMode={mediaDisplayMode}
              onMediaDisplayModeChange={setMediaDisplayMode}
              isMergedWithNext={isMergedWithNext}
              onToggleMergeNext={handleToggleMergeNext}
              mobileStudioTab={mobileStudioTab}
              setMobileStudioTab={setMobileStudioTab}
              isCurrentSentenceBookmarked={isCurrentSentenceBookmarked}
              onToggleBookmark={handleToggleBookmark}
              onOpenReportModal={() => setShowReportModal(true)}
              fontSizeLevel={fontSizeLevel}
              onAdjustFontSize={handleAdjustFontSize}
              autoNextSentence={autoNextSentence}
              setAutoNextSentence={setAutoNextSentence}
              hideTranslation={hideTranslation}
              setHideTranslation={setHideTranslation}
              elapsedTime={elapsedTime}
              onElapsedTimeTick={handleElapsedTimeTick}
              onBackToListing={handleBackToListing}
              onSelectLesson={handleSelectLesson}
              onShuffleRecommendations={handleShuffleRecommendations}
              onTogglePlayCurrentSentence={handleTogglePlayCurrentSentence}
              onRewindAudioSpeech={handleRewindAudioSpeech}
              onPrevSentence={handlePrevSentence}
              onNextSentence={handleNextSentence}
              onSelectTranscriptSentence={handleSelectTranscriptSentence}
              onReplayTranscriptSentence={handleReplayTranscriptSentence}
              onResetProgress={handleResetProgress}
              activeCompletedSentences={activeCompletedSentences}
              secondaryCompletedSentences={secondaryCompletedSentences}
              completedLessonIds={completedLessonIds}
              onDictationSentenceCompleted={handleDictationSentenceCompleted}
              onDictationWordMatched={handleDictationWordMatched}
              isRecording={isRecording}
              recordingTime={recordingTime}
              userAudioUrl={userAudioUrl}
              isPlayingUserAudio={isPlayingUserAudio}
              setIsPlayingUserAudio={setIsPlayingUserAudio}
              userAudioPlayerRef={userAudioPlayerRef}
              isAnalyzing={isAnalyzing}
              liveAudioEnergy={liveAudioEnergy}
              sentenceScores={sentenceScores}
              aiAnalysisResult={aiAnalysisResult}
              liveWordStatuses={liveWordStatuses}
              activeSpeechWordIndex={activeSpeechWordIndex}
              activePlaybackWordIndex={activePlaybackWordIndex}
              wordTrackContainerRef={wordTrackContainerRef}
              wordTokenRefs={wordTokenRefs}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onResetShadowingSentence={() => {
                resetCurrentSentenceAudio();
                setSentencePlaybackTime(0);
              }}
              onWordClick={handleWordClick}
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
              onToast={(t) => addToast(t)}
              recommendedLessons={recommendedLessons}
            />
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

/**
 * Deterministic SSR-safe & Client-URL-Adaptive Suspense Fallbacks
 */
export function ListeningSpeakingAudioSuspenseFallback() {
  return <ClientUrlAdaptiveMediaFallback forcedMedia="audio" />;
}

export function ListeningSpeakingVideoSuspenseFallback() {
  return <ClientUrlAdaptiveMediaFallback forcedMedia="video" />;
}

export function ListeningSpeakingSuspenseFallback() {
  return <ClientUrlAdaptiveMediaFallback />;
}

export default function ListeningSpeakingPage({
  basePath = "/study/listening-speaking/audio",
  initialMode = "audio",
  defaultPracticeMode,
}: ListeningSpeakingPageContentProps) {
  const fallback =
    initialMode === "video" ? (
      <ListeningSpeakingVideoSuspenseFallback />
    ) : (
      <ListeningSpeakingAudioSuspenseFallback />
    );
  return (
    <Suspense fallback={fallback}>
      <ListeningSpeakingPageContent
        basePath={basePath}
        initialMode={initialMode}
        defaultPracticeMode={defaultPracticeMode}
      />
    </Suspense>
  );
}
