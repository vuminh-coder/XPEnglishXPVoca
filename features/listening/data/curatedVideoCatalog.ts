import { MockVideoCategory, MockVideoLesson } from "./types";
import {
  ALL_MODULAR_LESSONS,
  LESSON_REWRITE_THE_STARS,
  LESSON_KURZGESAGT_INTERSTELLAR,
  LESSON_DAILY_PETS,
  LESSON_BBC_SUNKEN_SHIP,
  LESSON_STEVE_JOBS,
  LESSON_TED_BILINGUAL_BRAIN,
  LESSON_BBC_WHY_WE_LAUGH,
  LESSON_AIRPORT_CHECKIN,
  LESSON_NATGEO_RENEWABLE_ENERGY,
  LESSON_JENSEN_HUANG,
  LESSON_OXFORD_FOOD_COOKING,
  LESSON_DAVID_ATTENBOROUGH_PLANET,
  LESSON_CAREERVIDZ_INTERVIEW,
  LESSON_RATATOUILLE_ANTON_EGO,
  LESSON_PSYCHOLOGY_OF_MONEY,
  LESSON_SIMON_SINEK,
  LESSON_OXFORD_MEETING,
  LESSON_JULIAN_TREASURE,
  LESSON_ALEX_GENDLER_LANGUAGES,
  LESSON_BBC_FOOD_MOOD,
  LESSON_BBC_LAUGHTER_MEDICINE,
  LESSON_HOTEL_CHECKIN,
  LESSON_RESTAURANT_ORDERING,
  LESSON_TED_SCIENCE_HABITS,
  LESSON_BUSINESS_PHONE_CALL,
  LESSON_MEDICAL_CONSULTATION,
} from "./lessons";
import { ALL_MODULAR_MOVIE_LESSONS } from "./topics";

function getVerifiedMovie(id: string): MockVideoLesson {
  const found = ALL_MODULAR_MOVIE_LESSONS.find((m) => m.id === id);
  if (!found) {
    throw new Error(`[curatedVideoCatalog] Missing verified movie lesson: ${id}`);
  }
  return found;
}

/**
 * Curated Video Catalog v2 — Rebuilt from scratch.
 * Every entry is empirically verified on YouTube (`playableInEmbed === true`, real `captionTracks`,
 * concise <= 11-min learning duration, synchronized segments, zero bloated 20-104m compilations).
 */

export type CuratedCategorySlug =
  | "daily-conversations"
  | "bbc-6-minute"
  | "ted-ed"
  | "career-tech"
  | "cinema-shorts";

const CATEGORY_META: Record<
  CuratedCategorySlug,
  { id: string; slug: CuratedCategorySlug; name: string; description: string; icon: string; orderIndex: number }
> = {
  "daily-conversations": {
    id: "cat_daily_conv",
    slug: "daily-conversations",
    name: "Giao tiếp & Đời sống",
    description: "Hội thoại ngắn 1–3 phút tại sân bay, khách sạn, nhà hàng, bệnh viện và sinh hoạt hàng ngày.",
    icon: "MessagesSquare",
    orderIndex: 0,
  },
  "bbc-6-minute": {
    id: "cat_bbc_6min",
    slug: "bbc-6-minute",
    name: "BBC 6 Minute English",
    description: "Nghe chép & nhại âm chuẩn Anh-Anh (RP) tốc độ vừa phải với phụ đề chuẩn từ BBC.",
    icon: "Radio",
    orderIndex: 1,
  },
  "ted-ed": {
    id: "cat_ted_ed",
    slug: "ted-ed",
    name: "TED-Ed & Diễn thuyết",
    description: "Bài nói truyền cảm hứng và kiến thức tư duy rõ chữ, giàu ngữ điệu thuyết trình.",
    icon: "Brain",
    orderIndex: 2,
  },
  "career-tech": {
    id: "cat_career_tech",
    slug: "career-tech",
    name: "Công việc & Học thuật",
    description: "Tiếng Anh công sở, phỏng vấn xin việc, họp trực tuyến, khoa học công nghệ và tài chính.",
    icon: "Briefcase",
    orderIndex: 3,
  },
  "cinema-shorts": {
    id: "cat_cinema_shorts",
    slug: "cinema-shorts",
    name: "Điện ảnh & Sitcom",
    description: "Trích đoạn phim & sitcom ngắn gọn dưới 11 phút có phụ đề chuẩn, luyện phản xạ ngữ điệu tự nhiên.",
    icon: "Film",
    orderIndex: 4,
  },
};

function normalizeCuratedLesson(
  lesson: MockVideoLesson,
  categorySlug: CuratedCategorySlug,
  supportedTypes: "DICTATION" | "SHADOWING" | "BOTH",
  overrides?: Partial<MockVideoLesson>
): MockVideoLesson {
  const cat = CATEGORY_META[categorySlug];
  return {
    ...lesson,
    ...overrides,
    categoryId: cat.id,
    categorySlug: cat.slug,
    categoryName: cat.name,
    supportedTypes,
  };
}

/**
 * 40 clean, verified YouTube video lessons organized into 5 clear study categories.
 */
export const CURATED_VIDEO_LESSONS: MockVideoLesson[] = [
  // 1. Giao tiếp & Đời sống (6 lessons) — Beginner-Friendly A2
  normalizeCuratedLesson(LESSON_AIRPORT_CHECKIN, "daily-conversations", "BOTH"),
  normalizeCuratedLesson(LESSON_HOTEL_CHECKIN, "daily-conversations", "BOTH"),
  normalizeCuratedLesson(LESSON_RESTAURANT_ORDERING, "daily-conversations", "BOTH"),
  normalizeCuratedLesson(LESSON_MEDICAL_CONSULTATION, "daily-conversations", "BOTH"),
  normalizeCuratedLesson(LESSON_OXFORD_FOOD_COOKING, "daily-conversations", "BOTH"),
  normalizeCuratedLesson(LESSON_DAILY_PETS, "daily-conversations", "DICTATION"),

  // 2. BBC 6 Minute English (4 lessons) — Structured Listening B1
  normalizeCuratedLesson(LESSON_BBC_WHY_WE_LAUGH, "bbc-6-minute", "BOTH"),
  normalizeCuratedLesson(LESSON_BBC_FOOD_MOOD, "bbc-6-minute", "BOTH"),
  normalizeCuratedLesson(LESSON_BBC_LAUGHTER_MEDICINE, "bbc-6-minute", "DICTATION"),
  normalizeCuratedLesson(LESSON_BBC_SUNKEN_SHIP, "bbc-6-minute", "DICTATION"),

  // 3. TED-Ed & Diễn thuyết (6 lessons) — B1-B2
  normalizeCuratedLesson(LESSON_TED_BILINGUAL_BRAIN, "ted-ed", "BOTH"),
  normalizeCuratedLesson(LESSON_ALEX_GENDLER_LANGUAGES, "ted-ed", "BOTH"),
  normalizeCuratedLesson(LESSON_TED_SCIENCE_HABITS, "ted-ed", "DICTATION"),
  normalizeCuratedLesson(LESSON_STEVE_JOBS, "ted-ed", "SHADOWING"),
  normalizeCuratedLesson(LESSON_JULIAN_TREASURE, "ted-ed", "SHADOWING"),
  normalizeCuratedLesson(LESSON_SIMON_SINEK, "ted-ed", "SHADOWING"),

  // 4. Công việc & Học thuật (8 lessons) — B1-B2
  normalizeCuratedLesson(LESSON_CAREERVIDZ_INTERVIEW, "career-tech", "BOTH"),
  normalizeCuratedLesson(LESSON_BUSINESS_PHONE_CALL, "career-tech", "DICTATION"),
  normalizeCuratedLesson(LESSON_OXFORD_MEETING, "career-tech", "DICTATION"),
  normalizeCuratedLesson(LESSON_PSYCHOLOGY_OF_MONEY, "career-tech", "BOTH"),
  normalizeCuratedLesson(LESSON_JENSEN_HUANG, "career-tech", "SHADOWING"),
  normalizeCuratedLesson(LESSON_NATGEO_RENEWABLE_ENERGY, "career-tech", "DICTATION"),
  normalizeCuratedLesson(LESSON_DAVID_ATTENBOROUGH_PLANET, "career-tech", "SHADOWING"),
  normalizeCuratedLesson(LESSON_KURZGESAGT_INTERSTELLAR, "career-tech", "DICTATION"),

  // 5. Điện ảnh & Sitcom Chọn lọc (16 verified concise clips <= 10.5 min, cc:true, embed:true)
  normalizeCuratedLesson(getVerifiedMovie("mov_rom_08"), "cinema-shorts", "BOTH"),
  normalizeCuratedLesson(getVerifiedMovie("mov_rom_01"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_insp_01"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_insp_03"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_sit_01"), "cinema-shorts", "BOTH"),
  normalizeCuratedLesson(getVerifiedMovie("mov_sit_02"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_rom_11"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_rom_06"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_rom_12"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_insp_07"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_insp_09"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_insp_11"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_sit_12"), "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(LESSON_RATATOUILLE_ANTON_EGO, "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(LESSON_REWRITE_THE_STARS, "cinema-shorts", "SHADOWING"),
  normalizeCuratedLesson(getVerifiedMovie("mov_ani_11"), "cinema-shorts", "SHADOWING"),
];

export const CURATED_VIDEO_CATEGORIES: MockVideoCategory[] = Object.values(CATEGORY_META)
  .sort((a, b) => a.orderIndex - b.orderIndex)
  .map((cat) => ({
    ...cat,
    lessonsCount: CURATED_VIDEO_LESSONS.filter((l) => l.categorySlug === cat.slug).length,
  }));

export function getCuratedCategoriesForMode(
  mode?: "dictation" | "shadowing" | "all"
): MockVideoCategory[] {
  const pool = getCuratedLessonsForMode(mode);
  return Object.values(CATEGORY_META)
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((cat) => ({
      ...cat,
      lessonsCount: pool.filter((l) => l.categorySlug === cat.slug).length,
    }))
    .filter((cat) => cat.lessonsCount > 0);
}

export function getCuratedLessonsForMode(
  mode?: "dictation" | "shadowing" | "all"
): MockVideoLesson[] {
  if (!mode || mode === "all") return CURATED_VIDEO_LESSONS;
  if (mode === "dictation") {
    return CURATED_VIDEO_LESSONS.filter(
      (l) => l.supportedTypes === "DICTATION" || l.supportedTypes === "BOTH"
    );
  }
  return CURATED_VIDEO_LESSONS.filter(
    (l) => l.supportedTypes === "SHADOWING" || l.supportedTypes === "BOTH"
  );
}

/**
 * Resolves curated videos first, falling back to legacy modular lessons for direct deep-link IDs.
 */
export function findVideoLessonByKey(key: string): MockVideoLesson | undefined {
  if (!key) return undefined;
  const normalizedKey =
    key === "steve-jobs-stanford-commencement" ? "steve-jobs-stanford-stay-hungry" : key;

  return (
    CURATED_VIDEO_LESSONS.find(
      (l) => l.id === normalizedKey || l.slug === normalizedKey || l.externalId === normalizedKey
    ) ||
    ALL_MODULAR_LESSONS.find(
      (l) => l.id === normalizedKey || l.slug === normalizedKey || l.externalId === normalizedKey
    ) ||
    ALL_MODULAR_MOVIE_LESSONS.find(
      (l) => l.id === normalizedKey || l.slug === normalizedKey || l.externalId === normalizedKey
    )
  );
}
