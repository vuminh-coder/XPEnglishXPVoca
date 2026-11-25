// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { VideoCinemaFrame } from "@/features/listening/components/VideoCinemaFrame";

interface MockPlayerControl {
  currentTime: number;
  paused: boolean;
  rate: number;
  seekCalls: Array<[number, boolean]>;
  pauseCalls: number;
  playCalls: number;
  triggerReady: () => void;
  triggerState: (state: number) => void;
}

function setupMockYouTubePlayer(): MockPlayerControl {
  const ctrl: MockPlayerControl = {
    currentTime: 0,
    paused: true,
    rate: 1,
    seekCalls: [],
    pauseCalls: 0,
    playCalls: 0,
    triggerReady: () => {},
    triggerState: () => {},
  };

  class MockYTPlayer {
    constructor(_elId: string, config: any) {
      const api = {
        getCurrentTime: () => ctrl.currentTime,
        seekTo: (t: number, allowAhead: boolean) => {
          ctrl.currentTime = t;
          ctrl.seekCalls.push([t, allowAhead]);
        },
        playVideo: () => {
          ctrl.paused = false;
          ctrl.playCalls++;
        },
        pauseVideo: () => {
          ctrl.paused = true;
          ctrl.pauseCalls++;
        },
        setPlaybackRate: (r: number) => {
          ctrl.rate = r;
        },
        setVolume: () => {},
        destroy: () => {},
      };
      Object.assign(this, api);
      ctrl.triggerReady = () => config?.events?.onReady?.({ target: this });
      ctrl.triggerState = (data: number) => config?.events?.onStateChange?.({ data, target: this });
      // Auto-ready synchronously on next microtask
      Promise.resolve().then(() => ctrl.triggerReady());
    }
  }

  (window as any).YT = { Player: MockYTPlayer };
  return ctrl;
}

describe("Tier 4: VideoCinemaFrame High-Precision Boundary Stop, Speed Scaling & Repeat Loop", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    delete (window as any).YT;
    vi.restoreAllMocks();
  });

  it("hard-clamps playback before nextSentenceStartTime - 0.025 across 0.75x, 1x, 1.25x, and 1.5x speeds", async () => {
    for (const speed of [0.75, 1, 1.25, 1.5]) {
      const ctrl = setupMockYouTubePlayer();
      const onSentenceEnded = vi.fn();
      const onPlaybackTimeUpdate = vi.fn();

      const { unmount } = render(
        <VideoCinemaFrame
          sourceUrlOrId="https://www.youtube.com/watch?v=AS47hWRO0bw"
          currentSentence={{ startTime: 318.38, endTime: 320.14, text: "I love The Smiths." }}
          nextSentenceStartTime={320.26}
          isPlaying={true}
          playbackSpeed={speed}
          segmentIndex={34}
          totalSegments={62}
          duration={1.76}
          onSentenceEnded={onSentenceEnded}
          onPlaybackTimeUpdate={onPlaybackTimeUpdate}
        />
      );

      // Wait for mock YT.Player ready microtask
      await act(async () => {
        await Promise.resolve();
      });

      expect(ctrl.rate).toBe(speed);
      expect(ctrl.seekCalls[0]?.[0]).toBe(318.38);

      // Mid-sentence playback should NOT trigger boundary end
      ctrl.currentTime = 319.5;
      await act(async () => {
        vi.advanceTimersByTime(66);
      });
      expect(onSentenceEnded).not.toHaveBeenCalled();

      // Advance to stopThreshold (min(320.18, 320.235) = 320.18): triggers before nextSentenceStartTime 320.26
      ctrl.currentTime = 320.175;
      await act(async () => {
        vi.advanceTimersByTime(66);
      });

      expect(ctrl.pauseCalls).toBeGreaterThanOrEqual(1);
      expect(ctrl.paused).toBe(true);
      expect(onSentenceEnded).toHaveBeenCalledTimes(1);
      // Must never reach next sentence onset 320.26
      expect(ctrl.currentTime).toBeLessThan(320.26);

      unmount();
    }
  });

  it("loops cleanly inside Loop Sentence mode (Lặp lại câu) without triggering onSentenceEnded", async () => {
    const ctrl = setupMockYouTubePlayer();
    const onSentenceEnded = vi.fn();

    render(
      <VideoCinemaFrame
        sourceUrlOrId="tybKnGZRwcU"
        currentSentence={{ startTime: 10.0, endTime: 12.5, text: "Hello there." }}
        nextSentenceStartTime={12.62}
        isPlaying={true}
        playbackSpeed={1}
        segmentIndex={1}
        totalSegments={57}
        duration={2.5}
        onSentenceEnded={onSentenceEnded}
      />
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Enable Loop Sentence mode
    const loopBtn = screen.getByTitle("Bật lặp lại câu này tự động");
    fireEvent.click(loopBtn);
    expect(screen.getByTitle("Đang bật lặp lại câu này (A-B Loop)")).toBeInTheDocument();

    const initialSeekCount = ctrl.seekCalls.length;
    ctrl.currentTime = 12.55;
    await act(async () => {
      vi.advanceTimersByTime(420);
    });

    // Must loop back to 10.0 without advancing to next sentence
    expect(onSentenceEnded).not.toHaveBeenCalled();
    expect(ctrl.seekCalls.length).toBeGreaterThan(initialSeekCount);
    expect(ctrl.seekCalls[ctrl.seekCalls.length - 1][0]).toBe(10.0);
    expect(ctrl.paused).toBe(false);
  });

  it("seeks cleanly on segment jumps and never leaks previous segment intervals", async () => {
    const ctrl = setupMockYouTubePlayer();
    const onSentenceEnded = vi.fn();

    const { rerender } = render(
      <VideoCinemaFrame
        sourceUrlOrId="Fez57g8jMNM"
        currentSentence={{ startTime: 2.68, endTime: 11.42, text: "Seg 1" }}
        nextSentenceStartTime={11.54}
        isPlaying={false}
        segmentIndex={0}
        totalSegments={69}
        duration={8.74}
        onSentenceEnded={onSentenceEnded}
      />
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(ctrl.seekCalls[ctrl.seekCalls.length - 1][0]).toBe(2.68);

    // Jump to segment #20
    rerender(
      <VideoCinemaFrame
        sourceUrlOrId="Fez57g8jMNM"
        currentSentence={{ startTime: 120.5, endTime: 125.0, text: "Seg 20" }}
        nextSentenceStartTime={125.12}
        isPlaying={false}
        segmentIndex={19}
        totalSegments={69}
        duration={4.5}
        onSentenceEnded={onSentenceEnded}
      />
    );

    expect(ctrl.seekCalls[ctrl.seekCalls.length - 1][0]).toBe(120.5);
    expect(onSentenceEnded).not.toHaveBeenCalled();
  });
});
