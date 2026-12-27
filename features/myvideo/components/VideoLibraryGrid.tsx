"use client";
import React from "react";
import {
  Search,
  Star,
  Play,
  Trash2,
  Video,
  X,
  RotateCcw,
  ChevronRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { EDITORIAL_GRID_5_CLASS } from "@/features/listening/components/EditorialMediaCatalog";
import type { MyVideoCardItem } from "../data/myVideoTaxonomy";
import { MyVideoLibrarySkeleton } from "./skeletons/MyVideoLibrarySkeleton";

interface VideoLibraryGridProps {
  videos: MyVideoCardItem[];
  activeVideoId?: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedFilter: "all" | "learning" | "done" | "favorite";
  setSelectedFilter: (f: "all" | "learning" | "done" | "favorite") => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  onSelectVideo: (video: MyVideoCardItem) => void;
  onToggleFavorite: (id: string) => void;
  onRemoveVideo: (id: string) => void;
  isLoadingCards?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
  hasMore?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  totalCount?: number;
  showPersonalProgress?: boolean;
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
  isLoadingCards = false,
  loadError = null,
  onRetry,
  hasMore = false,
  isExpanded = false,
  onToggleExpand,
  totalCount,
  showPersonalProgress = true,
}) => {
  const [fallbackThumbs, setFallbackThumbs] = React.useState<Record<string, boolean>>({});
  const [loadedThumbs, setLoadedThumbs] = React.useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
      {/* Unboxed Library Header + Underline Status Tabs + Search Input */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <div className="flex items-baseline gap-2 shrink-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-display">
                Thư viện bài học
              </h2>
              {typeof totalCount === "number" && totalCount > 0 && (
                <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums">
                  ({totalCount})
                </span>
              )}
            </div>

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
                    className={`relative min-h-[2.5rem] sm:min-h-0 px-2.5 py-2 text-xs sm:text-[0.8125rem] cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1 border-b-2 -mb-px ${
                      active
                        ? "border-brand text-brand-text font-bold"
                        : "border-transparent text-sub hover:text-main font-medium"
                    }`}
                  >
                    <span>{f.label}</span>
                    {f.isFav && (
                      <Star
                        className={`w-3 h-3 ${
                          active ? "fill-amber-400 text-amber-500" : "text-muted-theme"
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
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none" />
              <input
                id="video-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm video hoặc tên kênh..."
                className="w-full h-10 pl-9.5 pr-9 rounded-full bg-surface-input border border-theme text-xs sm:text-[0.8125rem] font-medium text-main focus:bg-surface focus:border-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Minimal Pill Category Filter Strip & Optional View All */}
        <div className="flex items-center justify-between gap-2 pb-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar min-w-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[2.25rem] sm:min-h-0 px-3 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer inline-flex items-center ${
                  selectedCategory === cat
                    ? "font-bold text-brand-text bg-brand-tint"
                    : "font-medium text-sub hover:text-main hover:bg-surface-hover"
                }`}
              >
                {CATEGORY_LABELS[cat] || cat}
              </button>
            ))}
          </div>

          {(hasMore || isExpanded) && onToggleExpand && (
            <button
              type="button"
              data-testid="myvideo-library-view-all"
              onClick={onToggleExpand}
              className="text-xs font-bold text-brand-text hover:underline whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-brand-tint/60 transition-colors shrink-0 cursor-pointer"
            >
              <span>{isExpanded ? "Thu gọn" : "Xem tất cả"}</span>
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "-rotate-90" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {/* Unboxed 5-Column Editorial Video Tiles / Skeleton / Isolated Error */}
      {isLoadingCards ? (
        <MyVideoLibrarySkeleton cardsOnly count={5} from={2} />
      ) : loadError && videos.length === 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/5 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-main">
                Không thể tải danh sách video thư viện
              </p>
              <p className="text-xs text-sub truncate">{loadError}</p>
            </div>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/50 text-xs font-bold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          )}
        </div>
      ) : videos.length === 0 ? (
        <div className="py-12 text-center space-y-3 max-w-md mx-auto">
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
          {(searchQuery.trim() !== "" || selectedFilter !== "all" || selectedCategory !== "Tất cả") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedFilter("all");
                setSelectedCategory("Tất cả");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-theme bg-surface-input/70 hover:bg-surface text-xs font-semibold text-main hover:text-brand-text transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          )}
        </div>
      ) : (
        <div key={`${selectedFilter}-${selectedCategory}`} className={`${EDITORIAL_GRID_5_CLASS} animate-section-reveal`}>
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
                    className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 shrink-0 transition-all duration-300 ${
                      isActive
                        ? "ring-2 ring-brand"
                        : "ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-brand/40"
                    }`}
                  >
                    {fallbackThumbs[video.id] ? (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[var(--xp-brand)] to-slate-950 flex flex-col items-start justify-end p-3 text-left select-none">
                        <span className="text-sky-200 text-[0.6875rem] font-semibold truncate max-w-full">
                          {video.authorName}
                        </span>
                        <p className="text-white text-xs font-bold font-display line-clamp-1">
                          {video.title}
                        </p>
                      </div>
                    ) : (
                      <>
                        {!loadedThumbs[video.id] && (
                          <ShimmerBox className="absolute inset-0 w-full h-full rounded-none pointer-events-none" />
                        )}
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          decoding="async"
                          onLoad={(e) => {
                            if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth <= 120) {
                              setFallbackThumbs((prev) => ({ ...prev, [video.id]: true }));
                            } else {
                              setLoadedThumbs((prev) => ({ ...prev, [video.id]: true }));
                            }
                          }}
                          onError={() => {
                            setFallbackThumbs((prev) => ({ ...prev, [video.id]: true }));
                          }}
                          className={`w-full h-full object-cover group-hover:scale-[1.03] transition-[opacity,transform] duration-300 ${
                            loadedThumbs[video.id] ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </>
                    )}

                    {/* Subtle Hover Play Pill */}
                    <div
                      className={`absolute inset-0 bg-slate-950/15 transition-opacity flex items-center justify-center ${
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-brand/90 text-white flex items-center justify-center backdrop-blur-xs">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>

                    <span className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded bg-slate-950/80 text-white text-[0.6875rem] font-mono font-bold tabular-nums">
                      {video.duration}
                    </span>

                    {showPersonalProgress && video.progressPercent > 0 && (
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-950/40 overflow-hidden">
                        <div
                          className="h-full bg-brand"
                          style={{ width: `${video.progressPercent}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Open Editorial Metadata & Title */}
                  <div className="pt-2.5 space-y-1 w-full min-w-0">
                    <div className="flex items-center gap-1.5 h-4 text-[0.6875rem] sm:text-xs font-medium text-sub min-w-0">
                      <span className="font-mono font-bold text-brand-text shrink-0">
                        {LEVEL_LABELS_VI[video.level] || video.level}
                      </span>
                      <span className="text-muted-theme">·</span>
                      <span className="truncate">{CATEGORY_LABELS[video.category] || video.category}</span>
                      {showPersonalProgress && video.progressPercent > 0 && (
                        <span className="ml-auto font-mono font-bold tabular-nums text-brand-text shrink-0">
                          {video.progressPercent}%
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs sm:text-[0.84375rem] font-bold text-main group-hover:text-brand-text font-display line-clamp-2 leading-snug min-h-[2.75em] transition-colors">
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

                  <div className="flex items-center gap-1 shrink-0">
                    {(() => {
                      const favActive = showPersonalProgress && video.isFavorite;
                      return (
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(video.id)}
                          aria-label={favActive ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}
                          title={favActive ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}
                          className={`w-8 h-8 sm:w-7 sm:h-7 rounded-full inline-flex items-center justify-center hover:bg-surface-hover transition-colors cursor-pointer ${
                            favActive
                              ? "text-amber-500"
                              : "text-slate-400 hover:text-amber-500"
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${favActive ? "fill-current" : ""}`} />
                        </button>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(video.id)}
                      aria-label="Xóa khỏi danh sách"
                      title="Xóa khỏi danh sách"
                      className="w-8 h-8 sm:w-7 sm:h-7 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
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
