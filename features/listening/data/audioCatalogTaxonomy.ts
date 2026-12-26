import type { Prisma } from "@prisma/client";

export type AudioSectionSlug =
  | "daily-life"
  | "travel-culture"
  | "business-career"
  | "tech-academic"
  | "toeic";

export type AudioTopicSlug = "all" | AudioSectionSlug | "completed";
export type AudioLevelFilter = "Tất cả" | "A1-A2" | "B1-B2" | "C1-C2";
export type AudioSortOption = "popular" | "shortest" | "title_asc";

export interface AudioTopicSummary {
  slug: AudioSectionSlug;
  name: string;
  orderIndex: number;
  lessonsCount: number;
}

export const AUDIO_TOPIC_META: Record<
  AudioSectionSlug,
  { slug: AudioSectionSlug; name: string }
> = {
  "daily-life": { slug: "daily-life", name: "Giao tiếp & Đời sống" },
  "travel-culture": { slug: "travel-culture", name: "Du lịch & Khám phá" },
  "business-career": { slug: "business-career", name: "Công việc & Kinh doanh" },
  "tech-academic": { slug: "tech-academic", name: "Công nghệ & Học thuật" },
  toeic: { slug: "toeic", name: "Luyện nghe TOEIC" },
};

export const DICTATION_AUDIO_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life",
  "travel-culture",
  "toeic",
  "business-career",
  "tech-academic",
];

export const SHADOWING_AUDIO_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life",
  "travel-culture",
  "business-career",
  "tech-academic",
  "toeic",
];

export const DEFAULT_AUDIO_TOPIC_COUNTS: Record<AudioSectionSlug, number> = {
  "daily-life": 17,
  "travel-culture": 19,
  "business-career": 31,
  "tech-academic": 27,
  toeic: 26,
};

export function getAudioTopicOrderForMode(
  practiceMode: "dictation" | "shadowing"
): AudioSectionSlug[] {
  return practiceMode === "shadowing"
    ? SHADOWING_AUDIO_TOPIC_ORDER
    : DICTATION_AUDIO_TOPIC_ORDER;
}

export function getDefaultAudioTopicsForMode(
  practiceMode: "dictation" | "shadowing"
): AudioTopicSummary[] {
  return getAudioTopicOrderForMode(practiceMode).map((slug, idx) => ({
    slug,
    name: AUDIO_TOPIC_META[slug].name,
    orderIndex: idx,
    lessonsCount: DEFAULT_AUDIO_TOPIC_COUNTS[slug],
  }));
}

export function isValidAudioSectionSlug(slug: string): slug is AudioSectionSlug {
  return slug in AUDIO_TOPIC_META;
}

const TRAVEL_KEYWORDS = [
  "flight",
  "airport",
  "runway",
  "boarding",
  "airline",
  "aircraft",
  "hotel",
  "housekeeping",
  "resort",
  "cruise",
  "retreat",
  "venue",
  "convention",
  "concierge",
  "check-in",
  "directions",
  "metro",
  "train ticket",
  "passport",
] as const;

const TOEIC_LOGISTICS_KEYWORDS = [
  "supply chain",
  "inventory",
  "warehouse",
  "customs",
  "tariff",
  "bill of lading",
  "freight",
  "incoterms",
  "port congestion",
  "container",
  "letter of credit",
  "assembly line",
  "courier",
  "fleet",
  "fulfillment",
  "intermodal",
  "cargo",
  "safety audit",
  "safety compliance",
  "project timeline",
  "agricultural commodities",
  "shipping",
] as const;

const TECH_KEYWORDS = [
  "cloud",
  "devops",
  "cybersecurity",
  "phishing",
  "api gateway",
  "software",
  "data analytics",
  "ui/ux",
  "video game",
  "edtech",
  "payment gateway",
  "fraud",
  "it security",
  "it project",
  "system downtime",
  "5g",
  "fiber optic",
  "artificial intelligence",
  "neural",
  "fintech",
  "solar",
  "wind turbine",
  "renewable",
  "nuclear",
  "battery",
  "pharmaceutical",
  "clinical",
  "pharma",
  "doctor",
  "patent",
  "trademark",
  "thesis",
  "university",
  "agritech",
  "smart farming",
  "sustainability",
  "radiation",
] as const;

const BUSINESS_KEYWORDS = [
  "marketing",
  "sales",
  "product launch",
  "onboarding",
  "budget",
  "expense",
  "financial",
  "revenue",
  "performance review",
  "client meeting",
  "interview",
  "recruitment",
  "upskilling",
  "leadership",
  "workplace",
  "press conference",
  "crisis",
  "rebranding",
  "earnings",
  "dividend",
  "mutual fund",
  "venture capital",
  "acquisition",
  "due diligence",
  "loan",
  "credit",
  "tax audit",
  "insurance",
  "legal contract",
  "nondisclosure",
  "risk assessment",
  "commercial lease",
  "commercial property",
  "office relocation",
  "office building",
  "conference keynote",
  "central bank",
  "packaging",
  "supplier",
  "export",
] as const;

const DAILY_KEYWORDS = [
  "bakery",
  "breakfast",
  "brunch",
  "café",
  "coffee",
  "grocery",
  "shopping",
  "retail store",
  "apparel",
  "warranty",
  "loyalty program",
  "wellness",
  "gym",
  "fitness",
  "yoga",
  "pharmacy",
  "cold medicine",
  "roommate",
  "chores",
  "takeout",
  "allergy",
  "apartment hunting",
  "lease utilities",
  "internet outage",
  "minimalist",
  "digital detox",
  "etiquette",
  "hosting guests",
  "health insurance",
  "customer support",
  "customer care",
  "refund",
  "restaurant",
  "menu",
  "open house",
  "mortgage",
  "residential property",
  "parking",
  "facility maintenance",
  "hvac",
  "family",
  "morning routine",
  "evening chores",
  "apartment",
  "emotions",
  "hobbies",
  "weather",
  "colors",
  "numbers",
  "greetings",
  "organic agriculture",
  "cattle",
  "media production",
] as const;

function hasAnyKeyword(text: string, keywords: readonly string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

export function resolveAudioTopicSlug(lesson: {
  category?: string | null;
  title?: string | null;
}): AudioSectionSlug {
  const cat = String(lesson?.category || "").trim().toLowerCase();
  const title = String(lesson?.title || "").trim().toLowerCase();
  const combined = `${cat} ${title}`;

  if (
    cat === "travel" ||
    cat.includes("travel") ||
    cat.includes("hospitality") ||
    cat.includes("tourism") ||
    hasAnyKeyword(combined, TRAVEL_KEYWORDS)
  ) {
    return "travel-culture";
  }

  if (
    cat.includes("logistics") ||
    hasAnyKeyword(combined, TOEIC_LOGISTICS_KEYWORDS)
  ) {
    return "toeic";
  }

  if (
    cat === "technology" ||
    cat.includes("tech") ||
    cat.includes("healthcare") ||
    cat.includes("software") ||
    cat.includes("academic") ||
    cat.includes("ai &") ||
    cat === "ai" ||
    cat.includes("energy") ||
    cat.includes("science") ||
    hasAnyKeyword(combined, TECH_KEYWORDS)
  ) {
    return "tech-academic";
  }

  if (
    cat.includes("business") ||
    cat.includes("career") ||
    cat.includes("work") ||
    cat.includes("office") ||
    cat.includes("finance") ||
    cat.includes("startup") ||
    cat.includes("investment") ||
    cat.includes("pr &") ||
    cat.includes("leadership") ||
    cat.includes("m&a") ||
    hasAnyKeyword(combined, BUSINESS_KEYWORDS)
  ) {
    return "business-career";
  }

  if (
    cat === "daily life" ||
    cat === "daily conversations" ||
    cat === "shopping" ||
    cat === "lifestyle" ||
    cat === "nature" ||
    hasAnyKeyword(combined, DAILY_KEYWORDS)
  ) {
    return "daily-life";
  }

  if (cat.includes("toeic") || cat.includes("ielts")) {
    return "toeic";
  }

  return "daily-life";
}

function buildCombinedKeywordOr(
  keywords: readonly string[]
): Prisma.ListeningLessonWhereInput[] {
  const out: Prisma.ListeningLessonWhereInput[] = [];
  for (const kw of keywords) {
    out.push({ category: { contains: kw, mode: "insensitive" } });
    out.push({ title: { contains: kw, mode: "insensitive" } });
  }
  return out;
}

const TRAVEL_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { contains: "travel", mode: "insensitive" } },
    { category: { contains: "hospitality", mode: "insensitive" } },
    { category: { contains: "tourism", mode: "insensitive" } },
    ...buildCombinedKeywordOr(TRAVEL_KEYWORDS),
  ],
};

const TOEIC_LOGISTICS_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { contains: "logistics", mode: "insensitive" } },
    ...buildCombinedKeywordOr(TOEIC_LOGISTICS_KEYWORDS),
  ],
};

const TECH_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { equals: "technology", mode: "insensitive" } },
    { category: { contains: "tech", mode: "insensitive" } },
    { category: { contains: "healthcare", mode: "insensitive" } },
    { category: { contains: "software", mode: "insensitive" } },
    { category: { contains: "academic", mode: "insensitive" } },
    { category: { contains: "ai &", mode: "insensitive" } },
    { category: { equals: "ai", mode: "insensitive" } },
    { category: { contains: "energy", mode: "insensitive" } },
    { category: { contains: "science", mode: "insensitive" } },
    ...buildCombinedKeywordOr(TECH_KEYWORDS),
  ],
};

const BUSINESS_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { contains: "business", mode: "insensitive" } },
    { category: { contains: "career", mode: "insensitive" } },
    { category: { contains: "work", mode: "insensitive" } },
    { category: { contains: "office", mode: "insensitive" } },
    { category: { contains: "finance", mode: "insensitive" } },
    { category: { contains: "startup", mode: "insensitive" } },
    { category: { contains: "investment", mode: "insensitive" } },
    { category: { contains: "pr &", mode: "insensitive" } },
    { category: { contains: "leadership", mode: "insensitive" } },
    { category: { contains: "m&a", mode: "insensitive" } },
    ...buildCombinedKeywordOr(BUSINESS_KEYWORDS),
  ],
};

const DAILY_EXPLICIT_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { equals: "daily life", mode: "insensitive" } },
    { category: { equals: "daily conversations", mode: "insensitive" } },
    { category: { equals: "shopping", mode: "insensitive" } },
    { category: { equals: "lifestyle", mode: "insensitive" } },
    { category: { equals: "nature", mode: "insensitive" } },
    ...buildCombinedKeywordOr(DAILY_KEYWORDS),
  ],
};

const TOEIC_OR_IELTS_CAT_RAW_WHERE: Prisma.ListeningLessonWhereInput = {
  OR: [
    { category: { contains: "toeic", mode: "insensitive" } },
    { category: { contains: "ielts", mode: "insensitive" } },
  ],
};

/**
 * Constructs a Prisma `where` clause whose matched set is strictly equivalent
 * to `resolveAudioTopicSlug(lesson) === topic` (priority-ordered cascade).
 */
export function buildAudioTopicPrismaWhere(
  topic: AudioSectionSlug
): Prisma.ListeningLessonWhereInput {
  if (topic === "travel-culture") {
    return TRAVEL_RAW_WHERE;
  }

  if (topic === "tech-academic") {
    return {
      AND: [
        TECH_RAW_WHERE,
        { NOT: { OR: [TRAVEL_RAW_WHERE, TOEIC_LOGISTICS_RAW_WHERE] } },
      ],
    };
  }

  if (topic === "business-career") {
    return {
      AND: [
        BUSINESS_RAW_WHERE,
        {
          NOT: {
            OR: [TRAVEL_RAW_WHERE, TOEIC_LOGISTICS_RAW_WHERE, TECH_RAW_WHERE],
          },
        },
      ],
    };
  }

  if (topic === "toeic") {
    return {
      OR: [
        {
          AND: [TOEIC_LOGISTICS_RAW_WHERE, { NOT: TRAVEL_RAW_WHERE }],
        },
        {
          AND: [
            TOEIC_OR_IELTS_CAT_RAW_WHERE,
            {
              NOT: {
                OR: [
                  TRAVEL_RAW_WHERE,
                  TOEIC_LOGISTICS_RAW_WHERE,
                  TECH_RAW_WHERE,
                  BUSINESS_RAW_WHERE,
                  DAILY_EXPLICIT_RAW_WHERE,
                ],
              },
            },
          ],
        },
      ],
    };
  }

  // `daily-life`: explicit daily branch (excluding earlier branches) OR catch-all fallback
  return {
    OR: [
      {
        AND: [
          DAILY_EXPLICIT_RAW_WHERE,
          {
            NOT: {
              OR: [
                TRAVEL_RAW_WHERE,
                TOEIC_LOGISTICS_RAW_WHERE,
                TECH_RAW_WHERE,
                BUSINESS_RAW_WHERE,
              ],
            },
          },
        ],
      },
      {
        NOT: {
          OR: [
            TRAVEL_RAW_WHERE,
            TOEIC_LOGISTICS_RAW_WHERE,
            TECH_RAW_WHERE,
            BUSINESS_RAW_WHERE,
            DAILY_EXPLICIT_RAW_WHERE,
            TOEIC_OR_IELTS_CAT_RAW_WHERE,
          ],
        },
      },
    ],
  };
}

export function buildAudioModeIsolationAndConditions(): Prisma.ListeningLessonWhereInput[] {
  return [
    { NOT: { id: { startsWith: "vid_" } } },
    { NOT: { id: { startsWith: "yt_" } } },
    { NOT: { id: { startsWith: "video_" } } },
    { NOT: { id: { startsWith: "mov_" } } },
    { NOT: { id: { startsWith: "youtube_" } } },
    { NOT: { audioUrl: { contains: "youtube.com", mode: "insensitive" } } },
    { NOT: { audioUrl: { contains: "youtu.be", mode: "insensitive" } } },
  ];
}

export function matchesAudioLevelFilter(
  lessonLevel: string | undefined | null,
  filter: string | undefined | null
): boolean {
  if (!filter || filter === "Tất cả" || filter === "ALL") return true;
  const lvl = String(lessonLevel || "B1").trim().toUpperCase();
  if (filter === "A1-A2") {
    return (
      lvl.includes("A1") ||
      lvl.includes("A2") ||
      lvl.includes("EASY") ||
      lvl.includes("BASIC") ||
      lvl.includes("BEGINNER")
    );
  }
  if (filter === "B1-B2") {
    return (
      lvl.includes("INTERMEDIATE") ||
      lvl === "B1" ||
      lvl === "B2" ||
      lvl === "B1-B2"
    );
  }
  if (filter === "C1-C2") {
    return (
      lvl.includes("HARD") ||
      lvl.includes("ADVANCED") ||
      lvl === "C1" ||
      lvl === "C2" ||
      lvl === "C1-C2"
    );
  }
  return lvl === String(filter).trim().toUpperCase();
}

export function buildAudioLevelPrismaWhere(
  levelFilter: string | undefined | null
): Prisma.ListeningLessonWhereInput | null {
  if (!levelFilter || levelFilter === "Tất cả" || levelFilter === "ALL") {
    return null;
  }
  const normalized = levelFilter.trim();
  if (normalized === "A1-A2") {
    return {
      OR: [
        { level: { contains: "A1", mode: "insensitive" } },
        { level: { contains: "A2", mode: "insensitive" } },
        { level: { contains: "Easy", mode: "insensitive" } },
        { level: { contains: "Basic", mode: "insensitive" } },
        { level: { contains: "Beginner", mode: "insensitive" } },
      ],
    };
  }
  if (normalized === "B1-B2") {
    return {
      OR: [
        { level: { contains: "Intermediate", mode: "insensitive" } },
        { level: { equals: "B1", mode: "insensitive" } },
        { level: { equals: "B2", mode: "insensitive" } },
        { level: { equals: "B1-B2", mode: "insensitive" } },
      ],
    };
  }
  if (normalized === "C1-C2") {
    return {
      OR: [
        { level: { contains: "Hard", mode: "insensitive" } },
        { level: { contains: "Advanced", mode: "insensitive" } },
        { level: { equals: "C1", mode: "insensitive" } },
        { level: { equals: "C2", mode: "insensitive" } },
        { level: { equals: "C1-C2", mode: "insensitive" } },
      ],
    };
  }
  return { level: normalized };
}

export function translateCategoryLabel(cat?: string): string {
  if (!cat) return "Giao tiếp hàng ngày";
  const map: Record<string, string> = {
    "Daily Conversations": "Giao tiếp hàng ngày",
    "Daily Life": "Đời sống hàng ngày",
    "Business & Work": "Công sở & Kinh doanh",
    Business: "Kinh doanh & Công sở",
    "Business Leadership": "Lãnh đạo & Điều hành",
    "Travel & Culture": "Du lịch & Văn hóa",
    Travel: "Du lịch & Khám phá",
    "Travel & Business": "Du lịch & Công tác",
    "Hospitality & Travel": "Lưu trú & Du lịch",
    Shopping: "Mua sắm & Đời sống",
    Healthcare: "Y tế & Sức khỏe",
    "Healthcare & Medicine": "Y tế & Y khoa",
    "Science & Tech": "Khoa học & Công nghệ",
    Technology: "Công nghệ & Đổi mới",
    "Software Engineering & Cloud": "Kỹ thuật phần mềm",
    "AI & Modern Ethics": "AI & Đạo đức số",
    "Health & Lifestyle": "Sức khỏe & Lối sống",
    Lifestyle: "Phong cách sống",
    Education: "Giáo dục & Học đường",
    Nature: "Thiên nhiên & Môi trường",
    Career: "Phát triển sự nghiệp",
    Finance: "Tài chính cá nhân",
    "Corporate Finance & M&A": "Tài chính doanh nghiệp",
    "Logistics & Trade": "Chuỗi cung ứng & Thương mại",
    "Startups & Investment": "Khởi nghiệp & Đầu tư",
    "Energy & Sustainability": "Năng lượng & Bền vững",
    "PR & Communications": "Truyền thông & PR",
    "Academic & IELTS": "Học thuật & IELTS",
    "Academic & Higher Education": "Giáo dục đại học",
    Academic: "Học thuật & Nghiên cứu",
    "News & Society": "Tin tức & Xã hội",
    Entertainment: "Giải trí & Phim ảnh",
    "Toeic Listening Part 1": "TOEIC Nghe • Part 1",
    "Toeic Listening Part 2": "TOEIC Nghe • Part 2",
    "Toeic Listening Part 3": "TOEIC Nghe • Part 3",
    "Toeic Listening Part 4": "TOEIC Nghe • Part 4",
    "TOEIC Part 1": "TOEIC Nghe • Part 1",
    "TOEIC Part 2": "TOEIC Nghe • Part 2",
    "TOEIC Part 3": "TOEIC Nghe • Part 3",
    "TOEIC Part 4": "TOEIC Nghe • Part 4",
    "Ielts Listening Section 1": "IELTS Nghe • Section 1",
    "Ielts Listening Section 2": "IELTS Nghe • Section 2",
    "Ielts Listening Section 3": "IELTS Nghe • Section 3",
    "Ielts Listening Section 4": "IELTS Nghe • Section 4",
  };
  return map[cat] || cat;
}

export function formatAudioCardCategory(
  rawCat: string | undefined,
  topicSlug: AudioSectionSlug
): string {
  const catLower = String(rawCat || "").toLowerCase();
  if (catLower.includes("toeic") && topicSlug !== "toeic") {
    const shortTopicMap: Record<AudioSectionSlug, string> = {
      "daily-life": "Đời sống • TOEIC",
      "travel-culture": "Du lịch • TOEIC",
      "business-career": "Kinh doanh • TOEIC",
      "tech-academic": "Công nghệ • TOEIC",
      toeic: "TOEIC Nghe",
    };
    return shortTopicMap[topicSlug];
  }
  return translateCategoryLabel(rawCat);
}

export function parseDurationToSeconds(duration?: string | number): number {
  if (typeof duration === "number" && Number.isFinite(duration)) return duration;
  const raw = String(duration || "").trim().toLowerCase();
  if (!raw) return 9999;
  if (raw.includes(":")) {
    const parts = raw
      .split(":")
      .map((p) => parseInt(p.replace(/\D/g, ""), 10));
    if (
      parts.length === 2 &&
      !Number.isNaN(parts[0]) &&
      !Number.isNaN(parts[1])
    ) {
      return parts[0] * 60 + parts[1];
    }
  }
  const num = parseFloat(raw.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(num)) return 9999;
  if (raw.includes("min") || raw.includes("phút") || raw.includes("m")) {
    return Math.round(num * 60);
  }
  return Math.round(num);
}

export function prioritizeCuratedLessonsFirst<T extends { id?: string | number }>(
  items: T[]
): T[] {
  const curatedDialogs: T[] = [];
  const toeicDrills: T[] = [];
  for (const item of items) {
    const id = String(item?.id || "").toLowerCase();
    if (id.startsWith("listen_toeic_") || id.startsWith("toeic-")) {
      toeicDrills.push(item);
    } else {
      curatedDialogs.push(item);
    }
  }
  return [...curatedDialogs, ...toeicDrills];
}
