/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useYouTubePlayerSync,
  SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC,
} from "@/features/myvideo/hooks/useYouTubePlayerSync";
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
});
