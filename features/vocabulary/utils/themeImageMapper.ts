// Curated High-Resolution Photography Assets for XP English Vocabulary Themes

export interface ThemeCoverDef {
  keywords: string[];
  imageUrl: string;
}

// Specific semantic mappings ordered from most specific phrases to broader themes
const SEMANTIC_THEME_COVERS: ThemeCoverDef[] = [
  // Chào hỏi, Giao tiếp, Thư tín
  {
    keywords: ["chào hỏi", "giao tiếp", "greeting", "polite", "thư tín", "gặp gỡ"],
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=700&q=80",
  },
  // Giới thiệu bản thân, Đại từ
  {
    keywords: ["giới thiệu", "introduction", "self-intro", "pronoun", "đại từ"],
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=700&q=80",
  },
  // Ẩm thực, Ăn uống, Nấu nướng, Đồ ngọt, Trà sữa, Bếp, Hải sản, Cà phê
  {
    keywords: ["ẩm thực", "ăn uống", "thực phẩm", "món ăn", "food", "dining", "nấu ăn", "bánh", "dessert", "đồ uống", "thức uống", "trà sữa", "beverage", "beverages", "nhà bếp", "kitchen", "gia vị", "cà phê", "coffee", "hải sản", "seafood", "nhà hàng", "restaurant", "trái cây", "rau củ", "đặc sản", "rượu vang", "mixology"],
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80",
  },
  // Màu sắc, Hình khối, Mỹ thuật, Hội họa
  {
    keywords: ["màu sắc", "hình khối", "color", "shape", "hình học", "họa tiết", "nghệ thuật", "hội họa", "painting"],
    imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=80",
  },
  // Nhà cửa, Nội thất, Phòng ngủ, Phòng tắm, Gia dụng, Dọn dẹp
  {
    keywords: ["nhà cửa", "đồ dùng", "phòng ngủ", "giấc ngủ", "phòng tắm", "nội thất", "home", "house", "dọn dẹp", "gia dụng", "cleaning", "thiết bị gia dụng", "furniture"],
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
  },
  // Động từ hàng ngày, Hoạt động, Sinh hoạt, Vận động
  {
    keywords: ["động từ hàng ngày", "common verbs", "thói quen", "sinh hoạt", "daily routine"],
    imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=700&q=80",
  },
  // Thời trang, Trang phục, Phụ kiện, Quần áo, Làm đẹp, Mỹ phẩm
  {
    keywords: ["thời trang", "trang phục", "phụ kiện", "fashion", "clothes", "clothing", "quần áo", "giày", "dép", "outfit", "outfits", "vải", "chất liệu", "mỹ phẩm", "cosmetics", "skincare", "làm đẹp", "beauty"],
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80",
  },
  // Công nghệ, CNTT, AI, Máy tính, Văn phòng (whole-word guarded for short ASCII tokens)
  {
    keywords: ["cntt", "công nghệ", "máy tính", "computer", "lập trình", "software", "văn phòng", "office", "technology", "digital", "robotics", "it", "ai"],
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80",
  },
  // Y tế, Sức khỏe, Bác sĩ, Dược phẩm, Cơ thể
  {
    keywords: ["y tế", "sức khỏe", "y khoa", "healthcare", "bác sĩ", "doctor", "bệnh", "cơ thể", "body", "cảm giác", "dược", "medical"],
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=80",
  },
  // Tài chính, Tiền tệ, Ngân hàng, Mua sắm, Kinh doanh, Siêu thị, Chứng khoán
  {
    keywords: ["tài chính", "tiền tệ", "ngân hàng", "mua sắm", "shopping", "kinh doanh", "business", "finance", "money", "đầu tư", "thương mại", "siêu thị", "supermarket", "chợ", "bán lẻ", "thanh toán", "chứng khoán", "kinh tế", "logistics", "khởi nghiệp", "tiêu dùng", "tạp hóa"],
    imageUrl: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=700&q=80",
  },
  // Du lịch, Nghỉ dưỡng, Khách sạn, Kỳ nghỉ, Sân bay, Vé máy bay, Cắm trại
  {
    keywords: ["du lịch", "kỳ nghỉ", "travel", "vacation", "khách sạn", "hotel", "sân bay", "airport", "chuyến đi", "resort", "hành lý", "cắm trại", "camping", "du thuyền", "cruise", "lưu trú", "lodging", "bãi biển", "beach", "đảo", "island", "thắng cảnh"],
    imageUrl: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=700&q=80",
  },
  // Hàng không, Phương tiện giao thông, Xe cộ, Đường sá
  {
    keywords: ["phương tiện", "giao thông", "transport", "traffic", "chỉ đường", "directions", "road", "ô tô", "máy bay", "tàu"],
    imageUrl: "https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=700&q=80",
  },
  // Thiên nhiên, Thời tiết, Cảnh quan, Địa hình, Cây cối
  {
    keywords: ["thiên nhiên", "thời tiết", "nature", "weather", "cảnh quan", "địa hình", "cây cối", "hoa", "rừng", "forest", "núi", "mountain"],
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=700&q=80",
  },
  // Động vật, Côn trùng, Sinh vật biển
  {
    keywords: ["động vật", "con vật", "animal", "animals", "chó", "mèo", "pet", "côn trùng", "sinh vật", "biển", "đại dương", "marine"],
    imageUrl: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=700&q=80",
  },
  // Thể thao, Vận động, Sở thích, Rèn luyện
  {
    keywords: ["thể thao", "vận động", "sports", "fitness", "gym", "bóng", "sở thích", "hobby", "hobbies", "running", "bơi"],
    imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=700&q=80",
  },
  // Trường học, Giáo dục, Dụng cụ học tập, Sách vở, Collocations, Nghiên cứu
  {
    keywords: ["trường học", "giáo dục", "học tập", "school", "education", "sách", "book", "học sinh", "sinh viên", "đại học", "dụng cụ", "thư viện", "library", "nghiên cứu", "research", "collocations", "phrasal", "thành ngữ", "idioms", "văn học"],
    imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=700&q=80",
  },
  // Âm nhạc, Nhạc cụ, Âm thanh, Giải trí, Rạp phim, Bảo tàng, Di sản
  {
    keywords: ["âm nhạc", "nhạc cụ", "music", "guitar", "piano", "âm thanh", "sound", "giải trí", "hát", "rạp chiếu phim", "cinema", "bảo tàng", "museum", "di sản", "văn hóa", "múa rối", "làng nghề"],
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80",
  },
  // Gia đình, Người thân, Mối quan hệ
  {
    keywords: ["gia đình", "người thân", "family", "mối quan hệ", "bạn bè", "tình cảm", "cuộc đời"],
    imageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=700&q=80",
  },
  // Nghề nghiệp, Việc làm, Nơi làm việc, Phỏng vấn
  {
    keywords: ["nghề nghiệp", "việc làm", "job", "career", "công việc", "work", "nhân viên", "phỏng vấn", "chuyên môn"],
    imageUrl: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=80",
  },
  // Thành phố, Đô thị, Công trình, Kiến trúc
  {
    keywords: ["thành phố", "công trình", "city", "building", "đô thị", "kiến trúc", "tòa nhà", "địa điểm", "location", "places"],
    imageUrl: "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=700&q=80",
  },
  // Cảm xúc, Thái độ, Tính cách, Phẩm chất
  {
    keywords: ["cảm xúc", "thái độ", "tính cách", "phẩm chất", "emotion", "emotions", "feeling", "personality", "tâm trạng"],
    imageUrl: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=700&q=80",
  },
  // Thời gian, Lịch, Lễ hội, Phong tục
  {
    keywords: ["thời gian", "lịch", "time", "calendar", "lễ hội", "phong tục", "festival", "holiday", "năm mới"],
    imageUrl: "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&w=700&q=80",
  },
  // Luật pháp, An toàn, Quy định
  {
    keywords: ["luật", "an toàn", "law", "safety", "luật lệ", "quy định", "tư pháp", "bảo vệ"],
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=700&q=80",
  },
  // Đo lường, Số đếm, Kích cỡ
  {
    keywords: ["đo lường", "số đếm", "kích cỡ", "number", "numbers", "counting", "size", "measurement"],
    imageUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=700&q=80",
  },
];

export const UNIVERSAL_VOCAB_COVERS = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=700&q=80",
];

function matchKeywordBoundary(haystack: string, keyword: string): boolean {
  if (!keyword) return false;
  // Use strict word boundaries on pure ASCII words/codes so "it"/"ai" never match "polite"/"daily"/"outfits"
  if (/^[a-z0-9\s-]+$/i.test(keyword)) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    return regex.test(haystack);
  }
  return haystack.includes(keyword);
}

/**
 * Curated local 16:10 PNG cover assets stored in `public/images/vocab/<themeId>.png`.
 * Covers all 219 curated Vocabulary Hub topics with unique, content-matched photography.
 */
export const BUNDLED_VOCAB_THEME_IDS = new Set<string>([
  "t_basic_airport_station_travel", "t_basic_animals", "t_basic_appliances_gadgets",
  "t_basic_bakery_desserts", "t_basic_bathroom_toiletries", "t_basic_bedroom_sleep",
  "t_basic_bodily_sensations", "t_basic_body_movements", "t_basic_body_parts",
  "t_basic_city_buildings", "t_basic_cleaning_chores", "t_basic_clothes",
  "t_basic_colors_shapes", "t_basic_convenience_services", "t_basic_conversation_communication",
  "t_basic_daily_verbs", "t_basic_drinks_beverages", "t_basic_emotions_adjectives",
  "t_basic_entertainment_arts", "t_basic_family", "t_basic_fashion_accessories",
  "t_basic_feelings_attitudes", "t_basic_food_drinks", "t_basic_geometry_patterns",
  "t_basic_greetings", "t_basic_health_medical", "t_basic_hobbies_sports",
  "t_basic_holidays_customs", "t_basic_home_objects", "t_basic_hotel_accommodation",
  "t_basic_insects_bugs", "t_basic_introductions", "t_basic_jobs_occupations",
  "t_basic_kitchen_utensils", "t_basic_landforms_landscapes", "t_basic_life_stages_age",
  "t_basic_light_visual_effects", "t_basic_marine_life", "t_basic_materials_substances",
  "t_basic_measurements_sizes", "t_basic_numbers", "t_basic_office_tech",
  "t_basic_personality_traits", "t_basic_places_directions", "t_basic_plants_fruits",
  "t_basic_prepositions_positions", "t_basic_relationships_social", "t_basic_safety_warnings_rules",
  "t_basic_school_stationery", "t_basic_senses_perceptions", "t_basic_severe_weather",
  "t_basic_shopping_money", "t_basic_sounds_instruments", "t_basic_spices_herbs",
  "t_basic_street_food_snacks", "t_basic_time_calendar", "t_basic_tools_repair",
  "t_basic_transportation", "t_basic_vacation_tourism", "t_basic_weather_nature",
  "t_essential_phrasal_verbs", "t_idioms_expressions", "t_ielts_collocations",
  "t_toeic_business_collocations",
  "t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10",
  "t11", "t12", "t13", "t14", "t15", "t16", "t17", "t18", "t19", "t20",
  "t21", "t22", "t23", "t24", "t25", "t26", "t27", "t28", "t29", "t30",
  "t31", "t32", "t33", "t34", "t35", "t36", "t37", "t38", "t39", "t40",
  "t41", "t42", "t43", "t44", "t45", "t46", "t47", "t48", "t49", "t50",
  "t51", "t52", "t53", "t54", "t55", "t56", "t57", "t58", "t59", "t60",
  "t61", "t62", "t63", "t64", "t65", "t66", "t67", "t68", "t69", "t70",
  "t71", "t72", "t73", "t74", "t75", "t76", "t77", "t78", "t79", "t80",
  "t81", "t82", "t83", "t84", "t85", "t86", "t87", "t88", "t89", "t90",
  "t91", "t92", "t93", "t94", "t95", "t96", "t97", "t98", "t99", "t100",
  "t101", "t102", "t103", "t104", "t105", "t106", "t107", "t108", "t109", "t110",
  "t111", "t112", "t113", "t114", "t115", "t116", "t117", "t118", "t119", "t120",
  "t121", "t122", "t123", "t124", "t125", "t126", "t127", "t128", "t129", "t130",
  "t131", "t132", "t133", "t134", "t135", "t136", "t137", "t138", "t139", "t140",
  "t141", "t142", "t143", "t144", "t145", "t146", "t147", "t148", "t149", "t150",
  "t151", "t152", "t153", "t154", "t155",
]);

/**
 * Returns the fast local PNG cover path for bundled Vocabulary Hub themes, or `null` if unbundled.
 */
export function getVocabCoverImagePath(themeId?: string | null): string | null {
  const id = String(themeId || "").trim();
  if (id && BUNDLED_VOCAB_THEME_IDS.has(id)) {
    return `/images/vocab/${id}.png`;
  }
  return null;
}

export function getThemeCoverImage(theme: {
  id?: string;
  name?: string;
  nameEn?: string;
}): string {
  const bundledCover = getVocabCoverImagePath(theme.id);
  if (bundledCover) {
    return bundledCover;
  }

  const nameLower = (theme.name || "").toLowerCase();
  const nameEnLower = (theme.nameEn || "").toLowerCase();
  const fullText = `${nameLower} ${nameEnLower}`.trim();

  for (const item of SEMANTIC_THEME_COVERS) {
    if (item.keywords.some((kw) => matchKeywordBoundary(fullText, kw))) {
      return item.imageUrl;
    }
  }

  const key = theme.id || theme.name || "xp_english_theme_default";
  let hash = 5381;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) + hash) + key.charCodeAt(i);
  }
  const positiveHash = Math.abs(hash);
  const index = positiveHash % UNIVERSAL_VOCAB_COVERS.length;
  return UNIVERSAL_VOCAB_COVERS[index];
}
