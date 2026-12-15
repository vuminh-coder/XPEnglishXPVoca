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
} from "lucide-react";
import { YouTubeVideoItem, extractYouTubeStartTimestamp } from "@/stores/videoStore";

import { Toast } from "@/stores/notificationStore";

interface VideoPlayerStudioProps {
  activeVideo: YouTubeVideoItem;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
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

export const VideoPlayerStudio: React.FC<VideoPlayerStudioProps> = ({
  activeVideo,
  iframeRef,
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
  addToast,
}) => {
  const startTimestamp = extractYouTubeStartTimestamp(activeVideo.youtubeUrl);
  const [clientOrigin, setClientOrigin] = React.useState<string | null>(null);
  React.useEffect(() => {
    setClientOrigin(window.location.origin);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Unboxed Crisp Video Viewport (Zero Outer Shadow Card or Double-Bezel Dark Tray) */}
      <div className="relative aspect-video w-full max-h-[21.25rem] sm:max-h-[25rem] lg:max-h-[26.875rem] rounded-2xl bg-[var(--neutral-950)] overflow-hidden group flex items-center justify-center ring-1 ring-[var(--color-border)]">
        {clientOrigin ? (
          <iframe
            id="yt-player"
            ref={iframeRef}
            src={`https://www.youtube.com/embed/${activeVideo.id}?enablejsapi=1&controls=1&rel=0&playsinline=1${
              startTimestamp > 0 ? `&start=${startTimestamp}` : ""
            }&origin=${encodeURIComponent(clientOrigin)}`}
            title={activeVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <div className="w-full h-full bg-[var(--neutral-950)] animate-pulse" aria-hidden="true" />
        )}

        {/* Center Play Button Overlay on Video */}
        {!isPlaying && (
          <div
            className="absolute inset-0 bg-[var(--bg-modal-overlay)]/50 flex items-center justify-center transition-colors hover:bg-[var(--bg-modal-overlay)]/30 z-10 pointer-events-none"
          >
            <button
              type="button"
              onClick={togglePlayPause}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand/95 hover:bg-brand-hover text-[var(--color-primary-contrast)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-[var(--color-primary-contrast)]/25 pointer-events-auto"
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
            className="w-11 h-11 sm:w-auto sm:h-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Tráo câu ngẫu nhiên (Phím S)"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={jumpToPrevSubtitle}
            className="w-11 h-11 sm:w-auto sm:h-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Câu trước (Phím ← / J)"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 mx-0.5"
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
            className="w-11 h-11 sm:w-auto sm:h-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            title="Câu sau (Phím → / L)"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={toggleLoopSentence}
            className={`w-11 h-11 sm:w-auto sm:h-auto sm:p-2 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isLoopingSentence
                ? "text-amber-text bg-amber-tint"
                : "text-sub hover:text-main hover:bg-surface-hover"
            }`}
            title={isLoopingSentence ? "Đang bật Lặp Câu (Phím R)" : "Bật Lặp Câu (Phím R)"}
          >
            {isLoopingSentence ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
          </button>
        </div>

        {/* Right: Unboxed Inline Speed Switcher (Matches Dễ / TB / Khó & Studio Underline Style) */}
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
                className={`min-h-[2.25rem] sm:min-h-0 px-1 sm:px-0 py-1 text-xs font-mono tabular-nums transition-colors cursor-pointer border-b-2 ${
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

      {/* Open Editorial Title & Minimal Actions Row (No Inner Card Boxes) */}
      <div className="pt-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-nowrap">
          <div className="flex items-center gap-1.5 text-xs text-sub font-medium min-w-0 flex-1">
            <span className="font-semibold text-brand-text shrink-0">
              {CATEGORY_LABELS_VI[activeVideo.category] || activeVideo.category}
            </span>
            <span className="text-muted-theme shrink-0">·</span>
            <span className="font-mono font-semibold text-amber-text shrink-0">
              {LEVEL_LABELS_VI[activeVideo.level] || activeVideo.level}
            </span>
            <span className="text-muted-theme shrink-0 hidden sm:inline">·</span>
            <span className="truncate hidden sm:inline">{activeVideo.authorName}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[2.75rem] sm:min-h-0 py-1 px-2.5 rounded-lg text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
              title="Mở video trên YouTube gốc"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">YouTube</span>
            </a>
            <button
              type="button"
              onClick={() => toggleFavorite(activeVideo.id)}
              className={`min-h-[2.75rem] sm:min-h-0 py-1 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                activeVideo.isFavorite
                  ? "text-amber-text bg-amber-tint"
                  : "text-sub hover:text-main hover:bg-surface-hover"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${activeVideo.isFavorite ? "fill-current text-amber-accent" : ""}`} />
              <span className="hidden sm:inline">Yêu thích</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteVideo(activeVideo.id)}
              className="w-11 h-11 sm:w-auto sm:h-auto sm:p-1.5 inline-flex items-center justify-center rounded-lg text-muted-theme hover:text-crimson-text hover:bg-crimson-tint transition-colors cursor-pointer"
              title="Xóa video"
              aria-label="Xóa video"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h2 className="text-base sm:text-lg font-extrabold font-display text-main leading-snug line-clamp-1">
          {activeVideo.title}
        </h2>
      </div>
    </div>
  );
};
