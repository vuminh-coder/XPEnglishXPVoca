"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { YouTubeVideoItem, extractYouTubeStartTimestamp } from "@/stores/videoStore";
import { calculateCharacterWeightedWordIndex } from "@/features/listening/services/youtubeSubtitleParser";

/**
 * Audio Anticipation Lead Time in seconds (400ms / 0.4s).
 * In pedagogical video language learning and international caption standards (TED, Netflix),
 * subtitles lead audio onset by 400ms (0.4s) so learners perceive text right as sound begins,
 * canceling out YouTube iframe postMessage transmission latency and human cognitive reading delay.
 */
export const SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC = 0.400;

const ALLOWED_YT_ORIGINS = new Set([
  "https://www.youtube.com",
  "https://www.youtube-nocookie.com",
  "https://youtube.com",
]);

export interface UseYouTubePlayerSyncProps {
  activeVideo: YouTubeVideoItem | null;
  currentSubIndex?: number;
  initialSyncOffset?: number;
  onSyncOffsetChange?: (offsetSec: number) => void;
  onSubIndexChange?: (index: number) => void;
  onNewSubtitleCaptured?: (rawItem: any) => void;
  addToast: (toast: { type: "info" | "success" | "warning" | "error"; title: string; message: string }) => void;
}

export function useYouTubePlayerSync({
  activeVideo,
  currentSubIndex,
  initialSyncOffset = 0,
  onSyncOffsetChange,
  onSubIndexChange,
  onNewSubtitleCaptured,
  addToast,
}: UseYouTubePlayerSyncProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const ytPlayerTimeRef = useRef<number>(0);
  const currentTimeRef = useRef<number>(0);
  const ytPlayerStateRef = useRef<number>(-1);
  const ytTimeLastUpdatedRef = useRef<number>(-1);
  const ytListenerRegisteredRef = useRef<boolean>(false);
  const lastSeekTimestampRef = useRef<number>(0);
  const targetSeekTimeRef = useRef<number>(-1);
  const lastAppliedSpeedRef = useRef<number>(1.0);
  const keepaliveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Callback refs to avoid stale closures in sync loop
  const onSubIndexChangeRef = useRef(onSubIndexChange);
  const onNewSubtitleCapturedRef = useRef(onNewSubtitleCaptured);
  const currentSubIndexRef = useRef(currentSubIndex);
  useEffect(() => {
    onSubIndexChangeRef.current = onSubIndexChange;
    onNewSubtitleCapturedRef.current = onNewSubtitleCaptured;
    currentSubIndexRef.current = currentSubIndex;
  });

  // Playback States
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoopingSentence, setIsLoopingSentence] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [activeSubIndex, setActiveSubIndex] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(0);
  const [isCueSpeaking, setIsCueSpeaking] = useState<boolean>(false);
  const [loadedChunkCount, setLoadedChunkCount] = useState<number>(1);
  const [subtitleSyncOffset, setSubtitleSyncOffsetState] = useState<number>(initialSyncOffset);

  // Refs for real-time sync loop — consolidated single effect to sync all refs
  const subtitleSyncOffsetRef = useRef(subtitleSyncOffset);
  const activeSubIndexRef = useRef(activeSubIndex);
  const isPlayingRef = useRef(isPlaying);
  const playbackSpeedRef = useRef(playbackSpeed);
  const loadedChunkCountRef = useRef(loadedChunkCount);

  useEffect(() => {
    subtitleSyncOffsetRef.current = subtitleSyncOffset;
    activeSubIndexRef.current = activeSubIndex;
    isPlayingRef.current = isPlaying;
    playbackSpeedRef.current = playbackSpeed;
    loadedChunkCountRef.current = loadedChunkCount;
  });

  // Load persisted per-video sync offset whenever active video changes
  useEffect(() => {
    const normalized = Math.max(-5, Math.min(5, Math.round((initialSyncOffset || 0) * 10) / 10));
    subtitleSyncOffsetRef.current = normalized;
    setSubtitleSyncOffsetState(normalized);
  }, [activeVideo?.id, initialSyncOffset]);

  const setSubtitleSyncOffset = useCallback(
    (nextValue: number) => {
      const clamped = Math.max(-5, Math.min(5, Math.round(nextValue * 10) / 10));
      subtitleSyncOffsetRef.current = clamped;
      setSubtitleSyncOffsetState(clamped);
      onSyncOffsetChange?.(clamped);
    },
    [onSyncOffsetChange]
  );

  // YouTube PostMessage command & widget handshake helpers
  const sendYtCommand = useCallback((func: string, args: any[] = []) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "https://www.youtube.com"
      );
    }
  }, []);

  const sendListeningPing = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
        "https://www.youtube.com"
      );
    } catch {}
  }, []);

  const startListeningKeepalive = useCallback(() => {
    if (keepaliveTimerRef.current) {
      clearInterval(keepaliveTimerRef.current);
      keepaliveTimerRef.current = null;
    }
    if (!iframeRef.current || !activeVideo?.id) return;

    sendListeningPing();
    keepaliveTimerRef.current = setInterval(() => {
      if (ytListenerRegisteredRef.current) {
        if (keepaliveTimerRef.current) {
          clearInterval(keepaliveTimerRef.current);
          keepaliveTimerRef.current = null;
        }
        return;
      }
      sendListeningPing();
    }, 300);
  }, [activeVideo?.id, sendListeningPing]);

  const handleIframeReady = useCallback(() => {
    ytListenerRegisteredRef.current = false;
    startListeningKeepalive();
  }, [startListeningKeepalive]);

  // Reset timeline & re-apply handshake cleanly whenever active video switches
  useEffect(() => {
    const startSec = activeVideo?.youtubeUrl
      ? extractYouTubeStartTimestamp(activeVideo.youtubeUrl)
      : 0;
    lastAppliedSpeedRef.current = 1.0;
    ytListenerRegisteredRef.current = false;
    ytPlayerTimeRef.current = startSec;
    currentTimeRef.current = startSec;
    ytPlayerStateRef.current = -1;
    ytTimeLastUpdatedRef.current = -1;
    targetSeekTimeRef.current = -1;
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCurrentTime(startSec);
  }, [activeVideo?.id, activeVideo?.youtubeUrl]);

  const flushInterpolatedTime = useCallback((now: number) => {
    const isActivelyAdvancing =
      isPlayingRef.current &&
      ytPlayerStateRef.current !== 2 &&
      ytPlayerStateRef.current !== 0 &&
      ytPlayerStateRef.current !== 3;
    if (isActivelyAdvancing && ytTimeLastUpdatedRef.current >= 0) {
      const elapsedSec = Math.min(
        6.0,
        ((now - ytTimeLastUpdatedRef.current) / 1000) * playbackSpeedRef.current
      );
      ytPlayerTimeRef.current = Math.max(
        0,
        parseFloat((ytPlayerTimeRef.current + Math.max(0, elapsedSec)).toFixed(3))
      );
      currentTimeRef.current = ytPlayerTimeRef.current;
    }
    ytTimeLastUpdatedRef.current = now;
  }, []);

  const jumpToSubtitleIndex = useCallback(
    (index: number) => {
      if (!activeVideo || !activeVideo.subtitles[index]) return;
      const targetSub = activeVideo.subtitles[index];
      setActiveSubIndex(index);
      onSubIndexChangeRef.current?.(index);

      currentTimeRef.current = targetSub.startTime;
      setCurrentTime(targetSub.startTime);
      ytPlayerTimeRef.current = targetSub.startTime;
      ytTimeLastUpdatedRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();
      lastSeekTimestampRef.current = Date.now();
      targetSeekTimeRef.current = targetSub.startTime;

      if (!ytListenerRegisteredRef.current) {
        sendListeningPing();
      }
      sendYtCommand("seekTo", [targetSub.startTime, true]);
      sendYtCommand("playVideo");
      if (playbackSpeedRef.current !== 1.0) {
        sendYtCommand("setPlaybackRate", [playbackSpeedRef.current]);
      }
      ytPlayerStateRef.current = 1;
      isPlayingRef.current = true;
      setIsPlaying(true);
    },
    [activeVideo, sendYtCommand, sendListeningPing]
  );

  const jumpToRandomSubtitle = useCallback(() => {
    if (!activeVideo || activeVideo.subtitles.length === 0) return;
    const randomIndex = Math.floor(Math.random() * activeVideo.subtitles.length);
    jumpToSubtitleIndex(randomIndex);
    addToast({
      type: "info",
      title: "Phát ngẫu nhiên (Shuffle)",
      message: `Chuyển tới câu thoại #${randomIndex + 1}.`,
    });
  }, [activeVideo, jumpToSubtitleIndex, addToast]);

  const togglePlayPause = useCallback(() => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (isPlayingRef.current) {
      flushInterpolatedTime(now);
      setCurrentTime(ytPlayerTimeRef.current);
      sendYtCommand("pauseVideo");
      ytPlayerStateRef.current = 2;
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      if (!ytListenerRegisteredRef.current) {
        sendListeningPing();
      }
      sendYtCommand("playVideo");
      if (playbackSpeedRef.current !== 1.0) {
        sendYtCommand("setPlaybackRate", [playbackSpeedRef.current]);
      }
      ytPlayerStateRef.current = 1;
      isPlayingRef.current = true;
      setIsPlaying(true);
      ytTimeLastUpdatedRef.current = now;
    }
  }, [sendYtCommand, sendListeningPing, flushInterpolatedTime]);

  const pauseVideo = useCallback(() => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    flushInterpolatedTime(now);
    setCurrentTime(ytPlayerTimeRef.current);
    sendYtCommand("pauseVideo");
    ytPlayerStateRef.current = 2;
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [sendYtCommand, flushInterpolatedTime]);

  const changePlaybackSpeed = useCallback(
    (speed: number) => {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      flushInterpolatedTime(now);
      playbackSpeedRef.current = speed;
      lastAppliedSpeedRef.current = speed;
      setPlaybackSpeed(speed);
      sendYtCommand("setPlaybackRate", [speed]);
      addToast({
        type: "info",
        title: `Tốc độ phát: ${speed}x`,
        message: "",
      });
    },
    [sendYtCommand, addToast, flushInterpolatedTime]
  );

  const toggleLoopSentence = useCallback(() => {
    setIsLoopingSentence((prev) => {
      const next = !prev;
      addToast({
        type: "info",
        title: next ? "Đã bật lặp câu" : "Đã tắt lặp câu",
        message: next ? "Lặp lại câu hiện tại." : "Phát video bình thường.",
      });
      return next;
    });
  }, [addToast]);

  const resetPlayerSync = useCallback(() => {
    setActiveSubIndex(0);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    ytPlayerTimeRef.current = 0;
    ytPlayerStateRef.current = -1;
    ytTimeLastUpdatedRef.current = -1;
    setActiveWordIndex(0);
    setLoadedChunkCount(1);
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, []);

  // YouTube postMessage handshake & state listener with origin & source validation
  useEffect(() => {
    const parseYtState = (val: any): number | null => {
      if (typeof val === "number" && Number.isFinite(val)) return val;
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (trimmed !== "" && !isNaN(Number(trimmed))) return Number(trimmed);
      }
      if (val && typeof val === "object") {
        if (typeof val.playerState === "number" && Number.isFinite(val.playerState)) {
          return val.playerState;
        }
        if (typeof val.playerState === "string") {
          const trimmed = val.playerState.trim();
          if (trimmed !== "" && !isNaN(Number(trimmed))) return Number(trimmed);
        }
      }
      return null;
    };

    const handleYTMessage = (event: MessageEvent) => {
      if (event.origin && !ALLOWED_YT_ORIGINS.has(event.origin)) return;
      if (
        iframeRef.current?.contentWindow &&
        event.source &&
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();

        if (data?.event === "onReady") {
          ytListenerRegisteredRef.current = true;
          if (targetSeekTimeRef.current >= 0) {
            sendYtCommand("seekTo", [targetSeekTimeRef.current, true]);
          }
          if (isPlayingRef.current) {
            sendYtCommand("playVideo");
            if (playbackSpeedRef.current !== 1.0) {
              lastAppliedSpeedRef.current = playbackSpeedRef.current;
              sendYtCommand("setPlaybackRate", [playbackSpeedRef.current]);
            }
          }
        }

        const state = parseYtState(data?.info) ?? parseYtState(data);
        if (state !== null) {
          if (state === 1) {
            ytPlayerStateRef.current = 1;
            isPlayingRef.current = true;
            setIsPlaying(true);
            ytTimeLastUpdatedRef.current = now;
            if (playbackSpeedRef.current !== lastAppliedSpeedRef.current) {
              lastAppliedSpeedRef.current = playbackSpeedRef.current;
              sendYtCommand("setPlaybackRate", [playbackSpeedRef.current]);
            }
          } else if (state === 2 || state === 0) {
            flushInterpolatedTime(now);
            ytPlayerStateRef.current = state;
            isPlayingRef.current = false;
            setIsPlaying(false);
            setCurrentTime(ytPlayerTimeRef.current);
          } else if (state === 3) {
            flushInterpolatedTime(now);
            ytPlayerStateRef.current = 3;
          } else {
            ytPlayerStateRef.current = state;
          }
        }

        const isDelivery = data?.event === "infoDelivery" || data?.event === "initialDelivery";
        if (isDelivery && data?.info) {
          if (typeof data.info.currentTime === "number" && Number.isFinite(data.info.currentTime)) {
            const incomingTime = data.info.currentTime;
            const isRecentSeek = Date.now() - lastSeekTimestampRef.current < 800;

            if (
              isRecentSeek &&
              targetSeekTimeRef.current >= 0 &&
              Math.abs(incomingTime - targetSeekTimeRef.current) > 2.0
            ) {
              return;
            }

            if (
              incomingTime > 0 &&
              incomingTime > ytPlayerTimeRef.current + 0.05 &&
              ytPlayerStateRef.current !== 2 &&
              ytPlayerStateRef.current !== 0
            ) {
              if (!isPlayingRef.current) {
                isPlayingRef.current = true;
                setIsPlaying(true);
              }
            }

            ytPlayerTimeRef.current = incomingTime;
            currentTimeRef.current = incomingTime;
            ytTimeLastUpdatedRef.current = now;
            ytListenerRegisteredRef.current = true;
          }
        }
      } catch {}
    };

    window.addEventListener("message", handleYTMessage);
    return () => window.removeEventListener("message", handleYTMessage);
  }, [sendYtCommand, flushInterpolatedTime]);

  // Register YouTube listener with keepalive handshake whenever activeVideo or mounted iframe becomes ready
  useEffect(() => {
    if (!activeVideo?.id) return;
    if (iframeRef.current) {
      startListeningKeepalive();
    }
    return () => {
      if (keepaliveTimerRef.current) {
        clearInterval(keepaliveTimerRef.current);
        keepaliveTimerRef.current = null;
      }
    };
  }, [activeVideo?.id, startListeningKeepalive]);

  // Real-time synchronization loop without 28.6Hz React full-page currentTime re-render storms
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const subs = activeVideo?.subtitles || [];

    if (activeVideo && subs.length > 0) {
      let prevIsSpeaking = false;
      let prevWordIdx = -1;

      timer = setInterval(() => {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        const realTime = ytPlayerTimeRef.current;
        const timeSinceUpdateMs = ytTimeLastUpdatedRef.current >= 0 ? now - ytTimeLastUpdatedRef.current : 0;
        const currentSpeed = playbackSpeedRef.current;

        // Do NOT dead-reckon during Buffering (3), Paused (2), or Ended (0)
        const isPlayingActive =
          isPlayingRef.current &&
          ytPlayerStateRef.current !== 2 &&
          ytPlayerStateRef.current !== 0 &&
          ytPlayerStateRef.current !== 3;

        let nextTime = Math.max(0, realTime);
        if (isPlayingActive && ytTimeLastUpdatedRef.current >= 0) {
          const elapsedSec = Math.min(6.0, Math.max(0, (timeSinceUpdateMs / 1000) * currentSpeed));
          nextTime = parseFloat((realTime + elapsedSec).toFixed(3));
        }

        // 1. Sentence loop runs against real audio `nextTime` BEFORE +400ms lookahead can advance activeSubIndex
        const liveCurrentSub = currentSubIndexRef.current;
        const targetLoopIdx =
          typeof liveCurrentSub === "number" && liveCurrentSub >= 0
            ? liveCurrentSub
            : activeSubIndexRef.current;
        const loopCue = subs[targetLoopIdx];

        if (isLoopingSentence && loopCue) {
          const loopEndThreshold = Math.max(loopCue.startTime + 0.25, loopCue.endTime - 0.1);
          if (nextTime >= loopEndThreshold && nextTime <= loopCue.endTime + 1.5) {
            sendYtCommand("seekTo", [loopCue.startTime, true]);
            nextTime = loopCue.startTime;
            ytPlayerTimeRef.current = loopCue.startTime;
            ytTimeLastUpdatedRef.current = now;
            lastSeekTimestampRef.current = Date.now();
            targetSeekTimeRef.current = loopCue.startTime;
          }
        }

        currentTimeRef.current = nextTime;

        const effectiveTime = Math.max(
          0,
          parseFloat(
            (nextTime + SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC + subtitleSyncOffsetRef.current).toFixed(3)
          )
        );
        const karaokeTime = Math.max(
          0,
          parseFloat((nextTime + 0.08 + subtitleSyncOffsetRef.current).toFixed(3))
        );

        let matchedIdx = -1;
        let isSpeakingNow = false;

        if (isLoopingSentence && loopCue && nextTime <= loopCue.endTime + 1.5) {
          // Lock subtitle index on loopCue during sentence repeat
          matchedIdx = targetLoopIdx;
          isSpeakingNow =
            karaokeTime >= loopCue.startTime - 0.05 && karaokeTime <= loopCue.endTime + 0.15;
        } else {
          // Binary search O(log n) using +400ms lookahead
          let lo = 0;
          let hi = subs.length - 1;

          while (lo <= hi) {
            const mid = (lo + hi) >>> 1;
            if (effectiveTime >= subs[mid].startTime && effectiveTime < subs[mid].endTime) {
              matchedIdx = mid;
              isSpeakingNow = true;
              break;
            }
            if (effectiveTime < subs[mid].startTime) {
              hi = mid - 1;
            } else {
              lo = mid + 1;
            }
          }

          if (matchedIdx === -1) {
            const prevCue = lo > 0 ? subs[lo - 1] : null;
            const nextCue = lo < subs.length ? subs[lo] : null;

            if (prevCue && effectiveTime - prevCue.endTime < 0.2) {
              matchedIdx = lo - 1;
              isSpeakingNow = true;
            } else if (nextCue && nextCue.startTime - effectiveTime < 0.25) {
              matchedIdx = lo;
              isSpeakingNow = false;
            } else if (subs.length > 0 && effectiveTime < subs[0].startTime) {
              matchedIdx = 0;
              isSpeakingNow = false;
            } else if (prevCue) {
              matchedIdx = lo - 1;
              isSpeakingNow = false;
            } else if (lo < subs.length && lo >= 0) {
              matchedIdx = lo;
              isSpeakingNow = false;
            }
          }
        }

        if (isSpeakingNow !== prevIsSpeaking) {
          setIsCueSpeaking(isSpeakingNow);
          prevIsSpeaking = isSpeakingNow;
        }

        const currentSubIdx = activeSubIndexRef.current;
        if (matchedIdx !== -1 && matchedIdx !== currentSubIdx) {
          setActiveSubIndex(matchedIdx);
          onSubIndexChangeRef.current?.(matchedIdx);
        }

        // Ensure currentSubIdx stays visible inside chunked window
        const visibleLimit = loadedChunkCountRef.current * 40;
        if (matchedIdx >= visibleLimit) {
          const neededChunks = Math.ceil((matchedIdx + 1) / 40);
          setLoadedChunkCount(neededChunks);
        }

        // Word-level karaoke highlighting synchronized cleanly with real audio (`karaokeTime`)
        const targetSub = subs[matchedIdx !== -1 ? matchedIdx : currentSubIdx];
        let newWordIdx = -1;
        if (targetSub && isSpeakingNow) {
          if (targetSub.wordTimings && targetSub.wordTimings.length > 0) {
            for (let w = 0; w < targetSub.wordTimings.length; w++) {
              const wt = targetSub.wordTimings[w];
              if (karaokeTime >= wt.start && karaokeTime <= wt.end) {
                newWordIdx = w;
                break;
              }
              if (karaokeTime > wt.end) {
                newWordIdx = w;
              }
            }
            if (newWordIdx < 0) newWordIdx = 0;
          } else if (karaokeTime >= targetSub.startTime && karaokeTime <= targetSub.endTime) {
            const duration = Math.max(0.4, targetSub.endTime - targetSub.startTime);
            const elapsed = Math.max(0, Math.min(duration, karaokeTime - targetSub.startTime));
            newWordIdx = calculateCharacterWeightedWordIndex(targetSub.textEn, elapsed, duration);
          } else if (effectiveTime >= targetSub.startTime && karaokeTime < targetSub.startTime) {
            newWordIdx = 0;
          }
        } else if (targetSub && !isSpeakingNow && karaokeTime >= targetSub.endTime) {
          newWordIdx = targetSub.textEn.split(/\s+/).filter(Boolean).length;
        }

        if (newWordIdx !== prevWordIdx) {
          setActiveWordIndex(newWordIdx);
          prevWordIdx = newWordIdx;
        }
      }, 35);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeVideo?.id, activeVideo?.subtitles, isLoopingSentence, sendYtCommand]);

  return {
    iframeRef,
    handleIframeReady,
    isPlaying,
    setIsPlaying,
    isLoopingSentence,
    setIsLoopingSentence,
    toggleLoopSentence,
    playbackSpeed,
    setPlaybackSpeed,
    changePlaybackSpeed,
    activeSubIndex,
    setActiveSubIndex,
    currentTime,
    setCurrentTime,
    getCurrentTime: () => currentTimeRef.current,
    activeWordIndex,
    setActiveWordIndex,
    isCueSpeaking,
    loadedChunkCount,
    setLoadedChunkCount,
    subtitleSyncOffset,
    setSubtitleSyncOffset,
    sendYtCommand,
    togglePlayPause,
    pauseVideo,
    jumpToSubtitleIndex,
    jumpToRandomSubtitle,
    resetPlayerSync,
  };
}
