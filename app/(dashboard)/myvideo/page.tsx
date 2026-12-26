"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  useVideoStore,
  YouTubeVideoItem,
  extractYouTubeId,
  SubtitleSentence,
} from "@/stores/videoStore";
import {
  processHighPrecisionSubtitles,
  buildSubtitleArtifactsFromItems,
} from "@/features/listening/services/youtubeSubtitleService";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { Video, Layers, Play } from "lucide-react";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { topDown } from "@/shared/lib/topDown";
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
  SubtitleExportModal,
  useYouTubePlayerSync,
  useVideoExercises,
  useWordLookup,
  useVideoStudySet,
} from "@/features/myvideo";

export default function MyVideoPage() {
  const { user, awardXp } = useUserStore();
  const { addToast } = useNotificationStore();
  const {
    savedVideos,
    isHydratingVideos,
    addVideo,
    removeVideo,
    toggleFavorite,
    updateProgress,
    updateVideoSubtitles,
    hydrateUserVideos,
  } = useVideoStore();

  // YouTube Link Import State
  const [youtubeInput, setYoutubeInput] = useState("");
  const [importCategory, setImportCategory] = useState<YouTubeVideoItem["category"]>("Communication");
  const [importLevel, setImportLevel] = useState<YouTubeVideoItem["level"]>("Medium");
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [isRescueSrtOpen, setIsRescueSrtOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const playerWorkspaceRef = useRef<HTMLDivElement>(null);
  const isHydratedRef = useRef(false);

  // Master Video Player State
  const [activeVideo, setActiveVideoState] = useState<YouTubeVideoItem | null>(() => {
    const { session, savedVideos: initialVideos } = useVideoStore.getState();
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

  // Hydrate saved videos scoped by userId & sync PostgreSQL library without clobbering initial session
  useEffect(() => {
    let active = true;
    void hydrateUserVideos(user?.id).then(() => {
      if (!active) return;
      isHydratedRef.current = true;
      const { session, savedVideos: loadedVideos } = useVideoStore.getState();
      if (loadedVideos.length > 0) {
        const found = session.activeVideoId
          ? loadedVideos.find((v) => v.id === session.activeVideoId)
          : undefined;
        setActiveVideo(found || loadedVideos[0]);
      } else {
        setActiveVideo(null);
      }
    });
    const isColdHydrating = isHydratingVideos && savedVideos.length === 0;
  const showMyVideoSection = topDown([isColdHydrating, isColdHydrating]);

  return () => {
      active = false;
    };
  }, [user?.id, hydrateUserVideos, setActiveVideo]);

  // Sync activeVideo with store changes (including subtitle, progress, favorite & AI studySet updates)
  const activeVideoIdRef = useRef(activeVideo?.id);
  useEffect(() => {
    activeVideoIdRef.current = activeVideo?.id;
  });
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

  const {
    iframeRef,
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

  const activeSubtitleResult = useMemo(() => {
    if (!isExportModalOpen || !activeVideo || activeVideo.subtitles.length === 0) return null;
    return buildSubtitleArtifactsFromItems(
      activeVideo.id,
      activeVideo.subtitles.map((s) => ({
        startTime: s.startTime,
        endTime: s.endTime,
        textEn: s.textEn,
        textVn: s.textVn,
        dictationWord: s.dictationWord,
        wordTimings: s.wordTimings,
      }))
    ).fullResult;
  }, [isExportModalOpen, activeVideo]);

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

  const handleDeleteVideo = useCallback(
    (id: string) => {
      const nextVideos = savedVideos.filter((v) => v.id !== id);
      removeVideo(id);
      if (nextVideos.length > 0) {
        selectVideoAndOpenSubtitles(nextVideos[0]);
      } else {
        setActiveVideo(null);
      }
    },
    [savedVideos, removeVideo, selectVideoAndOpenSubtitles, setActiveVideo]
  );

  const handleSelectVideoWithScroll = useCallback(
    (video: YouTubeVideoItem) => {
      selectVideoAndOpenSubtitles(video);
      setMobileViewMode("player");
      setTimeout(() => {
        if (playerWorkspaceRef.current) {
          playerWorkspaceRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 40);
    },
    [selectVideoAndOpenSubtitles]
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
      isModalOpen: isRescueSrtOpen || isExportModalOpen,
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
    const isColdHydrating = isHydratingVideos && savedVideos.length === 0;
  const showMyVideoSection = topDown([isColdHydrating, isColdHydrating]);

  return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setRightPanelTab]);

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

      if (savedVideos.some((v) => v.id === videoId)) {
        setImportError("Video này đã có trong danh sách của bạn rồi!");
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
        } catch (oembedErr) {}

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

        const newVideo: YouTubeVideoItem = {
          id: videoId,
          youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
          title,
          authorName,
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          duration: fullResult.stats.totalDurationStr,
          category: importCategory,
          level: importLevel,
          savedAt: new Date().toISOString().split("T")[0],
          progressPercent: 0,
          isFavorite: false,
          subtitles: storeSubtitles,
        };

        addVideo(newVideo);
        setYoutubeInput("");
        setActiveVideo(newVideo);
        resetPlayerSync();
        resetExercises();
        resetWordLookup();
        setRightPanelTab("subtitles");

        setTimeout(() => {
          playerWorkspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 40);

        addToast({
          type: "success",
          title: `Đã trích xuất ${storeSubtitles.length} câu phụ đề chuẩn 100%!`,
          message: `Video và toàn bộ timeline mốc mili-giây đã tự động cập nhật trực tiếp vào bài học!`,
        });
      } catch (err: any) {
        setImportError(err?.message || "Không thể trích xuất phụ đề từ video YouTube này.");
      } finally {
        setIsImporting(false);
      }
    },
    [
      youtubeInput,
      savedVideos,
      importCategory,
      importLevel,
      addVideo,
      setActiveVideo,
      setRightPanelTab,
      resetPlayerSync,
      resetExercises,
      resetWordLookup,
      addToast,
    ]
  );

  // Rescue fallback: add video shell with empty subtitles so learner can import .SRT / .VTT directly
  const handleRescueShellImport = useCallback(async () => {
    const videoId = extractYouTubeId(youtubeInput);
    if (!videoId) return;

    const existing = savedVideos.find((v) => v.id === videoId);
    if (existing) {
      setActiveVideo(existing);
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

    const shellVideo: YouTubeVideoItem = {
      id: videoId,
      youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
      title,
      authorName,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      duration: "03:00",
      category: importCategory,
      level: importLevel,
      savedAt: new Date().toISOString().split("T")[0],
      progressPercent: 0,
      isFavorite: false,
      subtitles: [],
    };

    addVideo(shellVideo);
    setActiveVideo(shellVideo);
    setYoutubeInput("");
    setImportError(null);
    setIsRescueSrtOpen(true);
  }, [
    youtubeInput,
    savedVideos,
    importCategory,
    importLevel,
    addVideo,
    setActiveVideo,
  ]);

  // Filtered Video List (memoized — MED-02 fix)
  const filteredVideos = useMemo(() => {
    return savedVideos.filter((v) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        v.title.toLowerCase().includes(query) ||
        v.authorName.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategory === "Tất cả" || v.category === selectedCategory;

      if (!matchesSearch || !matchesCategory) return false;

      if (selectedFilter === "learning") return v.progressPercent > 0 && v.progressPercent < 100;
      if (selectedFilter === "done") return v.progressPercent >= 100;
      if (selectedFilter === "favorite") return v.isFavorite;

      return true;
    });
  }, [savedVideos, searchQuery, selectedCategory, selectedFilter]);

  const isColdHydrating = isHydratingVideos && savedVideos.length === 0;
  const showMyVideoSection = topDown([isColdHydrating, isColdHydrating]);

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
            <span className="text-xs font-medium text-muted-theme tabular-nums">
              {savedVideos.length} video cá nhân
            </span>
          </div>
          {activeVideo && (
            <span className="text-xs font-medium text-sub truncate max-w-md">
              Đang phát: <strong className="font-semibold text-main">{activeVideo.title}</strong>
            </span>
          )}
        </header>

        {/* MOBILE VIEW MODE UNDERLINE TABS (lg:hidden) */}
        {activeVideo && (
          <div className="lg:hidden border-b border-theme grid grid-cols-2 select-none">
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
          </div>
        )}

        {/* 1. COMPACT INLINE YOUTUBE IMPORT STRIP */}
        <div className={activeVideo && mobileViewMode === "player" ? "hidden lg:block" : ""}>
          <YouTubeImportDeck
            youtubeInput={youtubeInput}
            setYoutubeInput={setYoutubeInput}
            importCategory={importCategory}
            setImportCategory={setImportCategory}
            importLevel={importLevel}
            setImportLevel={setImportLevel}
            isImporting={isImporting}
            importError={importError}
            setImportError={setImportError}
            onImport={handleImportYouTube}
            hasActiveVideo={Boolean(activeVideo)}
            onRescueShellImport={extractYouTubeId(youtubeInput) ? handleRescueShellImport : undefined}
          />
        </div>

        {/* 2. MASTER-DETAIL 2-COLUMN SPLIT WORKSPACE */}
        {!showMyVideoSection(0) ? (
          <MyVideoWorkspaceSkeleton />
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
              onOpenSrtImport={() => setIsRescueSrtOpen(true)}
              onOpenExportModal={() => setIsExportModalOpen(true)}
            />
          </div>
        )}

        {/* 3. SEARCH & VIDEO LIBRARY GRID */}
        {!showMyVideoSection(1) ? (
          <MyVideoLibrarySkeleton count={5} />
        ) : (
        <div className={activeVideo && mobileViewMode === "player" ? "hidden lg:block" : "space-y-3"}>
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
            videos={filteredVideos}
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
          setActiveVideo({ ...activeVideo, subtitles: subs });
          setRightPanelTab("subtitles");
        }}
        addToast={addToast}
      />

      {/* Bilingual Export Modal (.SRT / .VTT / .JSON) */}
      <SubtitleExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        activeSubtitleResult={activeSubtitleResult}
        videoTitle={activeVideo?.title || "Subtitles"}
        addToast={addToast}
      />
    </div>
  );
}
