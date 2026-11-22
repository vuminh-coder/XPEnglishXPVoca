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
    <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
      {/* Unboxed Library Header + Status Filter Pills + Search Input */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-display shrink-0">
              Thư viện bài học
            </h2>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: "all" as const, label: "Tất cả" },
                { id: "learning" as const, label: "Đang học" },
                { id: "done" as const, label: "Đã xong" },
                { id: "favorite" as const, label: "Yêu thích", isFav: true },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1 border ${
                    selectedFilter === f.id
                      ? "bg-[#0059bb] text-white border-[#0059bb]"
                      : "bg-slate-100/80 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-slate-800 hover:border-[#0059bb]/40"
                  }`}
                >
                  <span>{f.label}</span>
                  {f.isFav && (
                    <Star
                      className={`w-3 h-3 ${
                        selectedFilter === "favorite"
                          ? "fill-amber-300 text-amber-300"
                          : "fill-amber-400 text-amber-400"
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="hidden sm:block w-full lg:w-72 shrink-0">
            <label htmlFor="video-search-input" className="sr-only">
              Tìm kiếm video bài học
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="video-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm video hoặc tên kênh..."
                className="w-full h-9 pl-9 pr-3.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:border-[#0059bb] focus:ring-1 focus:ring-[#0059bb] focus:outline-hidden transition-colors placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Unboxed Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400 border border-blue-200/80 dark:border-blue-800/60"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60 border border-transparent"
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
          <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <Video className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
              Không tìm thấy video nào
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
                  className="text-left flex flex-col flex-1 w-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0059bb] rounded-xl"
                >
                  {/* Clean Unboxed Thumbnail (Zero permanent middle-face circles or top star overlays) */}
                  <div
                    data-testid="editorial-card-thumb"
                    className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 shrink-0 transition-all duration-300 ${
                      isActive
                        ? "ring-2 ring-[#0059bb] dark:ring-sky-400"
                        : "ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-[#0059bb]/40 dark:lg:group-hover:ring-sky-400/40"
                    }`}
                  >
                    {fallbackThumbs[video.id] ? (
                      <div className="w-full h-full bg-gradient-to-br from-[#003b80] via-[#0059bb] to-slate-900 flex flex-col items-start justify-end p-3 text-left select-none">
                        <span className="text-sky-200 text-[11px] font-semibold truncate max-w-full">
                          {video.authorName}
                        </span>
                        <p className="text-white text-xs font-bold font-display line-clamp-1">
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
                      className={`absolute inset-0 bg-slate-950/15 transition-opacity flex items-center justify-center ${
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#0059bb]/90 text-white flex items-center justify-center backdrop-blur-xs">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>

                    <span className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded bg-slate-950/80 text-white text-[11px] font-mono font-bold tabular-nums">
                      {video.duration}
                    </span>

                    {video.progressPercent > 0 && (
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-950/40 overflow-hidden">
                        <div
                          className="h-full bg-[#0059bb]"
                          style={{ width: `${video.progressPercent}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Open Editorial Metadata & Title */}
                  <div className="pt-2.5 space-y-1 w-full min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 min-w-0">
                      <span className="font-mono font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
                        {LEVEL_LABELS_VI[video.level] || video.level}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="truncate">{CATEGORY_LABELS[video.category] || video.category}</span>
                      {video.progressPercent > 0 && (
                        <span className="ml-auto font-mono font-bold tabular-nums text-[#0059bb] dark:text-sky-400 shrink-0">
                          {video.progressPercent}%
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-sky-400 font-display line-clamp-2 leading-snug transition-colors">
                      {video.title}
                    </h3>
                  </div>
                </button>

                {/* Subtle Sibling Footer Row (Channel + Quick Favorite/Delete) */}
                <div className="pt-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">
                    {isActive ? (
                      <span className="font-semibold text-[#0059bb] dark:text-sky-400">Đang phát</span>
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
                      className={`p-1 rounded-md transition-colors cursor-pointer ${
                        video.isFavorite
                          ? "text-amber-500"
                          : "text-slate-400 hover:text-amber-500"
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${video.isFavorite ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(video.id)}
                      aria-label="Xóa khỏi danh sách"
                      title="Xóa khỏi danh sách"
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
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
