import type { Prisma } from "@prisma/client";

export type AudioSectionSlug =
  | "daily-life-conversations"
  | "shopping-home-services"
  | "travel-hospitality"
  | "workplace-hr-leadership"
  | "finance-marketing-legal"
  | "tech-ai-software"
  | "health-energy-sustainability"
  | "toeic-logistics-supply-chain";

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
  "daily-life-conversations": {
    slug: "daily-life-conversations",
    name: "Giao tiếp & Sinh hoạt Đời sống",
  },
  "shopping-home-services": {
    slug: "shopping-home-services",
    name: "Mua sắm, Nhà ở & Dịch vụ",
  },
  "travel-hospitality": {
    slug: "travel-hospitality",
    name: "Du lịch, Hàng không & Khách sạn",
  },
  "workplace-hr-leadership": {
    slug: "workplace-hr-leadership",
    name: "Công sở, Nhân sự & Điều hành",
  },
  "finance-marketing-legal": {
    slug: "finance-marketing-legal",
    name: "Tài chính, Marketing & Pháp lý",
  },
  "tech-ai-software": {
    slug: "tech-ai-software",
    name: "Công nghệ, AI & Kỹ thuật số",
  },
  "health-energy-sustainability": {
    slug: "health-energy-sustainability",
    name: "Y khoa, Năng lượng & Bền vững",
  },
  "toeic-logistics-supply-chain": {
    slug: "toeic-logistics-supply-chain",
    name: "TOEIC Kho vận & Chuỗi cung ứng",
  },
};

export const LEGACY_AUDIO_TOPIC_ALIASES: Record<string, AudioSectionSlug> = {
  "daily-life": "daily-life-conversations",
  "travel-culture": "travel-hospitality",
  "business-career": "workplace-hr-leadership",
  "tech-academic": "tech-ai-software",
  toeic: "toeic-logistics-supply-chain",
};

export const DICTATION_AUDIO_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life-conversations",
  "shopping-home-services",
  "travel-hospitality",
  "toeic-logistics-supply-chain",
  "workplace-hr-leadership",
  "finance-marketing-legal",
  "tech-ai-software",
  "health-energy-sustainability",
];

export const SHADOWING_AUDIO_TOPIC_ORDER: AudioSectionSlug[] = [
  "daily-life-conversations",
  "travel-hospitality",
  "shopping-home-services",
  "workplace-hr-leadership",
  "tech-ai-software",
  "finance-marketing-legal",
  "health-energy-sustainability",
  "toeic-logistics-supply-chain",
];

/**
 * Deterministic 1:1 mapping for all 179 Audio lessons (16–41 lessons per topic, total = 179).
 * Prevents cross-category substring contamination (e.g. pharmacy ending up in Tech/Science
 * or agriculture ending up in Daily Conversations).
 */
export const AUDIO_LESSON_TOPIC_MAP: Record<string, AudioSectionSlug> = {
  // 1. Giao tiếp & Sinh hoạt Đời sống (41)
  listen_a1_001: "daily-life-conversations",
  listen_rm_u1_greetings: "daily-life-conversations",
  listen_rm_u2_intro: "daily-life-conversations",
  shadow_rm_u2_intro: "daily-life-conversations",
  listen_rm_u3_numbers: "daily-life-conversations",
  listen_rm_u4_colors: "daily-life-conversations",
  shadow_rm_u4_colors: "daily-life-conversations",
  listen_rm_u5_family: "daily-life-conversations",
  listen_rm_u6_daily: "daily-life-conversations",
  shadow_rm_u6_daily: "daily-life-conversations",
  listen_rm_u10_emotions: "daily-life-conversations",
  shadow_rm_u10_emotions: "daily-life-conversations",
  listen_rm_u11_time: "daily-life-conversations",
  shadow_rm_u12_animals: "daily-life-conversations",
  listen_rm_u13_body: "daily-life-conversations",
  listen_rm_u17_weather: "daily-life-conversations",
  listen_rm_u19_school: "daily-life-conversations",
  listen_rm_u21_hobbies: "daily-life-conversations",
  listen_dl_001: "daily-life-conversations",
  listen_dl_009: "daily-life-conversations",
  listen_dl_010: "daily-life-conversations",
  listen_dl_011: "daily-life-conversations",
  listen_dl_012: "daily-life-conversations",
  listen_dl_013: "daily-life-conversations",
  listen_dl_014: "daily-life-conversations",
  listen_dl_015: "daily-life-conversations",
  listen_dl_016: "daily-life-conversations",
  listen_dl_017: "daily-life-conversations",
  listen_dl_018: "daily-life-conversations",
  listen_dl_019: "daily-life-conversations",
  listen_dl_020: "daily-life-conversations",
  listen_dl_021: "daily-life-conversations",
  listen_dl_022: "daily-life-conversations",
  listen_dl_023: "daily-life-conversations",
  listen_dl_024: "daily-life-conversations",
  listen_dl_025: "daily-life-conversations",
  listen_dl_026: "daily-life-conversations",
  listen_dl_027: "daily-life-conversations",
  listen_dl_028: "daily-life-conversations",
  listen_dl_029: "daily-life-conversations",
  listen_dl_030: "daily-life-conversations",

  // 2. Mua sắm, Nhà ở & Dịch vụ (22)
  listen_a1_004: "shopping-home-services",
  listen_a1_005: "shopping-home-services",
  listen_003: "shopping-home-services",
  listen_rm_u7_home: "shopping-home-services",
  listen_rm_u14_clothes: "shopping-home-services",
  shadow_rm_u14_clothes: "shopping-home-services",
  shadow_rm_u18_shopping: "shopping-home-services",
  listen_dl_002: "shopping-home-services",
  listen_dl_003: "shopping-home-services",
  listen_dl_004: "shopping-home-services",
  listen_dl_005: "shopping-home-services",
  listen_dl_006: "shopping-home-services",
  listen_dl_007: "shopping-home-services",
  listen_dl_008: "shopping-home-services",
  listen_toeic_q3_003: "shopping-home-services",
  listen_toeic_q3_014: "shopping-home-services",
  listen_toeic_q3_019: "shopping-home-services",
  listen_toeic_q3_028: "shopping-home-services",
  listen_toeic_q3_061: "shopping-home-services",
  listen_toeic_q3_062: "shopping-home-services",
  listen_toeic_q3_067: "shopping-home-services",
  listen_toeic_q3_097: "shopping-home-services",

  // 3. Du lịch, Hàng không & Khách sạn (19)
  listen_a1_002: "travel-hospitality",
  listen_a1_003: "travel-hospitality",
  listen_002: "travel-hospitality",
  listen_rm_u16_transport: "travel-hospitality",
  shadow_rm_u16_transport: "travel-hospitality",
  shadow_rm_u24_airport: "travel-hospitality",
  shadow_ext_001: "travel-hospitality",
  shadow_ext_005: "travel-hospitality",
  listen_toeic_q3_027: "travel-hospitality",
  listen_toeic_q3_045: "travel-hospitality",
  listen_toeic_q3_060: "travel-hospitality",
  listen_toeic_q3_065: "travel-hospitality",
  listen_toeic_q3_072: "travel-hospitality",
  listen_toeic_q3_074: "travel-hospitality",
  listen_toeic_q3_081: "travel-hospitality",
  listen_toeic_q3_082: "travel-hospitality",
  listen_toeic_q3_092: "travel-hospitality",
  listen_toeic_q3_095: "travel-hospitality",
  listen_toeic_q3_101: "travel-hospitality",

  // 4. Công sở, Nhân sự & Điều hành (19)
  listen_001: "workplace-hr-leadership",
  listen_rm_u20_jobs: "workplace-hr-leadership",
  shadow_rm_u20_jobs: "workplace-hr-leadership",
  shadow_ext_002: "workplace-hr-leadership",
  shadow_ext_006: "workplace-hr-leadership",
  listen_toeic_q3_004: "workplace-hr-leadership",
  listen_toeic_q3_009: "workplace-hr-leadership",
  listen_toeic_q3_010: "workplace-hr-leadership",
  listen_toeic_q3_015: "workplace-hr-leadership",
  listen_toeic_q3_016: "workplace-hr-leadership",
  listen_toeic_q3_017: "workplace-hr-leadership",
  listen_toeic_q3_029: "workplace-hr-leadership",
  listen_toeic_q3_030: "workplace-hr-leadership",
  listen_toeic_q3_031: "workplace-hr-leadership",
  listen_toeic_q3_043: "workplace-hr-leadership",
  listen_toeic_q3_070: "workplace-hr-leadership",
  listen_toeic_q3_071: "workplace-hr-leadership",
  listen_toeic_q3_077: "workplace-hr-leadership",
  listen_toeic_q3_083: "workplace-hr-leadership",

  // 5. Tài chính, Marketing & Pháp lý (24)
  listen_c1_002: "finance-marketing-legal",
  shadow_ext_008: "finance-marketing-legal",
  shadow_ext_010: "finance-marketing-legal",
  shadow_ext_012: "finance-marketing-legal",
  listen_toeic_q3_001: "finance-marketing-legal",
  listen_toeic_q3_002: "finance-marketing-legal",
  listen_toeic_q3_005: "finance-marketing-legal",
  listen_toeic_q3_008: "finance-marketing-legal",
  listen_toeic_q3_011: "finance-marketing-legal",
  listen_toeic_q3_020: "finance-marketing-legal",
  listen_toeic_q3_037: "finance-marketing-legal",
  listen_toeic_q3_038: "finance-marketing-legal",
  listen_toeic_q3_039: "finance-marketing-legal",
  listen_toeic_q3_040: "finance-marketing-legal",
  listen_toeic_q3_041: "finance-marketing-legal",
  listen_toeic_q3_047: "finance-marketing-legal",
  listen_toeic_q3_049: "finance-marketing-legal",
  listen_toeic_q3_052: "finance-marketing-legal",
  listen_toeic_q3_066: "finance-marketing-legal",
  listen_toeic_q3_069: "finance-marketing-legal",
  listen_toeic_q3_076: "finance-marketing-legal",
  listen_toeic_q3_080: "finance-marketing-legal",
  listen_toeic_q3_084: "finance-marketing-legal",
  listen_toeic_q3_100: "finance-marketing-legal",

  // 6. Công nghệ, AI & Kỹ thuật số (19)
  listen_c1_001: "tech-ai-software",
  shadow_ext_004: "tech-ai-software",
  shadow_ext_009: "tech-ai-software",
  listen_toeic_q3_006: "tech-ai-software",
  listen_toeic_q3_012: "tech-ai-software",
  listen_toeic_q3_018: "tech-ai-software",
  listen_toeic_q3_021: "tech-ai-software",
  listen_toeic_q3_022: "tech-ai-software",
  listen_toeic_q3_023: "tech-ai-software",
  listen_toeic_q3_024: "tech-ai-software",
  listen_toeic_q3_025: "tech-ai-software",
  listen_toeic_q3_026: "tech-ai-software",
  listen_toeic_q3_055: "tech-ai-software",
  listen_toeic_q3_073: "tech-ai-software",
  listen_toeic_q3_075: "tech-ai-software",
  listen_toeic_q3_079: "tech-ai-software",
  listen_toeic_q3_087: "tech-ai-software",
  listen_toeic_q3_090: "tech-ai-software",
  listen_toeic_q3_096: "tech-ai-software",

  // 7. Y khoa, Năng lượng & Bền vững (16)
  shadow_ext_003: "health-energy-sustainability",
  shadow_ext_011: "health-energy-sustainability",
  listen_toeic_q3_013: "health-energy-sustainability",
  listen_toeic_q3_042: "health-energy-sustainability",
  listen_toeic_q3_048: "health-energy-sustainability",
  listen_toeic_q3_051: "health-energy-sustainability",
  listen_toeic_q3_058: "health-energy-sustainability",
  listen_toeic_q3_059: "health-energy-sustainability",
  listen_toeic_q3_064: "health-energy-sustainability",
  listen_toeic_q3_085: "health-energy-sustainability",
  listen_toeic_q3_086: "health-energy-sustainability",
  listen_toeic_q3_089: "health-energy-sustainability",
  listen_toeic_q3_091: "health-energy-sustainability",
  listen_toeic_q3_093: "health-energy-sustainability",
  listen_toeic_q3_094: "health-energy-sustainability",
  listen_toeic_q3_098: "health-energy-sustainability",

  // 8. TOEIC Kho vận & Chuỗi cung ứng (19)
  shadow_ext_007: "toeic-logistics-supply-chain",
  listen_toeic_q3_007: "toeic-logistics-supply-chain",
  listen_toeic_q3_032: "toeic-logistics-supply-chain",
  listen_toeic_q3_033: "toeic-logistics-supply-chain",
  listen_toeic_q3_034: "toeic-logistics-supply-chain",
  listen_toeic_q3_035: "toeic-logistics-supply-chain",
  listen_toeic_q3_036: "toeic-logistics-supply-chain",
  listen_toeic_q3_044: "toeic-logistics-supply-chain",
  listen_toeic_q3_046: "toeic-logistics-supply-chain",
  listen_toeic_q3_050: "toeic-logistics-supply-chain",
  listen_toeic_q3_053: "toeic-logistics-supply-chain",
  listen_toeic_q3_054: "toeic-logistics-supply-chain",
  listen_toeic_q3_056: "toeic-logistics-supply-chain",
  listen_toeic_q3_057: "toeic-logistics-supply-chain",
  listen_toeic_q3_063: "toeic-logistics-supply-chain",
  listen_toeic_q3_068: "toeic-logistics-supply-chain",
  listen_toeic_q3_078: "toeic-logistics-supply-chain",
  listen_toeic_q3_088: "toeic-logistics-supply-chain",
  listen_toeic_q3_099: "toeic-logistics-supply-chain",

  // Balanced A1-A2 & C1-C2 Multi-Accent Expansion (16)
  listen_bal_a1_01: "finance-marketing-legal",
  listen_bal_a1_02: "finance-marketing-legal",
  listen_bal_a1_03: "tech-ai-software",
  listen_bal_a1_04: "tech-ai-software",
  listen_bal_a1_05: "health-energy-sustainability",
  listen_bal_a1_06: "health-energy-sustainability",
  listen_bal_a1_07: "toeic-logistics-supply-chain",
  listen_bal_a1_08: "toeic-logistics-supply-chain",
  listen_bal_c1_01: "shopping-home-services",
  listen_bal_c1_02: "shopping-home-services",
  listen_bal_c1_03: "travel-hospitality",
  listen_bal_c1_04: "travel-hospitality",
  listen_bal_c1_05: "health-energy-sustainability",
  listen_bal_c1_06: "health-energy-sustainability",
  listen_bal_c1_07: "toeic-logistics-supply-chain",
  listen_bal_c1_08: "toeic-logistics-supply-chain",
};

export const ALL_MAPPED_AUDIO_LESSON_IDS: string[] = Object.keys(AUDIO_LESSON_TOPIC_MAP);

export function createEmptyAudioTopicCounts(): Record<AudioSectionSlug, number> {
  return {
    "daily-life-conversations": 0,
    "shopping-home-services": 0,
    "travel-hospitality": 0,
    "workplace-hr-leadership": 0,
    "finance-marketing-legal": 0,
    "tech-ai-software": 0,
    "health-energy-sustainability": 0,
    "toeic-logistics-supply-chain": 0,
  };
}

export const DEFAULT_AUDIO_TOPIC_COUNTS: Record<AudioSectionSlug, number> = (() => {
  const counts = createEmptyAudioTopicCounts();
  for (const slug of Object.values(AUDIO_LESSON_TOPIC_MAP)) {
    counts[slug] += 1;
  }
  return counts;
})();

export function normalizeAudioSectionSlug(slug?: string | null): AudioSectionSlug | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  if (normalized in AUDIO_TOPIC_META) {
    return normalized as AudioSectionSlug;
  }
  if (normalized in LEGACY_AUDIO_TOPIC_ALIASES) {
    return LEGACY_AUDIO_TOPIC_ALIASES[normalized];
  }
  return null;
}

export function normalizeAudioTopicSlug(slug?: string | null): AudioTopicSlug {
  if (!slug) return "all";
  const trimmed = slug.trim().toLowerCase();
  if (trimmed === "all" || trimmed === "completed") return trimmed;
  return normalizeAudioSectionSlug(trimmed) || "all";
}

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
  return slug in AUDIO_TOPIC_META || slug in LEGACY_AUDIO_TOPIC_ALIASES;
}

export function getAudioTopicLessonIds(topicSlug: AudioSectionSlug): string[] {
  return Object.entries(AUDIO_LESSON_TOPIC_MAP)
    .filter(([, slug]) => slug === topicSlug)
    .map(([id]) => id);
}

export function resolveAudioTopicSlug(lesson: {
  id?: string | null;
  category?: string | null;
  title?: string | null;
}): AudioSectionSlug {
  const id = String(lesson?.id || "").trim();
  if (id && id in AUDIO_LESSON_TOPIC_MAP) {
    return AUDIO_LESSON_TOPIC_MAP[id];
  }

  const cat = String(lesson?.category || "").trim().toLowerCase();
  const title = String(lesson?.title || "").trim().toLowerCase();
  const combined = `${cat} ${title}`;

  if (/\b(supply chain|customs|freight|incoterms|warehouse|logistics|shipping|cargo)\b/.test(combined)) {
    return "toeic-logistics-supply-chain";
  }
  if (/\b(airport|flight|airline|hotel|resort|cruise|check-in|restaurant|menu|travel|tourism|directions)\b/.test(combined)) {
    return "travel-hospitality";
  }
  if (/\b(clinical|pharma|hospital|renewable|solar|wind|nuclear|sustainability|energy|agriculture)\b/.test(combined)) {
    return "health-energy-sustainability";
  }
  if (/\b(software|cloud|devops|cybersecurity|ai|neural|fintech|5g|edtech|api|data analytics|technology)\b/.test(combined)) {
    return "tech-ai-software";
  }
  if (/\b(finance|budget|revenue|dividend|venture capital|m&a|acquisition|loan|credit|tax|insurance|legal|contract|marketing|rebranding)\b/.test(combined)) {
    return "finance-marketing-legal";
  }
  if (/\b(onboarding|interview|recruitment|leadership|relocation|office|meeting|hr|workplace|career)\b/.test(combined)) {
    return "workplace-hr-leadership";
  }
  if (/\b(shopping|grocery|retail|warranty|loyalty|apartment|roommate|pharmacy|fitness|takeout|customer care|refund|clothes)\b/.test(combined)) {
    return "shopping-home-services";
  }
  if (cat.includes("toeic") || cat.includes("ielts")) {
    return "toeic-logistics-supply-chain";
  }
  return "daily-life-conversations";
}

function buildFallbackTopicPrismaWhere(topic: AudioSectionSlug): Prisma.ListeningLessonWhereInput {
  switch (topic) {
    case "travel-hospitality":
      return {
        OR: [
          { category: { contains: "travel", mode: "insensitive" } },
          { category: { contains: "hospitality", mode: "insensitive" } },
          { title: { contains: "airport", mode: "insensitive" } },
          { title: { contains: "hotel", mode: "insensitive" } },
          { title: { contains: "flight", mode: "insensitive" } },
        ],
      };
    case "shopping-home-services":
      return {
        OR: [
          { category: { contains: "shopping", mode: "insensitive" } },
          { title: { contains: "grocery", mode: "insensitive" } },
          { title: { contains: "retail", mode: "insensitive" } },
          { title: { contains: "apartment", mode: "insensitive" } },
          { title: { contains: "customer support", mode: "insensitive" } },
        ],
      };
    case "workplace-hr-leadership":
      return {
        OR: [
          { category: { contains: "career", mode: "insensitive" } },
          { category: { contains: "leadership", mode: "insensitive" } },
          { category: { contains: "business", mode: "insensitive" } },
          { title: { contains: "interview", mode: "insensitive" } },
          { title: { contains: "office", mode: "insensitive" } },
        ],
      };
    case "finance-marketing-legal":
      return {
        OR: [
          { category: { contains: "finance", mode: "insensitive" } },
          { category: { contains: "marketing", mode: "insensitive" } },
          { title: { contains: "budget", mode: "insensitive" } },
          { title: { contains: "revenue", mode: "insensitive" } },
          { title: { contains: "insurance", mode: "insensitive" } },
        ],
      };
    case "tech-ai-software":
      return {
        OR: [
          { category: { contains: "tech", mode: "insensitive" } },
          { category: { contains: "software", mode: "insensitive" } },
          { category: { equals: "ai", mode: "insensitive" } },
          { title: { contains: "cloud", mode: "insensitive" } },
          { title: { contains: "software", mode: "insensitive" } },
        ],
      };
    case "health-energy-sustainability":
      return {
        OR: [
          { category: { contains: "healthcare", mode: "insensitive" } },
          { category: { contains: "energy", mode: "insensitive" } },
          { title: { contains: "renewable", mode: "insensitive" } },
          { title: { contains: "pharma", mode: "insensitive" } },
        ],
      };
    case "toeic-logistics-supply-chain":
      return {
        OR: [
          { category: { contains: "toeic", mode: "insensitive" } },
          { category: { contains: "logistics", mode: "insensitive" } },
          { title: { contains: "supply chain", mode: "insensitive" } },
        ],
      };
    case "daily-life-conversations":
    default:
      return {
        OR: [
          { category: { equals: "daily life", mode: "insensitive" } },
          { category: { equals: "daily conversations", mode: "insensitive" } },
          { category: { contains: "lifestyle", mode: "insensitive" } },
          { category: { contains: "education", mode: "insensitive" } },
        ],
      };
  }
}

/**
 * Constructs a deterministic Prisma `where` clause aligned 1:1 with `AUDIO_LESSON_TOPIC_MAP`
 * while gracefully classifying any dynamic/admin custom DB rows outside the static map.
 */
export function buildAudioTopicPrismaWhere(
  rawTopic: string
): Prisma.ListeningLessonWhereInput {
  const topic = normalizeAudioSectionSlug(rawTopic) || "daily-life-conversations";
  const mappedIds = getAudioTopicLessonIds(topic);
  return {
    OR: [
      { id: { in: mappedIds } },
      {
        AND: [
          { id: { notIn: ALL_MAPPED_AUDIO_LESSON_IDS } },
          buildFallbackTopicPrismaWhere(topic),
        ],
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
    { NOT: { id: { in: ["toeic-p1-02", "toeic-p3-01"] } } },
    { NOT: { audioUrl: { contains: "youtube.com", mode: "insensitive" } } },
    { NOT: { audioUrl: { contains: "youtu.be", mode: "insensitive" } } },
  ];
}

/**
 * Replaces legacy placeholder or non-speech sound-effect URLs (SoundHelix, Google Actions ambience)
 * with an accent-aware `tts://` URI so client players use clean speech synthesis.
 */
export function sanitizeAudioUrlForClient(
  url: unknown,
  accent?: string | null
): string {
  const raw = typeof url === "string" ? url.trim() : "";
  const safeAccent =
    accent && /^(en-US|en-GB|en-AU)$/i.test(accent.trim())
      ? accent.trim()
      : "en-US";
  if (!raw || /soundhelix\.com|actions\.google\.com/i.test(raw)) {
    return `tts://${safeAccent}`;
  }
  return raw;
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
  if (catLower.includes("toeic")) {
    const shortTopicMap: Record<AudioSectionSlug, string> = {
      "daily-life-conversations": "Đời sống • TOEIC",
      "shopping-home-services": "Dịch vụ • TOEIC",
      "travel-hospitality": "Du lịch • TOEIC",
      "workplace-hr-leadership": "Công sở • TOEIC",
      "finance-marketing-legal": "Tài chính • TOEIC",
      "tech-ai-software": "Công nghệ • TOEIC",
      "health-energy-sustainability": "Y khoa & Xanh • TOEIC",
      "toeic-logistics-supply-chain": "Kho vận • TOEIC",
    };
    return shortTopicMap[topicSlug] || "TOEIC Nghe";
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

/**
 * Prioritizes full conversational/speech dialogues first (and shadow roleplays ahead in Shadowing),
 * placing short 4-sentence TOEIC drills behind dialogues so initial slides feel rich and varied.
 */
export function prioritizeCuratedLessonsFirst<T extends { id?: string | number }>(
  items: T[],
  practiceMode: "dictation" | "shadowing" = "dictation"
): T[] {
  const richShadowing: T[] = [];
  const featuredDailyDialogs: T[] = [];
  const generalDialogs: T[] = [];
  const roadmapDrills: T[] = [];
  const toeicDrills: T[] = [];

  for (const item of items) {
    const id = String(item?.id || "").toLowerCase();
    if (id.startsWith("listen_toeic_") || id.startsWith("toeic-")) {
      toeicDrills.push(item);
    } else if (id.startsWith("shadow_")) {
      richShadowing.push(item);
    } else if (id.startsWith("listen_dl_")) {
      featuredDailyDialogs.push(item);
    } else if (id.startsWith("listen_rm_")) {
      roadmapDrills.push(item);
    } else {
      generalDialogs.push(item);
    }
  }

  // Place newer daily-life natural dialogues (listen_dl_011..030) before older ones while keeping dl_001+ prominent
  featuredDailyDialogs.sort((a, b) => {
    const idA = String(a?.id || "").toLowerCase();
    const idB = String(b?.id || "").toLowerCase();
    const numA = parseInt(idA.replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(idB.replace(/\D/g, ""), 10) || 0;
    const tierA = numA >= 11 ? 0 : 1;
    const tierB = numB >= 11 ? 0 : 1;
    if (tierA !== tierB) return tierA - tierB;
    return numA - numB;
  });

  if (practiceMode === "shadowing") {
    return [
      ...richShadowing,
      ...featuredDailyDialogs,
      ...generalDialogs,
      ...roadmapDrills,
      ...toeicDrills,
    ];
  }
  return [
    ...featuredDailyDialogs,
    ...generalDialogs,
    ...roadmapDrills,
    ...richShadowing,
    ...toeicDrills,
  ];
}
