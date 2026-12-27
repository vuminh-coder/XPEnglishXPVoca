import { BASIC_VOCABULARY_THEMES } from "./themes";
import { BASIC_VOCABULARIES } from "./basicVocabularies";
import { ADVANCED_VOCABULARIES, ADVANCED_VOCABULARY_THEMES } from "./advancedVocabularies";
import { getCefrLabelForTheme, type PracticeMacroTab } from "@/features/practice/utils/vocabDeckResolver";

export type VocabCategorySlug =
  | "basic-communication-people"
  | "basic-home-food-shopping"
  | "basic-nature-travel-leisure"
  | "adv-daily-shopping"
  | "adv-food-dining"
  | "adv-travel-nature"
  | "adv-culture-arts-sports"
  | "adv-psychology-career"
  | "adv-business-marketing"
  | "adv-finance-law-ops"
  | "adv-academic-tech-science";

export interface VocabCategorySummary {
  slug: VocabCategorySlug;
  name: string;
  description: string;
  cefrRange: string;
  tier: "basic" | "advanced";
  orderIndex: number;
  themesCount: number;
}

export interface VocabThemeCatalogItem {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
  tier: "basic" | "advanced";
  cefrLabel: string;
  categorySlug: VocabCategorySlug;
  orderIndex: number;
  learnedCount?: number;
}

export const VOCAB_CATEGORY_ORDER: VocabCategorySlug[] = [
  "basic-communication-people",
  "basic-home-food-shopping",
  "basic-nature-travel-leisure",
  "adv-daily-shopping",
  "adv-food-dining",
  "adv-travel-nature",
  "adv-culture-arts-sports",
  "adv-psychology-career",
  "adv-business-marketing",
  "adv-finance-law-ops",
  "adv-academic-tech-science",
];

export const VOCAB_CATEGORY_META: Record<
  VocabCategorySlug,
  Omit<VocabCategorySummary, "slug" | "themesCount">
> = {
  "basic-communication-people": {
    name: "Giao tiếp, Con người & Sức khỏe",
    description: "Chào hỏi, gia đình, cảm xúc, cơ thể và sức khỏe cơ bản",
    cefrRange: "A1–A2",
    tier: "basic",
    orderIndex: 0,
  },
  "basic-home-food-shopping": {
    name: "Nhà cửa, Ẩm thực & Mua sắm",
    description: "Đồ gia dụng, nhà bếp, món ăn, trang phục và mua sắm hàng ngày",
    cefrRange: "A1–A2",
    tier: "basic",
    orderIndex: 1,
  },
  "basic-nature-travel-leisure": {
    name: "Thiên nhiên, Du lịch & Giải trí",
    description: "Động vật, thời tiết, phương tiện, du lịch, học tập và nghề nghiệp",
    cefrRange: "A1–A2",
    tier: "basic",
    orderIndex: 2,
  },
  "adv-daily-shopping": {
    name: "Đời sống, Mua sắm & Phong cách",
    description: "Đời sống đô thị, siêu thị, thời trang, mỹ phẩm và lối sống hiện đại",
    cefrRange: "B1–B2",
    tier: "advanced",
    orderIndex: 3,
  },
  "adv-food-dining": {
    name: "Ẩm thực, Nhà hàng & Đồ uống",
    description: "Văn hóa ẩm thực, món Việt, hải sản, đồ chay, quán cà phê và nhà hàng",
    cefrRange: "B1–B2",
    tier: "advanced",
    orderIndex: 4,
  },
  "adv-travel-nature": {
    name: "Du lịch, Di chuyển & Thiên nhiên",
    description: "Sân bay, khách sạn, hải trình, cắm trại, thắng cảnh và sinh thái",
    cefrRange: "B1–C1",
    tier: "advanced",
    orderIndex: 5,
  },
  "adv-culture-arts-sports": {
    name: "Văn hóa, Nghệ thuật & Thể thao",
    description: "Di sản, lễ hội, thủ công mỹ nghệ, điện ảnh, gym và thể thao chuyên nghiệp",
    cefrRange: "B1–C1",
    tier: "advanced",
    orderIndex: 6,
  },
  "adv-psychology-career": {
    name: "Tâm lý, Giao tiếp & Sự nghiệp",
    description: "Tâm lý học, kỹ năng mềm, phỏng vấn, lãnh đạo, Idioms & Phrasal Verbs",
    cefrRange: "B2–C2",
    tier: "advanced",
    orderIndex: 7,
  },
  "adv-business-marketing": {
    name: "Kinh doanh, Marketing & Truyền thông",
    description: "Chiến lược thương hiệu, PR, báo chí, bán hàng, khởi nghiệp & TOEIC Collocations",
    cefrRange: "B2–C2",
    tier: "advanced",
    orderIndex: 8,
  },
  "adv-finance-law-ops": {
    name: "Tài chính, Thương mại & Pháp lý",
    description: "Ngân hàng, chứng khoán, kinh tế vĩ mô, logistics, thương mại điện tử & luật pháp",
    cefrRange: "B2–C2",
    tier: "advanced",
    orderIndex: 9,
  },
  "adv-academic-tech-science": {
    name: "Học thuật, Công nghệ & Khoa học",
    description: "AI, an ninh mạng, y khoa, kiến trúc, nghiên cứu & IELTS Collocations",
    cefrRange: "B2–C2",
    tier: "advanced",
    orderIndex: 10,
  },
};

const CATEGORY_THEME_GROUPS: Record<VocabCategorySlug, readonly string[]> = {
  "basic-communication-people": [
    "t_basic_greetings",
    "t_basic_introductions",
    "t_basic_conversation_communication",
    "t_basic_numbers",
    "t_basic_time_calendar",
    "t_basic_daily_verbs",
    "t_basic_prepositions_positions",
    "t_basic_family",
    "t_basic_relationships_social",
    "t_basic_life_stages_age",
    "t_basic_emotions_adjectives",
    "t_basic_feelings_attitudes",
    "t_basic_personality_traits",
    "t_basic_body_parts",
    "t_basic_bodily_sensations",
    "t_basic_body_movements",
    "t_basic_senses_perceptions",
    "t_basic_health_medical",
    "t_basic_safety_warnings_rules",
  ],
  "basic-home-food-shopping": [
    "t_basic_home_objects",
    "t_basic_bedroom_sleep",
    "t_basic_bathroom_toiletries",
    "t_basic_cleaning_chores",
    "t_basic_appliances_gadgets",
    "t_basic_tools_repair",
    "t_basic_kitchen_utensils",
    "t_basic_food_drinks",
    "t_basic_spices_herbs",
    "t_basic_bakery_desserts",
    "t_basic_drinks_beverages",
    "t_basic_street_food_snacks",
    "t_basic_clothes",
    "t_basic_fashion_accessories",
    "t_basic_shopping_money",
    "t_basic_convenience_services",
    "t_basic_colors_shapes",
    "t_basic_geometry_patterns",
    "t_basic_measurements_sizes",
    "t_basic_materials_substances",
  ],
  "basic-nature-travel-leisure": [
    "t_basic_animals",
    "t_basic_marine_life",
    "t_basic_insects_bugs",
    "t_basic_plants_fruits",
    "t_basic_weather_nature",
    "t_basic_severe_weather",
    "t_basic_landforms_landscapes",
    "t_basic_light_visual_effects",
    "t_basic_places_directions",
    "t_basic_city_buildings",
    "t_basic_transportation",
    "t_basic_airport_station_travel",
    "t_basic_hotel_accommodation",
    "t_basic_vacation_tourism",
    "t_basic_holidays_customs",
    "t_basic_hobbies_sports",
    "t_basic_entertainment_arts",
    "t_basic_sounds_instruments",
    "t_basic_school_stationery",
    "t_basic_jobs_occupations",
    "t_basic_office_tech",
  ],
  "adv-daily-shopping": [
    "t1", "t2", "t6", "t9", "t10", "t11", "t13", "t14", "t15",
    "t31", "t32", "t46", "t47", "t48", "t49", "t50",
    "t92", "t93", "t94", "t97", "t98", "t99", "t100", "t139",
  ],
  "adv-food-dining": [
    "t3", "t16", "t17", "t18", "t51", "t52", "t53", "t66",
    "t81", "t82", "t83", "t84", "t85", "t86", "t87", "t88", "t89", "t90", "t91", "t145",
  ],
  "adv-travel-nature": [
    "t8", "t27", "t34", "t35", "t36", "t37", "t38", "t39",
    "t42", "t44", "t45", "t58", "t59", "t60", "t61", "t62", "t63", "t64", "t65", "t136", "t152",
  ],
  "adv-culture-arts-sports": [
    "t19", "t20", "t41", "t43", "t54", "t55", "t56", "t57",
    "t71", "t72", "t73", "t74", "t75", "t76", "t77", "t78", "t79", "t80",
    "t95", "t138", "t141", "t154", "t155",
  ],
  "adv-psychology-career": [
    "t4", "t26", "t29", "t101", "t102", "t103", "t104", "t105", "t106",
    "t107", "t108", "t109", "t110", "t111", "t112", "t113", "t114",
    "t_essential_phrasal_verbs", "t_idioms_expressions",
  ],
  "adv-business-marketing": [
    "t22", "t28", "t96", "t115", "t121", "t122", "t126",
    "t128", "t129", "t130", "t131", "t132", "t133", "t143", "t151",
    "t_toeic_business_collocations",
  ],
  "adv-finance-law-ops": [
    "t33", "t67", "t68", "t69", "t70", "t116", "t117", "t118", "t119",
    "t120", "t123", "t124", "t125", "t135", "t148", "t149",
  ],
  "adv-academic-tech-science": [
    "t5", "t7", "t12", "t21", "t23", "t24", "t25", "t30", "t40",
    "t127", "t134", "t137", "t140", "t142", "t144", "t146", "t147", "t150", "t153",
    "t_ielts_collocations",
  ],
};

const THEME_CATEGORY_BY_ID = new Map<string, VocabCategorySlug>();
const THEME_INTRA_ORDER_BY_ID = new Map<string, number>();

for (const slug of VOCAB_CATEGORY_ORDER) {
  const ids = CATEGORY_THEME_GROUPS[slug];
  ids.forEach((id, idx) => {
    THEME_CATEGORY_BY_ID.set(id, slug);
    THEME_INTRA_ORDER_BY_ID.set(id, idx);
  });
}

const LEGACY_CATEGORY_ALIASES: Record<string, VocabCategorySlug> = {
  "basic-daily": "basic-communication-people",
  "general-advanced": "adv-daily-shopping",
  "academic-ielts": "adv-academic-tech-science",
  "business-toeic": "adv-business-marketing",
  "specialized-mastery": "adv-finance-law-ops",
};

function resolveThemeCategorySlug(themeId: string, tier: "basic" | "advanced", rawCat?: string): VocabCategorySlug {
  const mapped = THEME_CATEGORY_BY_ID.get(themeId);
  if (mapped) return mapped;
  if (tier === "basic") return "basic-communication-people";
  switch (rawCat) {
    case "academic":
      return "adv-academic-tech-science";
    case "business":
      return "adv-business-marketing";
    case "specialized":
      return "adv-finance-law-ops";
    default:
      return "adv-daily-shopping";
  }
}

export const CURATED_VOCABULARY_THEMES: VocabThemeCatalogItem[] = [
  ...BASIC_VOCABULARY_THEMES.map((t, idx) => {
    const categorySlug = resolveThemeCategorySlug(t.id, "basic");
    const catOrder = VOCAB_CATEGORY_ORDER.indexOf(categorySlug);
    const intraOrder = THEME_INTRA_ORDER_BY_ID.get(t.id) ?? idx;
    return {
      id: t.id,
      name: t.name,
      nameEn: t.nameEn,
      icon: t.icon,
      totalVocabs: t.totalVocabs || 20,
      difficulty: 1,
      tier: "basic" as const,
      cefrLabel: getCefrLabelForTheme(t.difficulty ?? 1, "basic"),
      categorySlug,
      orderIndex: catOrder * 100 + intraOrder,
    };
  }),
  ...ADVANCED_VOCABULARY_THEMES.map((t, idx) => {
    const diff = t.difficulty >= 4 ? 3 : 2;
    const categorySlug = resolveThemeCategorySlug(t.id, "advanced", t.category);
    const catOrder = VOCAB_CATEGORY_ORDER.indexOf(categorySlug);
    const intraOrder = THEME_INTRA_ORDER_BY_ID.get(t.id) ?? 50 + idx;
    return {
      id: t.id,
      name: t.name,
      nameEn: t.nameEn,
      icon: t.icon,
      totalVocabs: t.totalVocabs || 25,
      difficulty: diff,
      tier: "advanced" as const,
      cefrLabel: getCefrLabelForTheme(t.difficulty ?? 3, "advanced"),
      categorySlug,
      orderIndex: catOrder * 100 + intraOrder,
    };
  }),
];

const CURATED_THEME_BY_ID = new Map<string, VocabThemeCatalogItem>(
  CURATED_VOCABULARY_THEMES.map((item) => [item.id, item])
);

const BASE_THEME_COUNTS_BY_CATEGORY = VOCAB_CATEGORY_ORDER.reduce<Record<VocabCategorySlug, number>>(
  (acc, slug) => {
    acc[slug] = CURATED_VOCABULARY_THEMES.filter((t) => t.categorySlug === slug).length;
    return acc;
  },
  Object.fromEntries(VOCAB_CATEGORY_ORDER.map((s) => [s, 0])) as Record<VocabCategorySlug, number>
);

export function getDefaultVocabCategoriesForLevel(
  levelFilter: "all" | "basic" | "advanced" | "started" = "all",
  _tab: PracticeMacroTab = "vocab"
): VocabCategorySummary[] {
  void _tab;
  const slugs = VOCAB_CATEGORY_ORDER.filter((slug) => {
    const meta = VOCAB_CATEGORY_META[slug];
    if (levelFilter === "basic") return meta.tier === "basic";
    if (levelFilter === "advanced") return meta.tier === "advanced";
    return true;
  });

  return slugs.map((slug) => ({
    slug,
    ...VOCAB_CATEGORY_META[slug],
    themesCount: BASE_THEME_COUNTS_BY_CATEGORY[slug] || 0,
  }));
}

export function normalizeVocabCategorySlug(raw?: string | null): VocabCategorySlug | "all" | "started" {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean || clean === "all") return "all";
  if (clean === "started") return "started";
  if (clean in LEGACY_CATEGORY_ALIASES) {
    return LEGACY_CATEGORY_ALIASES[clean];
  }
  if (VOCAB_CATEGORY_ORDER.includes(clean as VocabCategorySlug)) {
    return clean as VocabCategorySlug;
  }
  return "all";
}

export interface DbVocabularyThemeRow {
  id: string;
  name: string;
  nameVn: string;
  icon: string | null;
  orderIndex: number;
  _count?: {
    vocabularies?: number;
  };
}

/**
 * Merges DB rows (`vocabulary_themes`) with the canonical 219 curated themes
 * (60 basic `t_basic_*` + 155 advanced `t1..t155` + 4 bonus Collocation/Idiom/Phrasal Verb decks)
 * plus any custom DB themes created by admins.
 */
export function mergeDbAndCuratedVocabularyThemes(
  dbRows: DbVocabularyThemeRow[],
  learnedCountsByTheme: Record<string, number> = {}
): VocabThemeCatalogItem[] {
  const dbMap = new Map<string, DbVocabularyThemeRow>();
  for (const row of dbRows || []) {
    if (row && row.id) {
      dbMap.set(row.id, row);
    }
  }

  const merged: VocabThemeCatalogItem[] = [];
  const seen = new Set<string>();

  for (const base of CURATED_VOCABULARY_THEMES) {
    const db = dbMap.get(base.id);
    const dbVocabCount = db?._count?.vocabularies ?? 0;
    merged.push({
      ...base,
      totalVocabs: Math.max(base.totalVocabs, dbVocabCount),
      learnedCount: learnedCountsByTheme[base.id] ?? 0,
    });
    seen.add(base.id);
  }

  // Append any custom admin-created DB themes not present in curated bank
  for (const row of dbRows || []) {
    if (!row?.id || seen.has(row.id)) continue;
    const isBasic = row.id.startsWith("t_basic_");
    const dbCount = row._count?.vocabularies ?? 0;
    merged.push({
      id: row.id,
      name: row.nameVn || row.name || row.id,
      nameEn: row.name || row.nameVn || "Vocabulary Topic",
      icon: row.icon || undefined,
      totalVocabs: Math.max(1, dbCount || 20),
      difficulty: isBasic ? 1 : 2,
      tier: isBasic ? "basic" : "advanced",
      cefrLabel: isBasic ? "A1" : "B1",
      categorySlug: isBasic ? "basic-communication-people" : "adv-daily-shopping",
      orderIndex: 2000 + (row.orderIndex || 0),
      learnedCount: learnedCountsByTheme[row.id] ?? 0,
    });
  }

  return merged;
}

let cachedVocabIdToThemeMap: Map<string, string> | null = null;

export function getStaticVocabToThemeLookup(): Map<string, string> {
  if (cachedVocabIdToThemeMap) return cachedVocabIdToThemeMap;
  const map = new Map<string, string>();
  for (const v of BASIC_VOCABULARIES) {
    if (v.id && v.themeId) map.set(v.id, v.themeId);
  }
  for (const v of ADVANCED_VOCABULARIES) {
    if (v.id && v.themeId) map.set(v.id, v.themeId);
  }
  cachedVocabIdToThemeMap = map;
  return map;
}

export function getCuratedThemeById(themeId: string): VocabThemeCatalogItem | undefined {
  return CURATED_THEME_BY_ID.get(themeId);
}
