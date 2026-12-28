export type MyVideoCategory =
  | "Business"
  | "Communication"
  | "TED Talks"
  | "Movies"
  | "News"
  | "IELTS/TOEIC"
  | "General";

export type MyVideoLevel = "Easy" | "Medium" | "Hard";

export type MyVideoFilterType = "all" | "learning" | "done" | "favorite";

export interface MyVideoCardItem {
  id: string;
  youtubeUrl: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
  duration: string;
  category: MyVideoCategory;
  level: MyVideoLevel;
  savedAt: string;
  progressPercent: number;
  lastSubIndex?: number;
  isFavorite: boolean;
  updatedAt?: string;
}

export const MYVIDEO_DEFAULT_LIBRARY_LIMIT = 15;
export const MYVIDEO_ALL_LIBRARY_LIMIT = 150;

export const MYVIDEO_CATEGORY_SET = new Set<MyVideoCategory>([
  "Business",
  "Communication",
  "TED Talks",
  "Movies",
  "News",
  "IELTS/TOEIC",
  "General",
]);

export const MYVIDEO_CATEGORIES: readonly string[] = [
  "Tất cả",
  "Communication",
  "TED Talks",
  "Business",
  "Movies",
  "News",
  "IELTS/TOEIC",
  "General",
];

export const MYVIDEO_FILTER_TABS: ReadonlyArray<{
  id: MyVideoFilterType;
  label: string;
  isFav?: boolean;
}> = [
  { id: "all", label: "Tất cả" },
  { id: "learning", label: "Đang học" },
  { id: "done", label: "Đã xong" },
  { id: "favorite", label: "Yêu thích", isFav: true },
];

export function normalizeMyVideoCategory(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed || trimmed === "all" || trimmed === "Tất cả") return "Tất cả";
  return MYVIDEO_CATEGORY_SET.has(trimmed as MyVideoCategory) ? trimmed : "Tất cả";
}

export function normalizeMyVideoFilter(raw?: string | null): MyVideoFilterType {
  if (raw === "learning" || raw === "done" || raw === "favorite") {
    return raw;
  }
  return "all";
}

export function pickMyVideoCardItem<T extends MyVideoCardItem>(video: T): MyVideoCardItem {
  return {
    id: video.id,
    youtubeUrl: video.youtubeUrl,
    title: video.title,
    authorName: video.authorName || "YouTube Creator",
    thumbnailUrl: video.thumbnailUrl,
    duration: video.duration || "03:00",
    category: MYVIDEO_CATEGORY_SET.has(video.category) ? video.category : "General",
    level:
      video.level === "Easy" || video.level === "Hard" ? video.level : "Medium",
    savedAt: video.savedAt,
    progressPercent: Math.max(0, Math.min(100, Number(video.progressPercent) || 0)),
    ...(typeof video.lastSubIndex === "number"
      ? { lastSubIndex: Math.max(0, video.lastSubIndex) }
      : {}),
    isFavorite: Boolean(video.isFavorite),
    ...(video.updatedAt ? { updatedAt: video.updatedAt } : {}),
  };
}

export function filterMyVideoCards<T extends MyVideoCardItem>(
  items: T[],
  query: {
    category?: string;
    filter?: MyVideoFilterType;
    search?: string;
  }
): T[] {
  const normCategory = normalizeMyVideoCategory(query.category);
  const normFilter = normalizeMyVideoFilter(query.filter);
  const needle = (query.search || "").trim().toLowerCase();

  return items.filter((item) => {
    if (normCategory !== "Tất cả" && item.category !== normCategory) {
      return false;
    }
    if (needle) {
      const hayTitle = (item.title || "").toLowerCase();
      const hayAuthor = (item.authorName || "").toLowerCase();
      if (!hayTitle.includes(needle) && !hayAuthor.includes(needle)) {
        return false;
      }
    }
    if (normFilter === "learning") {
      return item.progressPercent > 0 && item.progressPercent < 100;
    }
    if (normFilter === "done") {
      return item.progressPercent >= 100;
    }
    if (normFilter === "favorite") {
      return Boolean(item.isFavorite);
    }
    return true;
  });
}
