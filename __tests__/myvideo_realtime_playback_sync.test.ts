/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { renderHook, act, render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  useYouTubePlayerSync,
  SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC,
} from "@/features/myvideo/hooks/useYouTubePlayerSync";
import { VideoPlayerStudio } from "@/features/myvideo/components/VideoPlayerStudio";
import { InteractiveStudyDock } from "@/features/myvideo/components/InteractiveStudyDock";
import {
  buildMyVideoWatchUrl,
  sanitizeMyVideoQueryId,
  syncBrowserMyVideoUrl,
} from "@/features/myvideo/utils/myVideoUrl";
import {
  classifyVideoDeterministically,
  formatCompactVideoDuration,
} from "@/features/myvideo/utils/videoMetadataHelper";
import { VideoLibraryGrid } from "@/features/myvideo/components/VideoLibraryGrid";
import { backgroundWebSpeechTranscriber } from "@/features/shadowing/services/webSpeechTranscriber";
import type { YouTubeVideoItem } from "@/stores/videoStore";

function createVideo(id: string, subs: YouTubeVideoItem["subtitles"]): YouTubeVideoItem {
  return {
    id,
    youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
    title: `Test Video ${id}`,
    authorName: "Tester",
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    duration: "02:00",
    category: "Communication",
    level: "Medium",
    savedAt: "2026-11-30",
    progressPercent: 0,
    isFavorite: false,
    subtitles: subs,
  };
}

describe("Real useYouTubePlayerSync Hook Verification", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("exposes standard 0.400s audio anticipation lead constant", () => {
    expect(SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC).toBe(0.4);
  });

  it("never auto-starts background microphone transcription when subtitles are empty", () => {
    const startSpy = vi.spyOn(backgroundWebSpeechTranscriber, "start");
    const addToast = vi.fn();
    const emptyVideo = createVideo("empty000001", []);

    const { result } = renderHook(() =>
      useYouTubePlayerSync({
        activeVideo: emptyVideo,
        addToast,
      })
    );

    act(() => {
      result.current.togglePlayPause();
    });

    expect(startSpy).not.toHaveBeenCalled();
  });

  it("loops active sentence on contiguous bridged cues BEFORE +0.400s lookahead advances index", () => {
    const addToast = vi.fn();
    const onSubIndexChange = vi.fn();
    const postMessageSpy = vi.fn();
    const video = createVideo("loop0000001", [
      { id: "c1", startTime: 0.0, endTime: 3.0, textEn: "First bridged cue.", textVn: "Câu một.", dictationWord: "bridged" },
      { id: "c2", startTime: 3.0, endTime: 6.0, textEn: "Second bridged cue.", textVn: "Câu hai.", dictationWord: "second" },
    ]);

    const { result } = renderHook(() =>
      useYouTubePlayerSync({
        activeVideo: video,
        currentSubIndex: 0,
        onSubIndexChange,
        addToast,
      })
    );

    // Attach mock iframe contentWindow & turn on sentence loop
    (result.current.iframeRef as any).current = { contentWindow: { postMessage: postMessageSpy } };

    act(() => {
      result.current.toggleLoopSentence();
      result.current.togglePlayPause();
    });

    // Advance playback past 2.65s (where effectiveTime + 0.400 = 3.05 > cue0.endTime!) -> must stay locked on cue 0
    act(() => {
      vi.advanceTimersByTime(2700);
    });
    expect(onSubIndexChange).not.toHaveBeenCalledWith(1);
    expect(result.current.activeSubIndex).toBe(0);

    // Advance past loop trigger (endTime - 0.1 = 2.90s) -> must post seekTo [0, true]
    act(() => {
      vi.advanceTimersByTime(350);
    });
    const seekCalls = postMessageSpy.mock.calls.filter((c) => {
      try {
        const parsed = JSON.parse(String(c[0]));
        return parsed.event === "command" && parsed.func === "seekTo" && parsed.args?.[0] === 0;
      } catch {
        return false;
      }
    });
    expect(seekCalls.length).toBeGreaterThanOrEqual(1);
  });

  it("activates real-time sync immediately after .SRT rescue import without switching activeVideo.id", () => {
    const addToast = vi.fn();
    const onSubIndexChange = vi.fn();
    const emptyVideo = createVideo("rescue00001", []);

    const { result, rerender } = renderHook(
      ({ vid }) =>
        useYouTubePlayerSync({
          activeVideo: vid,
          onSubIndexChange,
          addToast,
        }),
      { initialProps: { vid: emptyVideo } }
    );

    act(() => {
      result.current.togglePlayPause();
      vi.advanceTimersByTime(2500);
    });
    expect(onSubIndexChange).not.toHaveBeenCalled();

    // User imports .SRT onto SAME activeVideo.id
    const rescuedVideo = createVideo("rescue00001", [
      { id: "r1", startTime: 0.0, endTime: 1.5, textEn: "Cue one rescued.", textVn: "Một", dictationWord: "rescued" },
      { id: "r2", startTime: 1.5, endTime: 4.0, textEn: "Cue two active.", textVn: "Hai", dictationWord: "active" },
    ]);
    act(() => {
      rerender({ vid: rescuedVideo });
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(onSubIndexChange).toHaveBeenCalledWith(1);
  });

  it("rejects untrusted postMessage origins and pauses drift while buffering (state 3)", () => {
    const addToast = vi.fn();
    const video = createVideo("sec00000001", [
      { id: "s1", startTime: 0.0, endTime: 5.0, textEn: "First cue long.", textVn: "Dài", dictationWord: "long" },
      { id: "s2", startTime: 5.0, endTime: 10.0, textEn: "Second cue.", textVn: "Hai", dictationWord: "second" },
    ]);

    const { result } = renderHook(() =>
      useYouTubePlayerSync({
        activeVideo: video,
        addToast,
      })
    );

    // Malicious origin spoof attempt must be ignored
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://evil-attacker.example",
          data: JSON.stringify({ event: "infoDelivery", info: { currentTime: 8.5, playerState: 1 } }),
        })
      );
    });
    expect(result.current.getCurrentTime()).toBe(0);

    // Valid YouTube buffering state (3) must freeze dead-reckoning drift
    act(() => {
      result.current.togglePlayPause();
      vi.advanceTimersByTime(1000);
    });
    const beforeBuffer = result.current.getCurrentTime();
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://www.youtube.com",
          data: JSON.stringify({ info: { playerState: 3 } }),
        })
      );
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.getCurrentTime()).toBeCloseTo(beforeBuffer, 1);
  });

  it("initializes, clamps [-5, +5], and persists manual subtitleSyncOffset updates", () => {
    const addToast = vi.fn();
    const onSyncOffsetChange = vi.fn();
    const video = createVideo("syncOff0001", [
      { id: "o1", startTime: 0.0, endTime: 4.0, textEn: "Cue one", textVn: "Một", dictationWord: "one" },
      { id: "o2", startTime: 4.0, endTime: 8.0, textEn: "Cue two", textVn: "Hai", dictationWord: "two" },
    ]);

    const { result } = renderHook(() =>
      useYouTubePlayerSync({
        activeVideo: video,
        initialSyncOffset: 1.5,
        onSyncOffsetChange,
        addToast,
      })
    );

    expect(result.current.subtitleSyncOffset).toBe(1.5);

    act(() => {
      result.current.setSubtitleSyncOffset(9.4);
    });
    expect(result.current.subtitleSyncOffset).toBe(5);
    expect(onSyncOffsetChange).toHaveBeenCalledWith(5);

    act(() => {
      result.current.setSubtitleSyncOffset(-8.2);
    });
    expect(result.current.subtitleSyncOffset).toBe(-5);
    expect(onSyncOffsetChange).toHaveBeenCalledWith(-5);
  });

  it("registers widget listening handshake when handleIframeReady runs after initial mount and advances subtitles on infoDelivery", () => {
    const addToast = vi.fn();
    const onSubIndexChange = vi.fn();
    const postMessageSpy = vi.fn();
    const video = createVideo("syncFlow001", [
      { id: "c1", startTime: 0.0, endTime: 4.0, textEn: "First cue here.", textVn: "Một", dictationWord: "First" },
      { id: "c2", startTime: 4.0, endTime: 8.5, textEn: "Second cue runs with time.", textVn: "Hai", dictationWord: "Second" },
    ]);

    const { result } = renderHook(() =>
      useYouTubePlayerSync({
        activeVideo: video,
        onSubIndexChange,
        addToast,
      })
    );

    // Simulate iframe attaching after initial mount (browser onLoad / effect callback)
    (result.current.iframeRef as any).current = { contentWindow: { postMessage: postMessageSpy } };
    act(() => {
      result.current.handleIframeReady();
    });

    const listeningPings = postMessageSpy.mock.calls.filter((call) => {
      try {
        const payload = JSON.parse(String(call[0]));
        return payload.event === "listening" && payload.channel === "widget";
      } catch {
        return false;
      }
    });
    expect(listeningPings.length).toBeGreaterThanOrEqual(1);

    // Blank info string must NOT be parsed as playerState=0 (Ended)
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://www.youtube.com",
          data: JSON.stringify({ event: "infoDelivery", info: { playerState: 1, currentTime: 4.8 } }),
        })
      );
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: "https://www.youtube.com",
          data: JSON.stringify({ event: "ping", info: "" }),
        })
      );
      vi.advanceTimersByTime(60);
    });

    expect(result.current.isPlaying).toBe(true);
    expect(result.current.activeSubIndex).toBe(1);
    expect(onSubIndexChange).toHaveBeenCalledWith(1);
  });

  it("renders VideoPlayerStudio without +-0.5s bar, displays compact durations, and renders dock cleanly without Track/SRT/Export", () => {
    const changeSpeedSpy = vi.fn();
    const onIframeReadySpy = vi.fn();
    const video = createVideo("uiModal0001", [
      { id: "m1", startTime: 0.0, endTime: 4.0, textEn: "Sample cue", textVn: "Mẫu", dictationWord: "Sample" },
    ]);
    video.duration = "00:24:21.120";
    video.level = "Easy";
    video.category = "IELTS/TOEIC";
    const iframeRef = React.createRef<HTMLIFrameElement>();

    const { container } = render(
      React.createElement(VideoPlayerStudio, {
        activeVideo: video,
        iframeRef,
        onIframeReady: onIframeReadySpy,
        isPlaying: false,
        togglePlayPause: vi.fn(),
        jumpToRandomSubtitle: vi.fn(),
        jumpToPrevSubtitle: vi.fn(),
        jumpToNextSubtitle: vi.fn(),
        isLoopingSentence: false,
        toggleLoopSentence: vi.fn(),
        playbackSpeed: 1,
        changePlaybackSpeed: changeSpeedSpy,
        toggleFavorite: vi.fn(),
        onDeleteVideo: vi.fn(),
        addToast: vi.fn(),
      })
    );

    const iframeEl = container.querySelector("iframe#yt-player");
    expect(iframeEl).not.toBeNull();
    expect(iframeEl?.getAttribute("src")).toContain("enablejsapi=1");
    expect(iframeEl?.getAttribute("src")).toContain("widgetid=1");
    expect(onIframeReadySpy).toHaveBeenCalledTimes(1);

    if (iframeEl) {
      fireEvent.load(iframeEl);
      expect(onIframeReadySpy).toHaveBeenCalledTimes(2);
    }

    expect(screen.queryByLabelText("Hiệu chỉnh độ trễ phụ đề")).toBeNull();
    expect(screen.queryByLabelText("Đẩy phụ đề sớm 0.5 giây")).toBeNull();
    expect(screen.getByText("IELTS / TOEIC")).toBeInTheDocument();
    expect(screen.getByText("Dễ")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "1.25x" }));
    expect(changeSpeedSpy).toHaveBeenCalledWith(1.25);

    cleanup();

    render(
      React.createElement(VideoLibraryGrid, {
        videos: [
          {
            id: video.id,
            youtubeUrl: video.youtubeUrl,
            title: video.title,
            authorName: video.authorName,
            thumbnailUrl: video.thumbnailUrl,
            duration: "00:24:21.120",
            category: "IELTS/TOEIC",
            level: "Easy",
            savedAt: "2026-12-31",
            progressPercent: 1,
            isFavorite: false,
          },
        ],
        activeVideoId: video.id,
        searchQuery: "",
        setSearchQuery: vi.fn(),
        selectedFilter: "all",
        setSelectedFilter: vi.fn(),
        selectedCategory: "Tất cả",
        setSelectedCategory: vi.fn(),
        onSelectVideo: vi.fn(),
        onToggleFavorite: vi.fn(),
        onRemoveVideo: vi.fn(),
      })
    );

    expect(screen.getByText("24:21")).toBeInTheDocument();
    expect(screen.getByText("Dễ")).toBeInTheDocument();
    cleanup();

    render(
      React.createElement(InteractiveStudyDock, {
        activeVideo: video,
        rightPanelTab: "subtitles",
        setRightPanelTab: vi.fn(),
        wordLookupData: null,
        setWordLookupData: vi.fn(),
        handleWordClick: vi.fn(),
        handleSaveWordToNotebook: vi.fn(),
        subViewMode: "rolling",
        setSubViewMode: vi.fn(),
        activeSubIndex: 0,
        activeWordIndex: 0,
        isCueSpeaking: false,
        handleSeekTo: vi.fn(),
        currentSubIndex: 0,
        setCurrentSubIndex: vi.fn(),
        dictationInput: "",
        setDictationInput: vi.fn(),
        dictationAnswered: false,
        dictationCorrect: null,
        showHint: false,
        setShowHint: vi.fn(),
        handleCheckDictation: vi.fn(),
        handleNextDictation: vi.fn(),
        isRecording: false,
        waveformBars: [40, 60, 50],
        shadowingScore: null,
        toggleShadowingRecord: vi.fn(),
      })
    );

    expect(screen.queryByLabelText("Đổi track phụ đề YouTube")).toBeNull();
    expect(screen.queryByLabelText("Nhập phụ đề SRT hoặc VTT")).toBeNull();
    expect(screen.queryByLabelText("Xuất phụ đề SRT, VTT, JSON")).toBeNull();
    cleanup();
  });

  it("safely renders SubtitlesTabPane when DB/legacy subtitles have numeric or missing s.id", () => {
    const legacyVideo = createVideo("legacyDb001", [
      { id: 1 as unknown as string, startTime: 0, endTime: 4, textEn: "Legacy DB cue one.", textVn: "Một", dictationWord: "Legacy" },
      { id: undefined as unknown as string, startTime: 4, endTime: 8, textEn: "Legacy DB cue two.", textVn: "Hai", dictationWord: "cue" },
    ]);

    render(
      React.createElement(InteractiveStudyDock, {
        activeVideo: legacyVideo,
        rightPanelTab: "subtitles",
        setRightPanelTab: vi.fn(),
        wordLookupData: null,
        setWordLookupData: vi.fn(),
        handleWordClick: vi.fn(),
        handleSaveWordToNotebook: vi.fn(),
        subViewMode: "rolling",
        setSubViewMode: vi.fn(),
        activeSubIndex: 0,
        activeWordIndex: 0,
        isCueSpeaking: false,
        handleSeekTo: vi.fn(),
        currentSubIndex: 0,
        setCurrentSubIndex: vi.fn(),
        dictationInput: "",
        setDictationInput: vi.fn(),
        dictationAnswered: false,
        dictationCorrect: null,
        showHint: false,
        setShowHint: vi.fn(),
        handleCheckDictation: vi.fn(),
        handleNextDictation: vi.fn(),
        isRecording: false,
        waveformBars: [40, 60, 50],
        shadowingScore: null,
        toggleShadowingRecord: vi.fn(),
      })
    );

    expect(screen.getByText("Một")).toBeInTheDocument();
    expect(screen.getByText("Hai")).toBeInTheDocument();
    cleanup();
  });

  it("builds and syncs /myvideo/watch?v=<id> URLs, formats compact durations, and classifies category & difficulty automatically", () => {
    expect(formatCompactVideoDuration("00:24:21.120")).toBe("24:21");
    expect(formatCompactVideoDuration("00:40:09.983")).toBe("40:09");
    expect(formatCompactVideoDuration("01:05:12.400")).toBe("1:05:12");
    expect(formatCompactVideoDuration("15:04")).toBe("15:04");

    const ieltsClass = classifyVideoDeterministically({
      title: "Luyện nghe tiếng Anh thụ động-IELTS|I'm Mary",
      authorName: "I'm Mary",
    });
    expect(ieltsClass.category).toBe("IELTS/TOEIC");

    const slowVlogClass = classifyVideoDeterministically({
      title: "Vlog Chậm Rãi - Cách miêu tả thành phố | Học tiếng Anh",
      authorName: "What's Up English",
      subtitles: [
        { startTime: 0, endTime: 4, textEn: "The streets are so busy today." },
        { startTime: 4, endTime: 9, textEn: "I walk past small coffee shops." },
      ],
    });
    expect(slowVlogClass.category).toBe("Communication");
    expect(slowVlogClass.level).toBe("Easy");

    expect(sanitizeMyVideoQueryId("XFYhwRAKuQc")).toBe("XFYhwRAKuQc");
    expect(sanitizeMyVideoQueryId("https://youtu.be/XFYhwRAKuQc")).toBe("XFYhwRAKuQc");
    expect(sanitizeMyVideoQueryId("../bad/path")).toBeNull();
    expect(buildMyVideoWatchUrl("XFYhwRAKuQc")).toBe("/myvideo/watch?v=XFYhwRAKuQc");

    syncBrowserMyVideoUrl("XFYhwRAKuQc", "push");
    expect(`${window.location.pathname}${window.location.search}`).toBe(
      "/myvideo/watch?v=XFYhwRAKuQc"
    );
    window.history.replaceState(null, "", "/");
  });
});
