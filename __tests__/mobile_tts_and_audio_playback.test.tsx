// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { NextRequest } from "next/server";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
}

describe("Mobile Chrome & Cross-Browser Audio Playback Architecture", () => {
  const originalUserAgent = navigator.userAgent;

  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
  });

  afterEach(async () => {
    cleanup();
    vi.useRealTimers();
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
    delete (window as any).speechSynthesis;
    delete (window as any).SpeechSynthesisUtterance;
    delete (window as any).AudioContext;
    delete (window as any).YT;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("plays MP3 synchronously inside tap on Mobile Chrome without setTimeout or silent WebSpeech", async () => {
    vi.resetModules();

    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
      configurable: true,
    });

    const createdAudios: any[] = [];
    class MockAudio {
      src = "";
      muted = false;
      volume = 1;
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preload = "auto";
      paused = true;
      currentTime = 0;
      duration = 4;
      error: any = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeupdate: (() => void) | null = null;
      onplaying: (() => void) | null = null;
      onloadedmetadata: (() => void) | null = null;
      setAttribute = vi.fn();
      getAttribute = (attr: string) => (attr === "src" ? this.src : null);
      play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      pause = vi.fn(() => {
        this.paused = true;
      });
      constructor() {
        createdAudios.push(this);
      }
    }
    vi.stubGlobal("Audio", MockAudio);

    const speakMock = vi.fn();
    (window as any).speechSynthesis = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => [{ name: "Google US English", lang: "en-US", localService: false }],
      speak: speakMock,
      cancel: vi.fn(),
      resume: vi.fn(),
    };

    const { speakLessonText, stopTTS } = await import("@/shared/utils/ttsEngine");
    const { getSharedPlaybackAudio } = await import("@/shared/utils/mobileAudio");

    const wordIndices: number[] = [];
    const onEnd = vi.fn();

    // Call synchronously inside simulated tap
    speakLessonText("Hello world how are you today", {
      accent: "en-US",
      rate: 1.25,
      volume: 0.9,
      onWordBoundary: (_charIdx, wordIdx) => wordIndices.push(wordIdx),
      onEnd,
    });

    // Mobile Chrome must bypass flaky WebSpeech completely and trigger Audio.play() synchronously!
    expect(speakMock).not.toHaveBeenCalled();
    expect(createdAudios.length).toBe(1);

    const shared = getSharedPlaybackAudio() as unknown as MockAudio;
    expect(shared.play).toHaveBeenCalledTimes(1);
    expect(shared.src).toContain("/api/tts?text=");
    expect(shared.src).toContain("lang=en-US");
    expect(shared.playbackRate).toBe(1.25);
    expect(shared.volume).toBe(0.9);
    expect(shared.muted).toBe(false);

    // Simulate MP3 playback progress for karaoke word highlighting
    shared.currentTime = 2.0;
    shared.ontimeupdate?.();
    expect(wordIndices.length).toBeGreaterThan(0);

    // Complete sentence
    shared.onended?.();
    expect(onEnd).toHaveBeenCalledTimes(1);

    // Subsequent sentence reuses the exact same singleton <audio> element
    speakLessonText("Second sentence", { accent: "en-GB" });
    expect(createdAudios.length).toBe(1);
    expect(shared.play).toHaveBeenCalledTimes(2);
    expect(shared.src).toContain("lang=en-GB");

    stopTTS();
  });

  it("recovers with unlocked Web Audio API when HTMLAudioElement.play() rejects (NotAllowedError)", async () => {
    vi.resetModules();

    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1",
      configurable: true,
    });

    const sourceStartMock = vi.fn();
    const connectMock = vi.fn();
    let createdSource: any = null;

    class MockAudioContext {
      state = "running";
      currentTime = 0;
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createBuffer = vi.fn(() => ({}));
      createBufferSource = vi.fn(() => {
        createdSource = {
          buffer: null,
          playbackRate: { value: 1 },
          connect: connectMock,
          start: sourceStartMock,
          stop: vi.fn(),
          disconnect: vi.fn(),
          onended: null as (() => void) | null,
        };
        return createdSource;
      });
      createGain = vi.fn(() => ({
        gain: { value: 1 },
        connect: connectMock,
      }));
      decodeAudioData = vi.fn().mockResolvedValue({ duration: 1.5 });
    }
    vi.stubGlobal("AudioContext", MockAudioContext);

    class BlockedAudio {
      src = "";
      muted = false;
      volume = 1;
      playbackRate = 1;
      defaultPlaybackRate = 1;
      paused = true;
      error: any = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeupdate: (() => void) | null = null;
      onplaying: (() => void) | null = null;
      onloadedmetadata: (() => void) | null = null;
      setAttribute = vi.fn();
      getAttribute = () => this.src;
      pause = vi.fn();
      play = vi.fn(() => Promise.reject(new DOMException("Blocked", "NotAllowedError")));
    }
    vi.stubGlobal("Audio", BlockedAudio);

    const mp3Bytes = new Uint8Array([0xff, 0xfb, 0x90, 0x00]).buffer;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: async () => mp3Bytes,
      })
    );

    const { speakLessonText, stopTTS } = await import("@/shared/utils/ttsEngine");
    const onEnd = vi.fn();
    const onError = vi.fn();

    speakLessonText("Fallback web audio test", {
      rate: 0.75,
      volume: 0.85,
      onEnd,
      onError,
    });

    // Wait for async Web Audio fallback promise microtasks
    await new Promise((r) => setTimeout(r, 25));

    expect(sourceStartMock).toHaveBeenCalledWith(0);
    expect(createdSource?.playbackRate.value).toBe(0.75);
    expect(onError).not.toHaveBeenCalled();

    createdSource?.onended?.();
    expect(onEnd).toHaveBeenCalledTimes(1);

    stopTTS();
  });

  it("switches Desktop silent WebSpeech (no onstart) to /api/tts MP3 instead of faking completion", async () => {
    vi.resetModules();
    vi.useFakeTimers();

    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      configurable: true,
    });
    Object.defineProperty(window, "innerWidth", { value: 1280, configurable: true });

    const audioPlayMock = vi.fn(() => Promise.resolve());
    class DesktopAudio {
      src = "";
      muted = false;
      volume = 1;
      playbackRate = 1;
      defaultPlaybackRate = 1;
      paused = true;
      error: any = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeupdate: (() => void) | null = null;
      onplaying: (() => void) | null = null;
      onloadedmetadata: (() => void) | null = null;
      setAttribute = vi.fn();
      getAttribute = () => this.src;
      pause = vi.fn();
      play = audioPlayMock;
    }
    vi.stubGlobal("Audio", DesktopAudio);

    (window as any).SpeechSynthesisUtterance = class {
      text: string;
      constructor(t: string) {
        this.text = t;
      }
    };
    (window as any).speechSynthesis = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => [{ name: "Google US English", lang: "en-US", localService: false }],
      speak: vi.fn(), // Deliberately never triggers onstart or onerror (silent desktop voice bug)
      cancel: vi.fn(),
      resume: vi.fn(),
    };

    const { speakLessonText, stopTTS } = await import("@/shared/utils/ttsEngine");
    const onEnd = vi.fn();

    speakLessonText("Desktop silent fallback check", { onEnd });

    // Before timeout, MP3 hasn't taken over yet and onEnd must NOT be called falsely
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(onEnd).not.toHaveBeenCalled();

    // After SPEECH_START_TIMEOUT_MS (850ms), silent utterance is canceled and MP3 plays
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    expect(audioPlayMock).toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();

    stopTTS();
  });

  it("supports HTTP 206 Partial Content Byte-Range responses in /api/tts for Mobile WebKit & Chrome", async () => {
    const sampleMp3 = new Uint8Array([10, 20, 30, 40, 50, 60, 70, 80]).buffer;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: async () => sampleMp3,
      })
    );

    const { GET } = await import("@/app/api/tts/route");

    const rangeReq = new NextRequest("http://localhost:3000/api/tts?text=Range+probe&lang=en-US", {
      headers: { range: "bytes=0-1" },
    });
    const rangeRes = await GET(rangeReq);

    expect(rangeRes.status).toBe(206);
    expect(rangeRes.headers.get("Content-Range")).toBe("bytes 0-1/8");
    expect(rangeRes.headers.get("Content-Length")).toBe("2");
    expect(rangeRes.headers.get("Accept-Ranges")).toBe("bytes");
    expect(rangeRes.headers.get("Content-Type")).toBe("audio/mpeg");

    const fullReq = new NextRequest("http://localhost:3000/api/tts?text=Range+probe&lang=en-US");
    const fullRes = await GET(fullReq);
    expect(fullRes.status).toBe(200);
    expect(fullRes.headers.get("Content-Length")).toBe("8");
    expect(fullRes.headers.get("X-Cache")).toBe("HIT");
  });

  it("unmutes StudioWaveformCard in one click when xp_listening_volume persisted as '0'", async () => {
    localStorage.setItem("xp_listening_volume", "0");
    const { StudioWaveformCard } = await import("@/features/listening/components/StudioWaveformCard");

    const onVolumeChange = vi.fn();
    function Wrapper() {
      const [vol, setVol] = React.useState(0);
      return (
        <StudioWaveformCard
          segmentIndex={0}
          totalSegments={5}
          playbackTime={0}
          duration={5}
          isPlaying={false}
          playbackSpeed={1}
          volume={vol}
          onVolumeChange={(v) => {
            setVol(v);
            onVolumeChange(v);
          }}
          onSpeedChange={vi.fn()}
          onTogglePlay={vi.fn()}
        />
      );
    }

    render(<Wrapper />);
    const muteBtn = screen.getByTitle("Bật âm thanh");
    fireEvent.click(muteBtn);

    expect(onVolumeChange).toHaveBeenCalledWith(0.8);
    expect(screen.getByTitle("Tắt tiếng")).toBeInTheDocument();
  });

  it("calls YT playVideo() synchronously inside VideoCinemaFrame Play button click handler", async () => {
    const playCallsDuringClick: number[] = [];
    const playVideoSpy = vi.fn();

    class MockYTPlayer {
      getCurrentTime = () => 10;
      seekTo = vi.fn();
      playVideo = playVideoSpy;
      pauseVideo = vi.fn();
      setPlaybackRate = vi.fn();
      setVolume = vi.fn();
      destroy = vi.fn();
      constructor(_el: string, config: any) {
        Promise.resolve().then(() => config?.events?.onReady?.({ target: this }));
      }
    }
    (window as any).YT = { Player: MockYTPlayer };

    const { VideoCinemaFrame } = await import("@/features/listening/components/VideoCinemaFrame");

    const handleTogglePlay = vi.fn(() => {
      // Must ALREADY be invoked synchronously before React state commit / useEffect!
      playCallsDuringClick.push(playVideoSpy.mock.calls.length);
    });

    render(
      <VideoCinemaFrame
        sourceUrlOrId="UF8uR6Z6KLc"
        currentSentence={{ startTime: 10, endTime: 14, text: "Test video line." }}
        isPlaying={false}
        onTogglePlay={handleTogglePlay}
      />
    );

    await act(async () => {
      await Promise.resolve();
    });

    const playBtn = screen.getAllByTitle("Phát video (Space)")[0];
    fireEvent.click(playBtn);

    expect(handleTogglePlay).toHaveBeenCalledTimes(1);
    expect(playCallsDuringClick[0]).toBeGreaterThanOrEqual(1);
  });
});
