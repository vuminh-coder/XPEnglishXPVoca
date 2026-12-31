"use client";
import React from "react";
import {
  Play,
  Pause,
  Shuffle,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  ExternalLink,
  Star,
  Trash2,
  Clock,
} from "lucide-react";
import { YouTubeVideoItem, extractYouTubeStartTimestamp } from "@/stores/videoStore";

import { Toast } from "@/stores/notificationStore";

interface VideoPlayerStudioProps {
  activeVideo: YouTubeVideoItem;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  onIframeReady?: () => void;
  isPlaying: boolean;
  togglePlayPause: () => void;
  jumpToRandomSubtitle: () => void;
  jumpToPrevSubtitle: () => void;
  jumpToNextSubtitle: () => void;
  isLoopingSentence: boolean;
  toggleLoopSentence: () => void;
  subtitleSyncOffset?: number;
  setSubtitleSyncOffset?: (offset: number) => void;
  playbackSpeed: number;
  changePlaybackSpeed: (speed: number) => void;
  toggleFavorite: (id: string) => void;
  onDeleteVideo: (id: string) => void;
  addToast: (toast: Omit<Toast, "id">) => void;
}

const CATEGORY_LABELS_VI: Record<string, string> = {
  Communication: "Giao tiếp",
  Business: "Kinh doanh",
  "TED Talks": "TED Talks",
  Movies: "Phim ảnh",
  News: "Tin tức",
  "IELTS/TOEIC": "IELTS/TOEIC",
  General: "Tổng hợp",
};

const LEVEL_LABELS_VI: Record<string, string> = {
  Easy: "Cơ bản",
  Medium: "Trung bình",
  Hard: "Nâng cao",
};

const subscribeOriginNoop = () => () => {};
const getClientOriginSnapshot = () =>
  typeof window !== "undefined" ? window.location.origin : "";
const getServerOriginSnapshot = () => "";

export const VideoPlayerStudio: React.FC<VideoPlayerStudioProps> = ({
  activeVideo,
  iframeRef,
  onIframeReady,
  isPlaying,
  togglePlayPause,
  jumpToRandomSubtitle,
  jumpToPrevSubtitle,
  jumpToNextSubtitle,
  isLoopingSentence,
  toggleLoopSentence,
  subtitleSyncOffset = 0,
  setSubtitleSyncOffset,
  playbackSpeed,
  changePlaybackSpeed,
  toggleFavorite,
  onDeleteVideo,
}) => {
  const startTimestamp = extractYouTubeStartTimestamp(activeVideo.youtubeUrl);
  const clientOrigin = React.useSyncExternalStore(
    subscribeOriginNoop,
    getClientOriginSnapshot,
    getServerOriginSnapshot
  );

  React.useEffect(() => {
    if (clientOrigin && iframeRef.current) {
      onIframeReady?.();
    }
  }, [clientOrigin, activeVideo.id, iframeRef, onIframeReady]);

  return (
    <div className="flex flex-col">
      {/* Unboxed Crisp Video Viewport (Zero Outer Shadow Card or Double-Bezel Dark Tray) */}
      <div className="relative aspect-video w-full max-h-[21.25rem] sm:max-h-[25rem] lg:max-h-[26.875rem] rounded-2xl bg-slate-950 overflow-hidden group flex items-center justify-center ring-1 ring-slate-900/10 dark:ring-white/10">
        {clientOrigin ? (
          <iframe
            key={activeVideo.id}
            id="yt-player"
            ref={iframeRef}
            onLoad={() => onIframeReady?.()}
            src={`https://www.youtube.com/embed/${activeVideo.id}?enablejsapi=1&widgetid=1&controls=1&rel=0&playsinline=1${
              startTimestamp > 0 ? `&start=${startTimestamp}` : ""
            }&origin=${encodeURIComponent(clientOrigin)}`}
            title={activeVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <div className="w-full h-full bg-slate-950 animate-pulse" aria-hidden="true" />
        )}

        {/* Center Play Button Overlay on Video */}
        {!isPlaying && (
          <div
            className="absolute inset-0 bg-slate-950/25 flex items-center justify-center transition-colors hover:bg-slate-950/15 z-10 pointer-events-none"
          >
            <button
              type="button"
              onClick={togglePlayPause}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand/95 hover:bg-brand-hover text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-white/25 pointer-events-auto"
              title="Phát video (Play)"
            >
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
            </button>
          </div>
        )}
      </div>

      {/* Hairline Media Control Bar */}
      <div className="py-2.5 border-b border-theme flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 select-none overflow-x-auto no-scrollbar">
        {/* Left: Playback Navigation Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            type="button"
            onClick={jumpToRandomSubtitle}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Tráo câu ngẫu nhiên (Phím S)"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={jumpToPrevSubtitle}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Câu trước (Phím ← / J)"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            className="w-9 h-9 rounded-full bg-brand hover:bg-brand-hover text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 mx-0.5"
            title={isPlaying ? "Tạm dừng video (Phím Space)" : "Phát video (Phím Space)"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={jumpToNextSubtitle}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Câu sau (Phím → / L)"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={toggleLoopSentence}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer ${
              isLoopingSentence
                ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60"
                : "text-sub hover:text-main hover:bg-surface-hover"
            }`}
            title={isLoopingSentence ? "Đang bật Lặp Câu (Phím R)" : "Bật Lặp Câu (Phím R)"}
          >
            {isLoopingSentence ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
          </button>
        </div>

        {/* Right: Hairline Subtitle Sync Calibration + Speed Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {setSubtitleSyncOffset && (
            <div
              role="group"
              aria-label="Hiệu chỉnh độ trễ phụ đề"
              className="inline-flex items-center gap-0.5 rounded-full border border-theme bg-surface-input px-1.5 py-0.5 text-xs font-sans tabular-nums"
              title="Chỉnh lệch giờ phụ đề (-0.5s / +0.5s, bấm số ở giữa để đặt lại 0)"
            >
              <Clock className="w-3.5 h-3.5 text-sub mx-1 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <button
                type="button"
                onClick={() => setSubtitleSyncOffset(subtitleSyncOffset - 0.5)}
                disabled={subtitleSyncOffset <= -5}
                aria-label="Lùi phụ đề 0.5 giây"
                className="px-1.5 py-1 rounded-full text-sub hover:text-main hover:bg-surface-hover cursor-pointer disabled:opacity-40 transition-colors font-semibold"
              >
                -0.5s
              </button>
              <button
                type="button"
                onClick={() => setSubtitleSyncOffset(0)}
                aria-label="Đặt lại độ trễ phụ đề về 0"
                className={`px-1.5 py-1 rounded-full cursor-pointer transition-colors font-bold ${
                  subtitleSyncOffset !== 0 ? "text-brand-text bg-brand-tint" : "text-main"
                }`}
              >
                {subtitleSyncOffset > 0
                  ? `+${subtitleSyncOffset.toFixed(1)}s`
                  : `${subtitleSyncOffset.toFixed(1)}s`}
              </button>
              <button
                type="button"
                onClick={() => setSubtitleSyncOffset(subtitleSyncOffset + 0.5)}
                disabled={subtitleSyncOffset >= 5}
                aria-label="Đẩy phụ đề sớm 0.5 giây"
                className="px-1.5 py-1 rounded-full text-sub hover:text-main hover:bg-surface-hover cursor-pointer disabled:opacity-40 transition-colors font-semibold"
              >
                +0.5s
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Tốc độ phát video"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0"
          >
            {[0.75, 1.0, 1.25, 1.5].map((speed) => {
              const isActive = playbackSpeed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => changePlaybackSpeed(speed)}
                  className={`min-h-[2.25rem] sm:min-h-0 px-1 sm:px-0 py-1 text-xs font-sans tabular-nums transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? "border-brand text-brand-text font-bold"
                      : "border-transparent font-medium text-sub hover:text-main"
                  }`}
                >
                  {speed}x
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Open Editorial Title & Minimal Actions Row (No Inner Card Boxes) */}
      <div className="pt-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-nowrap">
          <div className="flex items-center gap-1.5 text-xs text-sub font-medium min-w-0 flex-1">
            <span className="font-semibold text-brand-text shrink-0">
              {CATEGORY_LABELS_VI[activeVideo.category] || activeVideo.category}
            </span>
            <span className="text-muted-theme shrink-0">·</span>
            <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 shrink-0">
              {LEVEL_LABELS_VI[activeVideo.level] || activeVideo.level}
            </span>
            <span className="text-muted-theme shrink-0 hidden sm:inline">·</span>
            <span className="truncate hidden sm:inline">{activeVideo.authorName}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[2.25rem] sm:min-h-0 py-1.5 px-3 rounded-full text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
              title="Mở video trên YouTube gốc"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">YouTube</span>
            </a>
            <button
              type="button"
              onClick={() => toggleFavorite(activeVideo.id)}
              className={`min-h-[2.25rem] sm:min-h-0 py-1.5 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                activeVideo.isFavorite
                  ? "text-amber-600 dark:text-amber-400 bg-amber-50/80 dark:bg-amber-950/40"
                  : "text-sub hover:text-main hover:bg-surface-hover"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${activeVideo.isFavorite ? "fill-current text-amber-500" : ""}`} />
              <span className="hidden sm:inline">Yêu thích</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteVideo(activeVideo.id)}
              className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              title="Xóa video"
              aria-label="Xóa video"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h2 className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-white leading-snug line-clamp-1">
          {activeVideo.title}
        </h2>
      </div>
    </div>
  );
};
