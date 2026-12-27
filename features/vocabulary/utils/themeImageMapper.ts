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

export function getThemeCoverImage(theme: {
  id?: string;
  name?: string;
  nameEn?: string;
}): string {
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
