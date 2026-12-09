"use client";

import React, { useRef, useEffect, useCallback, useState, useId } from "react";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import { getLessonCoverImage } from "@/features/listening/utils/lessonImageMapper";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
  Gauge,
  Repeat,
  Radio,
  AlertCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { Rewind5sIcon, Forward5sIcon } from "@/shared/components/icons/SeekIcons";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

export interface VideoCinemaFrameProps {
  sourceUrlOrId?: string;
  thumbnailUrl?: string;
  title?: string;
  currentSentence?: {
    startTime?: number;
    endTime?: number;
    text?: string;
  } | null;
  /** Start timestamp (sec) of the following segment so playback hard-clamps before next utterance */
  nextSentenceStartTime?: number | null;
  isPlaying?: boolean;
  playbackSpeed?: number;
  volume?: number;
  onVolumeChange?: (vol: number) => void;
  onSentenceEnded?: () => void;
  onPlaybackTimeUpdate?: (seconds: number) => void;
  className?: string;

  // Integrated controls matching StudioWaveformCard
  segmentIndex?: number;
  totalSegments?: number;
  playbackTime?: number;
  duration?: number;
  onTogglePlay?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onRewind5s?: () => void;
  onForward5s?: () => void;
  onSeek?: (seconds: number) => void;
  onSpeedChange?: (speed: number) => void;
  isPrevDisabled?: boolean;
  isNextDisabled?: boolean;
  isRecording?: boolean;
  liveAudioEnergy?: number;
  practiceMode?: "dictation" | "shadowing" | "listening";
  viewportVariant?: "studio" | "cinema";
  fallbackNotice?: string;
  onEmbedError?: (errorMessage: string) => void;
  onFallbackToAudio?: () => void;
  /** Optional imperative handle so external tap buttons & keyboard shortcuts keep user gesture and exact seek. */
  videoControlRef?: React.RefObject<{
    syncTogglePlay: (willPlay: boolean, overrideStartTime?: number, overrideEndTime?: number) => void;
    rewind5s?: () => void;
    forward5s?: () => void;
  } | null>;
}

// Global YouTube IFrame API script loader singleton
let ytApiPromise: Promise<any> | null = null;
function ensureYouTubeIframeApi(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existing = document.getElementById("yt-iframe-api-loader");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "yt-iframe-api-loader";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      const firstScript = document.getElementsByTagName("script")[0];
      firstScript?.parentNode?.insertBefore(script, firstScript);
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      resolve(window.YT);
    };

    // Polling backup in case API was already loaded or event fired earlier
    const pollInterval = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(pollInterval);
        resolve(window.YT);
      }
    }, 100);

    setTimeout(() => {
      clearInterval(pollInterval);
      if (window.YT) resolve(window.YT);
    }, 8000);
  });

  return ytApiPromise;
}

export const VideoCinemaFrame: React.FC<VideoCinemaFrameProps> = ({
  sourceUrlOrId,
  thumbnailUrl,
  title = "Video Lesson",
  currentSentence,
  nextSentenceStartTime = null,
  isPlaying = false,
  playbackSpeed = 1,
  volume = 1,
  onVolumeChange,
  onSentenceEnded,
  onPlaybackTimeUpdate,
  className = "",
  segmentIndex = 0,
  totalSegments = 1,
  playbackTime = 0,
  duration = 6,
  onTogglePlay,
  onPrev,
  onNext,
  onRewind5s,
  onForward5s,
  onSeek,
  onSpeedChange,
  isPrevDisabled = false,
  isNextDisabled = false,
  isRecording = false,
  liveAudioEnergy = 0,
  practiceMode = "dictation",
  viewportVariant = "studio",
  fallbackNotice,
  onEmbedError,
  onFallbackToAudio,
  videoControlRef,
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, "_");
  const playerContainerId = `yt_cinema_player_${reactId}`;

  const youtubeId = sourceUrlOrId ? extractYouTubeVideoId(sourceUrlOrId) : null;
  const thumb =
    thumbnailUrl ||
    (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : null);

  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isLoopSentence, setIsLoopSentence] = useState(false);
  const [isTheaterExpanded, setIsTheaterExpanded] = useState(false);
  const [startedYoutubeId, setStartedYoutubeId] = useState<string | null>(null);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [mobileBlockedHint, setMobileBlockedHint] = useState(false);

  const hasStartedOnce =
    isPlaying || (Boolean(youtubeId) && startedYoutubeId === youtubeId);

  const playerRef = useRef<any>(null);
  const isPlayingPropRef = useRef(isPlaying);
  const isLoopSentenceRef = useRef(isLoopSentence);

  useEffect(() => {
    isPlayingPropRef.current = isPlaying;
    isLoopSentenceRef.current = isLoopSentence;
  }, [isPlaying, isLoopSentence]);

  const isHandlingEndRef = useRef(false);
  const isProgrammaticSeekRef = useRef(false);
  const loopTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncActionRef = useRef<{ willPlay: boolean; at: number } | null>(null);

  const effectiveDuration = Math.max(0.4, duration || 6);

  // Initialize YouTube IFrame Player
  useEffect(() => {
    if (!youtubeId) return;

    let isMounted = true;
    setIsPlayerReady(false);
    setEmbedError(null);

    ensureYouTubeIframeApi()
      .then((YT) => {
        if (!isMounted) return;
        if (!YT || !YT.Player) return;

        // Clean up any existing player instance
        if (playerRef.current) {
          try {
            playerRef.current.destroy();
          } catch {}
          playerRef.current = null;
        }

        const startAt = Math.max(0, currentSentence?.startTime ?? 0);

        playerRef.current = new YT.Player(playerContainerId, {
          videoId: youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0, // Use unified Studio Control Dock without duplicate YouTube chrome
            iv_load_policy: 3,
            fs: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            start: Math.floor(startAt),
            origin: typeof window !== "undefined" ? window.location.origin : undefined,
          },
          events: {
            onReady: (event: any) => {
              if (!isMounted) return;
              setIsPlayerReady(true);
              try {
                event.target.setVolume(Math.round((volume ?? 1) * 100));
                event.target.setPlaybackRate(playbackSpeed || 1);
                event.target.seekTo(startAt, true);
                if (isPlayingPropRef.current) {
                  event.target.playVideo();
                }
              } catch {}
            },
            onStateChange: (event: any) => {
              if (!isMounted) return;
              // 1: PLAYING, 2: PAUSED, 3: BUFFERING, 0: ENDED
              if (event.data === 3) {
                setIsBuffering(true);
              } else {
                setIsBuffering(false);
              }

              if (event.data === 1) {
                setStartedYoutubeId(youtubeId);
                setMobileBlockedHint(false);
                // If YouTube started playing externally, ensure workspace state reflects it
                if (!isPlayingPropRef.current && onTogglePlay) {
                  onTogglePlay();
                }
              } else if (event.data === 3) {
                setMobileBlockedHint(false);
              } else if (event.data === 2) {
                // Paused — ignore transient pause emitted while programmatically seeking
                if (
                  isPlayingPropRef.current &&
                  !isHandlingEndRef.current &&
                  !isProgrammaticSeekRef.current &&
                  onTogglePlay
                ) {
                  onTogglePlay();
                }
              } else if (event.data === 0) {
                // Video ended
                onPlaybackTimeUpdate?.(effectiveDuration);
                onSentenceEnded?.();
              }
            },
            onError: (event: any) => {
              if (!isMounted) return;
              console.warn("[VideoCinemaFrame] YouTube Player Error:", event.data);
              let errorText = "Không thể tải video từ YouTube lúc này.";
              if (event.data === 101 || event.data === 150) {
                errorText = "Chủ video giới hạn phát nhúng. Đang chuyển sang âm thanh AI giọng đọc.";
              } else if (event.data === 100 || event.data === 2) {
                errorText = "Video không khả dụng hoặc liên kết đã bị xóa.";
              }
              setEmbedError(errorText);
              onEmbedError?.(errorText);
            },
          },
        });
      })
      .catch((err) => {
        console.warn("[VideoCinemaFrame] Failed to initialize YT API:", err);
      });

    return () => {
      isMounted = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
      if (loopTimeoutRef.current) {
        clearTimeout(loopTimeoutRef.current);
      }
    };
  }, [youtubeId, playerContainerId]);

  // Synchronous Play/Pause directly inside tap handler so Mobile Chrome/WebKit keeps user activation
  const syncTogglePlay = useCallback(
    (willPlay: boolean, overrideStartTime?: number, overrideEndTime?: number) => {
      lastSyncActionRef.current = { willPlay, at: Date.now() };
      if (willPlay && youtubeId) {
        setStartedYoutubeId(youtubeId);
      }
      setMobileBlockedHint(false);

      if (!playerRef.current || !isPlayerReady) return;

      try {
        if (willPlay) {
          const start =
            typeof overrideStartTime === "number"
              ? overrideStartTime
              : currentSentence?.startTime ?? 0;
          const end =
            typeof overrideEndTime === "number" && overrideEndTime > start
              ? overrideEndTime
              : typeof currentSentence?.endTime === "number" && currentSentence.endTime > start
                ? currentSentence.endTime
                : start + effectiveDuration;

          let curTime = 0;
          try {
            curTime = playerRef.current.getCurrentTime() || 0;
          } catch {}

          if (
            typeof overrideStartTime === "number" ||
            isHandlingEndRef.current ||
            curTime >= end - 0.15 ||
            curTime < start - 0.25
          ) {
            isProgrammaticSeekRef.current = true;
            setTimeout(() => {
              isProgrammaticSeekRef.current = false;
            }, 350);
            playerRef.current.seekTo(start, true);
            onPlaybackTimeUpdate?.(0);
          }
          isHandlingEndRef.current = false;

          playerRef.current.setPlaybackRate(playbackSpeed || 1);
          playerRef.current.setVolume(Math.round((volume ?? 1) * 100));
          playerRef.current.playVideo();
        } else {
          playerRef.current.pauseVideo();
        }
      } catch (err) {
        console.warn("[VideoCinemaFrame] Sync Play/Pause error:", err);
      }
    },
    [
      youtubeId,
      isPlayerReady,
      currentSentence?.startTime,
      currentSentence?.endTime,
      effectiveDuration,
      playbackSpeed,
      volume,
      onPlaybackTimeUpdate,
    ]
  );

  // Surface a helpful 1-tap Audio fallback notice if mobile browser blocks cross-origin YT iframe autoplay
  useEffect(() => {
    if (!isPlaying || !isPlayerReady || embedError) {
      return;
    }
    const player = playerRef.current;
    if (!player || typeof player.getPlayerState !== "function") return;

    const timer = setTimeout(() => {
      try {
        const state = player.getPlayerState();
        // -1: unstarted, 5: cued, 2: paused (1 = playing, 3 = buffering)
        if (state !== 1 && state !== 3 && isPlayingPropRef.current) {
          setMobileBlockedHint(true);
        }
      } catch {}
    }, 2200);

    return () => {
      clearTimeout(timer);
      setMobileBlockedHint(false);
    };
  }, [isPlaying, isPlayerReady, embedError]);

  // Handle Play/Pause sync from props (also handles external test/state changes cleanly)
  useEffect(() => {
    if (!playerRef.current || !isPlayerReady) return;

    const recentSync = lastSyncActionRef.current;
    if (recentSync && recentSync.willPlay === isPlaying && Date.now() - recentSync.at < 450) {
      return;
    }

    try {
      if (isPlaying) {
        const start = currentSentence?.startTime ?? 0;
        const end =
          typeof currentSentence?.endTime === "number" && currentSentence.endTime > start
            ? currentSentence.endTime
            : start + effectiveDuration;

        let curTime = 0;
        try {
          curTime = playerRef.current.getCurrentTime() || 0;
        } catch {}

        // If at the end of sentence or before sentence start (>250ms early), snap cleanly to start
        if (isHandlingEndRef.current || curTime >= end - 0.15 || curTime < start - 0.25) {
          isProgrammaticSeekRef.current = true;
          setTimeout(() => {
            isProgrammaticSeekRef.current = false;
          }, 350);
          playerRef.current.seekTo(start, true);
          onPlaybackTimeUpdate?.(0);
        }
        isHandlingEndRef.current = false;

        playerRef.current.setPlaybackRate(playbackSpeed || 1);
        playerRef.current.setVolume(Math.round((volume ?? 1) * 100));
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch (err) {
      console.warn("[VideoCinemaFrame] Play/Pause sync error:", err);
    }
  }, [isPlaying, isPlayerReady, currentSentence?.startTime, currentSentence?.endTime, effectiveDuration, playbackSpeed, volume]);

  // Handle sentence boundary change (seek to new sentence start)
  useEffect(() => {
    isHandlingEndRef.current = false;
    if (loopTimeoutRef.current) clearTimeout(loopTimeoutRef.current);

    if (playerRef.current && isPlayerReady && currentSentence && typeof currentSentence.startTime === "number") {
      try {
        const start = Math.max(0, currentSentence.startTime);
        isProgrammaticSeekRef.current = true;
        setTimeout(() => {
          isProgrammaticSeekRef.current = false;
        }, 350);
        playerRef.current.seekTo(start, true);
        onPlaybackTimeUpdate?.(0);
        if (!isPlayingPropRef.current) {
          playerRef.current.pauseVideo();
        }
      } catch {}
    }
  }, [segmentIndex, currentSentence?.startTime, isPlayerReady]);

  // High-Precision Real-time sync ticker (reads actual YouTube currentTime at 30Hz and hard-clamps before next sentence)
  useEffect(() => {
    if (!isPlaying || !isPlayerReady || !playerRef.current) return;

    const start = currentSentence?.startTime ?? 0;
    const end =
      typeof currentSentence?.endTime === "number" && currentSentence.endTime > start
        ? currentSentence.endTime
        : start + effectiveDuration;
    const baseCeiling = end + 0.04;
    const nextBoundaryCeiling =
      typeof nextSentenceStartTime === "number" && nextSentenceStartTime > start + 0.25
        ? nextSentenceStartTime - 0.025
        : Infinity;
    const stopThreshold = Math.max(start + 0.25, Math.min(baseCeiling, nextBoundaryCeiling));
    const speedLookahead = Math.min(0.045, (playbackSpeed || 1) * 0.018);

    const ticker = setInterval(() => {
      if (!playerRef.current) return;

      try {
        const ytTime = playerRef.current.getCurrentTime();
        if (typeof ytTime !== "number" || isNaN(ytTime)) return;

        const relativeTime = Math.max(0, ytTime - start);

        if (ytTime + speedLookahead >= stopThreshold) {
          if (!isHandlingEndRef.current && isPlayingPropRef.current) {
            isHandlingEndRef.current = true;
            playerRef.current.pauseVideo();

            if (isLoopSentenceRef.current) {
              if (loopTimeoutRef.current) clearTimeout(loopTimeoutRef.current);
              loopTimeoutRef.current = setTimeout(() => {
                try {
                  isProgrammaticSeekRef.current = true;
                  setTimeout(() => {
                    isProgrammaticSeekRef.current = false;
                  }, 350);
                  playerRef.current.seekTo(start, true);
                  playerRef.current.playVideo();
                  setTimeout(() => {
                    isHandlingEndRef.current = false;
                  }, 250);
                } catch {}
              }, 300);
            } else {
              onPlaybackTimeUpdate?.(effectiveDuration);
              onSentenceEnded?.();
            }
          }
        } else {
          if (!isHandlingEndRef.current) {
            onPlaybackTimeUpdate?.(relativeTime);
          }
        }
      } catch {}
    }, 33);

    return () => clearInterval(ticker);
  }, [isPlaying, isPlayerReady, currentSentence?.startTime, currentSentence?.endTime, nextSentenceStartTime, playbackSpeed, effectiveDuration, onPlaybackTimeUpdate, onSentenceEnded]);

  // Sync volume changes
  useEffect(() => {
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.setVolume(Math.round((volume ?? 1) * 100));
      } catch {}
    }
  }, [volume, isPlayerReady]);

  // Sync playback speed changes
  useEffect(() => {
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.setPlaybackRate(playbackSpeed || 1);
      } catch {}
    }
  }, [playbackSpeed, isPlayerReady]);

  const handleRewind5s = useCallback(() => {
    const start = currentSentence?.startTime ?? 0;
    let curTime = start + (playbackTime || 0);
    if (playerRef.current && isPlayerReady) {
      try {
        curTime = playerRef.current.getCurrentTime();
      } catch {}
    }
    const newYtTime = Math.max(start, curTime - 5);
    const newRelative = Math.max(0, newYtTime - start);

    isHandlingEndRef.current = false;
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.seekTo(newYtTime, true);
      } catch {}
    }
    onPlaybackTimeUpdate?.(newRelative);
    onRewind5s?.();
  }, [currentSentence?.startTime, playbackTime, isPlayerReady, onPlaybackTimeUpdate, onRewind5s]);

  const handleForward5s = useCallback(() => {
    const start = currentSentence?.startTime ?? 0;
    const end =
      typeof currentSentence?.endTime === "number" && currentSentence.endTime > start
        ? currentSentence.endTime
        : start + effectiveDuration;

    let curTime = start + (playbackTime || 0);
    if (playerRef.current && isPlayerReady) {
      try {
        curTime = playerRef.current.getCurrentTime();
      } catch {}
    }
    const newYtTime = Math.min(end, curTime + 5);
    const newRelative = Math.min(effectiveDuration, newYtTime - start);

    isHandlingEndRef.current = false;
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.seekTo(newYtTime, true);
      } catch {}
    }
    onPlaybackTimeUpdate?.(newRelative);
    onForward5s?.();
  }, [currentSentence?.startTime, currentSentence?.endTime, playbackTime, effectiveDuration, isPlayerReady, onPlaybackTimeUpdate, onForward5s]);

  useEffect(() => {
    if (!videoControlRef) return;
    videoControlRef.current = {
      syncTogglePlay,
      rewind5s: handleRewind5s,
      forward5s: handleForward5s,
    };
    return () => {
      if (videoControlRef.current?.syncTogglePlay === syncTogglePlay) {
        videoControlRef.current = null;
      }
    };
  }, [videoControlRef, syncTogglePlay, handleRewind5s, handleForward5s]);

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!effectiveDuration || effectiveDuration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetRelative = clickRatio * effectiveDuration;
    const start = currentSentence?.startTime ?? 0;
    const targetYt = start + targetRelative;

    isHandlingEndRef.current = false;
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.seekTo(targetYt, true);
      } catch {}
    }
    onPlaybackTimeUpdate?.(targetRelative);
    onSeek?.(targetRelative);
  };

  const formatTime = (sec: number): string => {
    const safeSec = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(safeSec / 60);
    const s = safeSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const SPEED_OPTIONS = [0.75, 1.0, 1.25, 1.5];
  const cycleSpeed = () => {
    if (!onSpeedChange) return;
    const currentIdx = SPEED_OPTIONS.indexOf(playbackSpeed);
    const nextIdx = (currentIdx + 1) % SPEED_OPTIONS.length;
    onSpeedChange(SPEED_OPTIONS[nextIdx]);
  };

  const toggleMute = () => {
    if (!onVolumeChange) return;
    onVolumeChange(volume === 0 ? 1 : 0);
  };

  const progressPercent = Math.min(100, Math.max(0, (playbackTime / effectiveDuration) * 100));

  if (!youtubeId && !thumb) {
    return null;
  }

  const cinemaMaxWidth = isTheaterExpanded
    ? "100%"
    : viewportVariant === "cinema"
    ? "min(100%, calc(clamp(220px, 38vh, 380px) * 16 / 9))"
    : "min(100%, calc(clamp(215px, 34vh, 340px) * 16 / 9))";

  return (
    <div
      className={`relative w-full pb-3 border-b border-theme select-none flex flex-col justify-between gap-2.5 transition-all ${className}`}
    >
      {/* 1. Sleek Unboxed 16:9 Cinema Viewport (Flat Border Frame, Zero Card-In-Card Wrapper) */}
      <div className="relative w-full rounded-2xl bg-[var(--neutral-950)] bg-[radial-gradient(ellipse_at_center,rgba(0,89,187,0.16)_0%,rgba(2,6,23,0.98)_75%)] p-1.5 sm:p-2 border border-theme flex items-center justify-center overflow-hidden">
        {/* True 16:9 Cinema Viewport (Never breaks aspect ratio) */}
        <div
          style={{ width: cinemaMaxWidth }}
          className="relative aspect-video mx-auto rounded-xl overflow-hidden bg-[var(--neutral-950)] flex items-center justify-center group shrink-0"
        >
          {youtubeId ? (
            <div className="w-full h-full relative">
              <div id={playerContainerId} className="w-full h-full" />
              {/* Initial Studio Poster Scrim before first play (eliminates initial YouTube overlay clutter) */}
              {!isPlaying && !hasStartedOnce && !embedError && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--neutral-950)] overflow-hidden">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={title}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        if (img.naturalWidth === 120 && img.naturalHeight === 90) {
                          img.src = getLessonCoverImage({ title });
                        }
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getLessonCoverImage({ title });
                      }}
                      className="absolute inset-0 w-full h-full object-cover opacity-90"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--neutral-950)]/75 via-[var(--neutral-950)]/20 to-[var(--neutral-950)]/35 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => {
                      syncTogglePlay(true);
                      onTogglePlay?.();
                    }}
                    className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand/90 hover:bg-brand text-[var(--color-primary-contrast)] flex items-center justify-center ring-2 ring-[var(--color-primary-contrast)]/25 transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-105 active:scale-95 cursor-pointer"
                    title="Phát video (Space)"
                  >
                    {!isPlayerReady ? (
                      <span
                        role="status"
                        aria-label="Đang chuẩn bị trình phát video"
                        className="w-6 h-6 rounded-full bg-[var(--color-primary-contrast)]/35 animate-pulse"
                      />
                    ) : (
                      <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current stroke-current ml-0.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : thumb ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={thumb}
                alt={title}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth === 120 && img.naturalHeight === 90) {
                    img.src = getLessonCoverImage({ title });
                  }
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getLessonCoverImage({ title });
                }}
                className="w-full h-full object-cover"
              />
            </div>
          ) : null}

          {/* Buffering Indicator */}
          {isBuffering && (
            <div
              role="status"
              aria-label="Đang tải đệm video"
              className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[var(--neutral-950)]/80 backdrop-blur-md border border-theme text-[var(--text-inverse)] text-[0.6875rem] font-medium flex items-center gap-2 pointer-events-none z-20 shadow-md"
            >
              <span className="h-2.5 w-8 rounded-full bg-[var(--color-primary-tint)]/70 animate-pulse shrink-0" />
              <span>Đang tải đệm...</span>
            </div>
          )}

          {/* Embed error fallback notice */}
          {embedError && (
            <div className="absolute inset-0 bg-[var(--neutral-950)]/85 backdrop-blur-sm z-30 p-4 flex flex-col items-center justify-center text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-amber-text" />
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-inverse)] max-w-sm">
                {embedError}
              </p>
              <p className="text-[0.6875rem] text-[var(--text-inverse)]/80">
                {fallbackNotice ||
                  (practiceMode === "shadowing"
                    ? "Bạn vẫn có thể luyện nói nhại âm bình thường với âm thanh chuẩn bản ngữ."
                    : "Bạn vẫn có thể luyện nghe bình thường với âm thanh chuẩn bản ngữ.")}
              </p>
              {onFallbackToAudio && (
                <button
                  type="button"
                  onClick={onFallbackToAudio}
                  className="mt-1 px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold transition-colors cursor-pointer"
                >
                  Chuyển sang chế độ Audio
                </button>
              )}
            </div>
          )}

          {/* Non-blocking Mobile Chrome Autoplay Fallback Hint */}
          {mobileBlockedHint && isPlaying && !embedError && (
            <div className="absolute bottom-2.5 inset-x-2.5 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--neutral-950)]/88 backdrop-blur-md border border-theme text-[var(--text-inverse)] text-[0.6875rem] shadow-lg">
              <span className="font-medium text-[var(--text-inverse)]/85">
                Video chưa tự phát? Chạm trực tiếp vào video hoặc nghe Audio AI:
              </span>
              {onFallbackToAudio && (
                <button
                  type="button"
                  onClick={onFallbackToAudio}
                  className="px-2.5 py-1 rounded-lg bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold shrink-0 cursor-pointer"
                >
                  Nghe Audio AI
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Control Dock (Unboxed Open Studio Strip below Video matching Dashboard & Waveform) */}
      <div className="w-full shrink-0 pt-0.5 space-y-2 bg-transparent select-none">
        {/* Scrubber Progress Bar */}
        <div className="flex items-center gap-2.5">
          <span className="text-[0.6875rem] font-mono text-sub tabular-nums shrink-0 font-bold">
            {formatTime(playbackTime)}
          </span>
          <div
            onClick={handleProgressBarClick}
            className="relative flex-1 h-1.5 hover:h-2 bg-surface-hover rounded-full cursor-pointer group transition-all"
            title="Nhấp để tua thời gian trong câu"
          >
            <div
              className="h-full bg-brand rounded-full transition-all duration-75 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[var(--color-primary-contrast)] ring-2 ring-[var(--color-primary-ring)] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <span className="text-[0.6875rem] font-mono text-muted-theme tabular-nums shrink-0 font-semibold">
            {formatTime(effectiveDuration)}
          </span>
        </div>

        {/* Transport & Setting Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-2 select-none">
          {/* Left Zone: Unboxed Segment Counter */}
          <div className="flex items-center gap-2 justify-start min-w-0">
            <span className="font-mono text-xs font-bold text-brand-text tabular-nums shrink-0">
              #{segmentIndex + 1}/{totalSegments}
            </span>

            {isRecording && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-crimson-tint border border-crimson-accent/30 text-crimson-text text-[0.65625rem] font-bold animate-pulse shrink-0">
                <Radio className="w-3 h-3 text-crimson-text" />
                <span className="hidden md:inline">Thu âm</span>
              </div>
            )}
          </div>

          {/* Center Zone: Symmetrical Primary Transport Cluster (Dashboard Flat Style) */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                disabled={isPrevDisabled}
                className="w-11 h-11 sm:w-9.5 sm:h-9.5 rounded-xl flex items-center justify-center text-sub hover:text-brand-text hover:bg-surface-hover disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer active:scale-95"
                title="Câu trước đó (Ctrl + Left)"
              >
                <SkipBack className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>
            )}

            {onRewind5s && (
              <button
                type="button"
                onClick={handleRewind5s}
                className="w-11 h-11 sm:w-9.5 sm:h-9.5 rounded-xl flex items-center justify-center text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer active:scale-95"
                title="Tua lùi 5s (←)"
              >
                <Rewind5sIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Dominant Primary Play Button (Dynamic Theme Brand Button) */}
            <button
              type="button"
              onClick={() => {
                syncTogglePlay(!isPlaying);
                onTogglePlay?.();
              }}
              className="w-11 h-11 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] flex items-center justify-center active:scale-95 transition-colors cursor-pointer shrink-0 select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              title={isPlaying ? "Tạm dừng video (Space)" : "Phát video (Space)"}
            >
              {isPlaying ? (
                <Pause className="w-4.5 h-4.5 fill-current stroke-current" />
              ) : (
                <Play className="w-4.5 h-4.5 fill-current stroke-current ml-0.5" />
              )}
            </button>

            {onForward5s && (
              <button
                type="button"
                onClick={handleForward5s}
                className="w-11 h-11 sm:w-9.5 sm:h-9.5 rounded-xl flex items-center justify-center text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer active:scale-95"
                title="Tua nhanh 5s (→)"
              >
                <Forward5sIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              </button>
            )}

            {onNext && (
              <button
                type="button"
                onClick={onNext}
                disabled={isNextDisabled}
                className="w-11 h-11 sm:w-9.5 sm:h-9.5 rounded-xl flex items-center justify-center text-sub hover:text-brand-text hover:bg-surface-hover disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer active:scale-95"
                title="Câu tiếp theo (Enter / Ctrl + Right)"
              >
                <SkipForward className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>
            )}
          </div>

          {/* Right Zone: Secondary Flat Dashboard Controls (Loop, Speed, Volume, Theater) */}
          <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
            {/* Loop Sentence Button */}
            <button
              type="button"
              onClick={() => setIsLoopSentence((prev) => !prev)}
              className={`w-11 h-11 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                isLoopSentence
                  ? "bg-brand-tint border-brand-subtle text-brand-text"
                  : "border-transparent hover:bg-surface-hover text-sub"
              }`}
              title={isLoopSentence ? "Đang bật lặp lại câu này (A-B Loop)" : "Bật lặp lại câu này tự động"}
            >
              <Repeat className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {onSpeedChange && (
              <button
                type="button"
                onClick={cycleSpeed}
                className="h-11 sm:h-9 px-2.5 rounded-xl bg-surface-hover/85 hover:bg-surface-hover border border-theme text-xs font-mono font-bold text-main transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                title="Thay đổi tốc độ phát (0.75x, 1x, 1.25x, 1.5x)"
              >
                <Gauge className="w-3.5 h-3.5 text-brand-text" />
                <span>{playbackSpeed}x</span>
              </button>
            )}

            {onVolumeChange && (
              <button
                type="button"
                onClick={toggleMute}
                className="hidden sm:flex w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl items-center justify-center hover:bg-surface-hover text-sub transition-colors cursor-pointer"
                title={volume === 0 ? "Bật âm thanh" : "Tắt tiếng"}
              >
                {volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-crimson-text" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4 text-brand-text" />
                ) : (
                  <Volume2 className="w-4 h-4 text-brand-text" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsTheaterExpanded((prev) => !prev)}
              className={`hidden sm:flex w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl items-center justify-center border transition-colors cursor-pointer ${
                isTheaterExpanded
                  ? "bg-brand-tint border-brand-subtle text-brand-text"
                  : "border-transparent hover:bg-surface-hover text-sub"
              }`}
              title={isTheaterExpanded ? "Thu gọn khung video" : "Phóng to khung video"}
            >
              {isTheaterExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
