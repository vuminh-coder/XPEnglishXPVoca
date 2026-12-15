"use client";
import React from "react";
import { Search, Star, Play, Trash2, Video } from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { EDITORIAL_GRID_5_CLASS } from "@/features/listening/components/EditorialMediaCatalog";

interface VideoLibraryGridProps {
  videos: YouTubeVideoItem[];
  activeVideoId?: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedFilter: "all" | "learning" | "done" | "favorite";
  setSelectedFilter: (f: "all" | "learning" | "done" | "favorite") => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  onSelectVideo: (video: YouTubeVideoItem) => void;
  onToggleFavorite: (id: string) => void;
  onRemoveVideo: (id: string) => void;
}

const CATEGORIES = [
  "Tất cả",
  "Communication",
  "TED Talks",
  "Business",
  "Movies",
  "News",
  "IELTS/TOEIC",
  "General",
];

const CATEGORY_LABELS: Record<string, string> = {
  "Tất cả": "Tất cả",
  Communication: "Giao tiếp",
  "TED Talks": "TED Talks",
  Business: "Kinh doanh",
  Movies: "Phim ảnh",
  News: "Tin tức",
  "IELTS/TOEIC": "IELTS / TOEIC",
  General: "Tổng hợp",
};

const LEVEL_LABELS_VI: Record<string, string> = {
  Easy: "Cơ bản",
  Medium: "Trung bình",
  Hard: "Nâng cao",
};

export const VideoLibraryGrid: React.FC<VideoLibraryGridProps> = ({
  videos,
  activeVideoId,
  searchQuery,
  setSearchQuery,
  selectedFilter,
  setSelectedFilter,
  selectedCategory,
  setSelectedCategory,
  onSelectVideo,
  onToggleFavorite,
  onRemoveVideo,
}) => {
  const [fallbackThumbs, setFallbackThumbs] = React.useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4 pt-2 border-t border-theme">
      {/* Unboxed Library Header + Underline Status Tabs + Search Input */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-theme">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-main font-display shrink-0">
              Thư viện bài học
            </h2>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {[
                { id: "all" as const, label: "Tất cả" },
                { id: "learning" as const, label: "Đang học" },
                { id: "done" as const, label: "Đã xong" },
                { id: "favorite" as const, label: "Yêu thích", isFav: true },
              ].map((f) => {
                const active = selectedFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedFilter(f.id)}
                    className={`relative px-2.5 py-2 text-xs sm:text-[0.8125rem] cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1 border-b-2 -mb-px ${
                      active
                        ? "border-brand text-brand-text font-bold"
                        : "border-transparent text-sub hover:text-main font-medium"
                    }`}
                  >
                    <span>{f.label}</span>
                    {f.isFav && (
                      <Star
                        className={`w-3 h-3 ${
                          active ? "fill-[var(--color-warning)] text-amber-accent" : "text-muted-theme"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full lg:w-72 shrink-0 pb-2 lg:pb-1">
            <label htmlFor="video-search-input" className="sr-only">
              Tìm kiếm video bài học
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-theme" />
              <input
                id="video-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm video hoặc tên kênh..."
                className="w-full h-11 sm:h-9 pl-9 pr-3.5 rounded-xl bg-surface-input border border-theme text-base sm:text-xs font-medium text-main focus:border-brand focus:ring-1 focus:ring-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
              />
            </div>
          </div>
        </div>

        {/* Minimal Text Category Filter Strip */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`py-1 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "font-bold text-brand-text"
                  : "font-medium text-sub hover:text-main"
              }`}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
      </div>

      {/* Unboxed 5-Column Editorial Video Tiles */}
      {videos.length === 0 ? (
        <div className="py-12 text-center space-y-2.5 max-w-md mx-auto">
          <div className="w-11 h-11 rounded-full bg-canvas-subtle text-muted-theme flex items-center justify-center mx-auto">
            <Video className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-main font-display">
              Không tìm thấy video nào
            </h3>
            <p className="text-xs text-sub">
              Hãy thử đổi bộ lọc hoặc dán link YouTube mới ở thanh trên.
            </p>
          </div>
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS}>
          {videos.map((video) => {
            const isActive = activeVideoId === video.id;

            return (
              <article key={video.id} className="group flex flex-col min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="text-left flex flex-col flex-1 w-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--xp-brand)] rounded-xl"
                >
                  {/* Clean Unboxed Thumbnail (Zero permanent middle-face circles or top star overlays) */}
                  <div
                    data-testid="editorial-card-thumb"
                    className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[var(--neutral-950)] shrink-0 transition-all duration-300 ${
                      isActive
                        ? "ring-2 ring-brand"
                        : "ring-1 ring-[var(--color-border)] lg:group-hover:ring-brand/40"
                    }`}
                  >
                    {fallbackThumbs[video.id] ? (
                      <div className="w-full h-full bg-gradient-to-br from-[var(--neutral-800)] via-[var(--xp-brand)] to-[var(--neutral-950)] flex flex-col items-start justify-end p-3 text-left select-none">
                        <span className="text-[var(--color-primary-contrast)] opacity-80 text-[0.6875rem] font-semibold truncate max-w-full">
                          {video.authorName}
                        </span>
                        <p className="text-[var(--color-primary-contrast)] text-xs font-bold font-display line-clamp-1">
                          {video.title}
                        </p>
                      </div>
                    ) : (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        decoding="async"
                        onLoad={(e) => {
                          if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth <= 120) {
                            setFallbackThumbs((prev) => ({ ...prev, [video.id]: true }));
                          }
                        }}
                        onError={() => {
                          setFallbackThumbs((prev) => ({ ...prev, [video.id]: true }));
                        }}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    )}

                    {/* Subtle Hover Play Pill */}
                    <div
                      className={`absolute inset-0 bg-[var(--bg-modal-overlay)]/30 transition-opacity flex items-center justify-center ${
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-brand/90 text-[var(--color-primary-contrast)] flex items-center justify-center backdrop-blur-xs">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>

                    <span className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded bg-[var(--neutral-950)]/80 text-[var(--color-primary-contrast)] text-[0.6875rem] font-mono font-bold tabular-nums">
                      {video.duration}
                    </span>

                    {video.progressPercent > 0 && (
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--neutral-950)]/40 overflow-hidden">
                        <div
                          className="h-full bg-brand"
                          style={{ width: `${video.progressPercent}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Open Editorial Metadata & Title */}
                  <div className="pt-2.5 space-y-1 w-full min-w-0">
                    <div className="flex items-center gap-1.5 text-[0.6875rem] sm:text-xs font-medium text-sub min-w-0">
                      <span className="font-mono font-bold text-brand-text shrink-0">
                        {LEVEL_LABELS_VI[video.level] || video.level}
                      </span>
                      <span className="text-muted-theme">·</span>
                      <span className="truncate">{CATEGORY_LABELS[video.category] || video.category}</span>
                      {video.progressPercent > 0 && (
                        <span className="ml-auto font-mono font-bold tabular-nums text-brand-text shrink-0">
                          {video.progressPercent}%
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs sm:text-[0.84375rem] font-bold text-main group-hover:text-brand-text font-display line-clamp-2 leading-snug transition-colors">
                      {video.title}
                    </h3>
                  </div>
                </button>

                {/* Subtle Sibling Footer Row (Channel + Quick Favorite/Delete) */}
                <div className="pt-1 flex items-center justify-between gap-2 text-xs text-sub">
                  <span className="truncate">
                    {isActive ? (
                      <span className="font-semibold text-brand-text">Đang phát</span>
                    ) : (
                      video.authorName
                    )}
                  </span>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(video.id)}
                      aria-label={video.isFavorite ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}
                      title={video.isFavorite ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}
                      className={`min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1 rounded-md transition-colors cursor-pointer ${
                        video.isFavorite
                          ? "text-amber-accent"
                          : "text-muted-theme hover:text-amber-accent"
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${video.isFavorite ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(video.id)}
                      aria-label="Xóa khỏi danh sách"
                      title="Xóa khỏi danh sách"
                      className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1 rounded-md text-muted-theme hover:text-crimson-text transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
