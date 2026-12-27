import { MOCK_VOCABULARIES } from "@/prisma/mock-vocabularies";
import { ACADEMIC_COLLOCATIONS } from "./academicCollocations";
import { BUSINESS_COLLOCATIONS } from "./businessCollocations";
import { ESSENTIAL_PHRASAL_VERBS } from "./phrasalVerbs";
import { ESSENTIAL_IDIOMS } from "./idioms";

export interface AdvancedVocabularyItem {
  id: string;
  word: string;
  phonetic: string;
  definition: string;
  definitionVn: string;
  pos: string;
  difficulty: number;
  frequency: number;
  themeId: string;
  examples: string[];
  exampleTranslations?: string[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface AdvancedTheme {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  difficulty: number;
  totalVocabs: number;
  color: string;
  category?: "academic" | "business" | "specialized" | "general_advanced";
}

/**
 * Danh sách 159 Chủ đề từ vựng Trung cấp & Nâng cao Chuẩn Quốc Tế (B1 - C2 / TOEIC / IELTS)
 */
export const ADVANCED_VOCABULARY_THEMES: AdvancedTheme[] = [
  {
    "id": "t1",
    "name": "Gia Đình & Người Thân",
    "nameEn": "Family & Relatives",
    "icon": "👨‍👩‍👧‍👦",
    "difficulty": 2,
    "totalVocabs": 40,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t2",
    "name": "Nhà Cửa & Phòng Ốc",
    "nameEn": "House & Rooms",
    "icon": "🏡",
    "difficulty": 2,
    "totalVocabs": 48,
    "color": "#059669",
    "category": "general_advanced"
  },
  {
    "id": "t3",
    "name": "Thực Phẩm & Bữa Ăn",
    "nameEn": "Food & Meals",
    "icon": "🍲",
    "difficulty": 2,
    "totalVocabs": 50,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t4",
    "name": "Nghề Nghiệp & Việc Làm",
    "nameEn": "Jobs & Careers",
    "icon": "💼",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t5",
    "name": "Trường Học & Giảng Đường",
    "nameEn": "School & Education",
    "icon": "🏫",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#7c3aed",
    "category": "academic"
  },
  {
    "id": "t6",
    "name": "Quần Áo & Thời Trang",
    "nameEn": "Clothing & Fashion",
    "icon": "👗",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t7",
    "name": "Thời Tiết & Khí Hậu",
    "nameEn": "Weather & Climate",
    "icon": "🌤️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "academic"
  },
  {
    "id": "t8",
    "name": "Phương Tiện Giao Thông",
    "nameEn": "Transportation & Vehicles",
    "icon": "🚗",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t9",
    "name": "Động Vật Quen Thuộc",
    "nameEn": "Animals & Pets",
    "icon": "🐾",
    "difficulty": 2,
    "totalVocabs": 35,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t10",
    "name": "Thói Quen Hàng Ngày",
    "nameEn": "Daily Routine",
    "icon": "⏰",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#f59e0b",
    "category": "general_advanced"
  },
  {
    "id": "t11",
    "name": "Màu Sắc & Sắc Thái",
    "nameEn": "Colors & Shades",
    "icon": "🎨",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#ec4899",
    "category": "general_advanced"
  },
  {
    "id": "t12",
    "name": "Cơ Thể & Vóc Dáng",
    "nameEn": "Human Body & Anatomy",
    "icon": "🧍",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#6366f1",
    "category": "specialized"
  },
  {
    "id": "t13",
    "name": "Số Đếm & Số Lượng",
    "nameEn": "Numbers & Quantities",
    "icon": "🔢",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0891b2",
    "category": "general_advanced"
  },
  {
    "id": "t14",
    "name": "Thời Gian & Lịch Trình",
    "nameEn": "Time & Scheduling",
    "icon": "📅",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0d9488",
    "category": "general_advanced"
  },
  {
    "id": "t15",
    "name": "Đồ Dùng Sinh Hoạt",
    "nameEn": "Daily Objects & Items",
    "icon": "📦",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#64748b",
    "category": "general_advanced"
  },
  {
    "id": "t16",
    "name": "Trái Cây & Hoa Quả",
    "nameEn": "Fruits & Berries",
    "icon": "🍎",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#dc2626",
    "category": "general_advanced"
  },
  {
    "id": "t17",
    "name": "Rau Củ & Nông Sản",
    "nameEn": "Vegetables & Produce",
    "icon": "🥕",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#15803d",
    "category": "general_advanced"
  },
  {
    "id": "t18",
    "name": "Đồ Uống & Nước Giải Khát",
    "nameEn": "Beverages & Drinks",
    "icon": "☕",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#b45309",
    "category": "general_advanced"
  },
  {
    "id": "t19",
    "name": "Thể Thao & Rèn Luyện",
    "nameEn": "Sports & Fitness",
    "icon": "⚽",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#2563eb",
    "category": "general_advanced"
  },
  {
    "id": "t20",
    "name": "Giải Trí & Phim Ảnh",
    "nameEn": "Entertainment & Cinema",
    "icon": "🎬",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t21",
    "name": "Y Tế & Bệnh Viện",
    "nameEn": "Healthcare & Clinics",
    "icon": "🏥",
    "difficulty": 2,
    "totalVocabs": 40,
    "color": "#e11d48",
    "category": "specialized"
  },
  {
    "id": "t22",
    "name": "Doanh Nghiệp & Quản Trị",
    "nameEn": "Business & Management",
    "icon": "🏢",
    "difficulty": 2,
    "totalVocabs": 40,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t23",
    "name": "Công Nghệ & Kỹ Thuật Số",
    "nameEn": "Technology & Digital Systems",
    "icon": "💻",
    "difficulty": 2,
    "totalVocabs": 38,
    "color": "#0284c7",
    "category": "specialized"
  },
  {
    "id": "t24",
    "name": "Môi Trường & Sinh Thái",
    "nameEn": "Environment & Ecosystems",
    "icon": "🌿",
    "difficulty": 2,
    "totalVocabs": 35,
    "color": "#16a34a",
    "category": "academic"
  },
  {
    "id": "t25",
    "name": "Giáo Dục Đại Học",
    "nameEn": "Higher Education & Academics",
    "icon": "🎓",
    "difficulty": 2,
    "totalVocabs": 35,
    "color": "#4f46e5",
    "category": "academic"
  },
  {
    "id": "t26",
    "name": "Tâm Lý & Cảm Xúc",
    "nameEn": "Psychology & Emotions",
    "icon": "🧠",
    "difficulty": 2,
    "totalVocabs": 35,
    "color": "#db2777",
    "category": "academic"
  },
  {
    "id": "t27",
    "name": "Du Lịch & Khám Phá",
    "nameEn": "Travel & Exploration",
    "icon": "✈️",
    "difficulty": 2,
    "totalVocabs": 40,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t28",
    "name": "Mạng Xã Hội & Truyền Thông",
    "nameEn": "Social Media & Networks",
    "icon": "📱",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#ec4899",
    "category": "specialized"
  },
  {
    "id": "t29",
    "name": "Giao Tiếp & Hội Thoại",
    "nameEn": "Communication & Dialogue",
    "icon": "💬",
    "difficulty": 2,
    "totalVocabs": 35,
    "color": "#8b5cf6",
    "category": "general_advanced"
  },
  {
    "id": "t30",
    "name": "Văn Học & Nghệ Thuật Ngôn Từ",
    "nameEn": "Literature & Creative Writing",
    "icon": "📖",
    "difficulty": 2,
    "totalVocabs": 30,
    "color": "#b45309",
    "category": "academic"
  },
  {
    "id": "t31",
    "name": "Siêu Thị & Thu Ngân",
    "nameEn": "Supermarket & Checkout",
    "icon": "🛒",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t32",
    "name": "Bưu Điện & Chuyển Phát",
    "nameEn": "Post Office & Mail Delivery",
    "icon": "📮",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t33",
    "name": "Ngân Hàng & Giao Dịch",
    "nameEn": "Banking & Transactions",
    "icon": "🏦",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t34",
    "name": "Khách Sạn & Lễ Tân",
    "nameEn": "Hotel & Reception",
    "icon": "🏨",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t35",
    "name": "Sân Bay & Chuyến Bay",
    "nameEn": "Airport & Flights",
    "icon": "🛫",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t36",
    "name": "Trạm Xe Buýt & Tuyến Đường",
    "nameEn": "Bus Station & Transit",
    "icon": "🚌",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t37",
    "name": "Nhà Ga & Tàu Hỏa",
    "nameEn": "Train Station & Railways",
    "icon": "🚆",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t38",
    "name": "Cảng Biển & Tàu Thuyền",
    "nameEn": "Harbors & Maritime Travel",
    "icon": "⚓",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0891b2",
    "category": "general_advanced"
  },
  {
    "id": "t39",
    "name": "Lưu Trú & Tiện Nghi Nghỉ Dưỡng",
    "nameEn": "Lodging & Accommodations",
    "icon": "🛏️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t40",
    "name": "Thư Viện & Tài Liệu",
    "nameEn": "Library & Reference Books",
    "icon": "📚",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#4f46e5",
    "category": "academic"
  },
  {
    "id": "t41",
    "name": "Bảo Tàng & Triển Lãm",
    "nameEn": "Museums & Exhibitions",
    "icon": "🏛️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t42",
    "name": "Công Viên & Không Gian Xanh",
    "nameEn": "Parks & Green Spaces",
    "icon": "🌳",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t43",
    "name": "Công Viên Giải Trí & Trò Chơi",
    "nameEn": "Amusement Parks & Rides",
    "icon": "🎡",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t44",
    "name": "Sở Thú & Bảo Tồn Động Vật",
    "nameEn": "Zoos & Wildlife Care",
    "icon": "🦁",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t45",
    "name": "Vườn Thực Vật & Hoa Lá",
    "nameEn": "Botanical Gardens & Flora",
    "icon": "🌺",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t46",
    "name": "Thành Phố & Đời Sống Đô Thị",
    "nameEn": "Cities & Urban Life",
    "icon": "🏙️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t47",
    "name": "Nông Thôn & Đồng Quê",
    "nameEn": "Countryside & Rural Life",
    "icon": "🌾",
    "difficulty": 2,
    "totalVocabs": 24,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t48",
    "name": "Chợ Truyền Thống & Mặc Cả",
    "nameEn": "Traditional Markets & Bargaining",
    "icon": "🧺",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t49",
    "name": "Cửa Hàng Tạp Hóa & Kệ Hàng",
    "nameEn": "Grocery Stores & Aisles",
    "icon": "🛍️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t50",
    "name": "Trung Tâm Thương Mại",
    "nameEn": "Shopping Malls & Retail",
    "icon": "🏬",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t51",
    "name": "Đồ Ăn Nhanh & Tiện Lợi",
    "nameEn": "Fast Food & Takeout",
    "icon": "🍔",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t52",
    "name": "Quán Cà Phê & Bánh Ngọt",
    "nameEn": "Coffee Shops & Pastries",
    "icon": "☕",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#b45309",
    "category": "general_advanced"
  },
  {
    "id": "t53",
    "name": "Quán Bar & Đồ Uống Pha Chế",
    "nameEn": "Bars, Pubs & Cocktails",
    "icon": "🍸",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t54",
    "name": "Rạp Chiếu Phim & Điện Ảnh",
    "nameEn": "Cinema & Movie Theater",
    "icon": "🍿",
    "difficulty": 2,
    "totalVocabs": 24,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t55",
    "name": "Sân Vận Động & Bóng Đá",
    "nameEn": "Stadiums & Team Sports",
    "icon": "🏟️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#2563eb",
    "category": "general_advanced"
  },
  {
    "id": "t56",
    "name": "Phòng Gym & Thể Hình",
    "nameEn": "Gym & Strength Training",
    "icon": "🏋️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#2563eb",
    "category": "general_advanced"
  },
  {
    "id": "t57",
    "name": "Hồ Bơi & Bơi Lội",
    "nameEn": "Swimming Pools & Aquatics",
    "icon": "🏊",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t58",
    "name": "Bãi Biển & Thể Thao Biển",
    "nameEn": "Beaches & Coastal Activities",
    "icon": "🏖️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t59",
    "name": "Đảo Nhiệt Đới & Rạn San Hô",
    "nameEn": "Tropical Islands & Reefs",
    "icon": "🏝️",
    "difficulty": 2,
    "totalVocabs": 20,
    "color": "#0891b2",
    "category": "general_advanced"
  },
  {
    "id": "t60",
    "name": "Núi Non & Leo Núi",
    "nameEn": "Mountains & Hiking Trails",
    "icon": "⛰️",
    "difficulty": 2,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t61",
    "name": "Cắm Trại & Dã Ngoại",
    "nameEn": "Camping & Outdoor Gear",
    "icon": "⛺",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t62",
    "name": "Du Thuyền & Hải Trình",
    "nameEn": "Cruises & Ocean Voyages",
    "icon": "🚢",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t63",
    "name": "Khu Nghỉ Dưỡng & Spa",
    "nameEn": "Resorts & Spa Retreats",
    "icon": "🧖",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0d9488",
    "category": "general_advanced"
  },
  {
    "id": "t64",
    "name": "Hành Trình & Hành Lý Du Lịch",
    "nameEn": "Trips, Itineraries & Packing",
    "icon": "🧳",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t65",
    "name": "Điểm Tham Quan & Thắng Cảnh",
    "nameEn": "Landmarks & Sightseeing",
    "icon": "📸",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t66",
    "name": "Nhà Hàng & Gọi Món",
    "nameEn": "Restaurants & Ordering",
    "icon": "🍽️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t67",
    "name": "Chăm Sóc Khách Hàng & Hậu Mãi",
    "nameEn": "Customer Service & Support",
    "icon": "🎧",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t68",
    "name": "Giải Quyết Khiếu Nại & Hoàn Tiền",
    "nameEn": "Complaints, Refunds & Claims",
    "icon": "📋",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t69",
    "name": "Thanh Toán & Hóa Đơn",
    "nameEn": "Payments & Invoicing",
    "icon": "💳",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t70",
    "name": "Chuyển Khoản & Ngoại Tệ",
    "nameEn": "Transfers & Currency Exchange",
    "icon": "💱",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t71",
    "name": "Văn Hóa & Phong Tục Truyền Thống",
    "nameEn": "Culture, Customs & Traditions",
    "icon": "🏮",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t72",
    "name": "Nghệ Thuật Dân Gian & Thủ Công",
    "nameEn": "Traditional & Folk Arts",
    "icon": "🎨",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t73",
    "name": "Nhạc Cụ & Âm Nhạc",
    "nameEn": "Musical Instruments & Sound",
    "icon": "🎸",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t74",
    "name": "Múa Rối Nước & Sân Khấu",
    "nameEn": "Water Puppetry & Stagecraft",
    "icon": "🎭",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#9333ea",
    "category": "general_advanced"
  },
  {
    "id": "t75",
    "name": "Trang Phục Truyền Thống & Bản Sắc",
    "nameEn": "Traditional Costumes & Identity",
    "icon": "👘",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t76",
    "name": "Lễ Hội Dân Gian & Cộng Đồng",
    "nameEn": "Folk Festivals & Celebrations",
    "icon": "🎆",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#c084fc",
    "category": "general_advanced"
  },
  {
    "id": "t77",
    "name": "Di Sản Văn Hóa & Lịch Sử",
    "nameEn": "Cultural Heritage & Monuments",
    "icon": "🏺",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#b45309",
    "category": "general_advanced"
  },
  {
    "id": "t78",
    "name": "Kiến Trúc Cổ & Đền Đài",
    "nameEn": "Ancient Architecture & Temples",
    "icon": "🏯",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#b45309",
    "category": "general_advanced"
  },
  {
    "id": "t79",
    "name": "Thủ Công Mỹ Nghệ",
    "nameEn": "Handicrafts & Artisanship",
    "icon": "🧶",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t80",
    "name": "Làng Nghề & Nghệ Nhân",
    "nameEn": "Craft Villages & Artisans",
    "icon": "🪴",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t81",
    "name": "Ẩm Thực Đường Phố",
    "nameEn": "Street Food & Local Bites",
    "icon": "🍜",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t82",
    "name": "Đặc Sản & Món Ngon Việt Nam",
    "nameEn": "Vietnamese Cuisine Classics",
    "icon": "🥢",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#dc2626",
    "category": "general_advanced"
  },
  {
    "id": "t83",
    "name": "Thức Uống & Giải Khát",
    "nameEn": "Beverages & Refreshments",
    "icon": "🧋",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#b45309",
    "category": "general_advanced"
  },
  {
    "id": "t84",
    "name": "Trái Cây Nhiệt Đới",
    "nameEn": "Tropical Fruits & Orchards",
    "icon": "🥭",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t85",
    "name": "Hải Sản Tươi Sống",
    "nameEn": "Seafood & Shellfish",
    "icon": "🦞",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t86",
    "name": "Thực Phẩm Chay & Dinh Dưỡng",
    "nameEn": "Vegetarian & Plant-Based Foods",
    "icon": "🥗",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#16a34a",
    "category": "general_advanced"
  },
  {
    "id": "t87",
    "name": "Nhà Hàng Chay & Ăn Lành Mạnh",
    "nameEn": "Vegan Dining & Healthy Meals",
    "icon": "🥑",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#15803d",
    "category": "general_advanced"
  },
  {
    "id": "t88",
    "name": "Đồ Ăn Vặt & Bánh Kẹo",
    "nameEn": "Snacks, Sweets & Confectionery",
    "icon": "🍪",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t89",
    "name": "Rượu Vang & Nghệ Thuật Pha Chế",
    "nameEn": "Wine, Spirits & Mixology",
    "icon": "🍷",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#be123c",
    "category": "general_advanced"
  },
  {
    "id": "t90",
    "name": "Văn Hóa Ẩm Thực & Chế Biến",
    "nameEn": "Culinary Culture & Gastronomy",
    "icon": "👨‍🍳",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#d97706",
    "category": "general_advanced"
  },
  {
    "id": "t91",
    "name": "Chuỗi Đồ Ăn Nhanh & Mang Đi",
    "nameEn": "Quick-Service Chains & Menus",
    "icon": "🍕",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t92",
    "name": "Cửa Hàng Tiện Lợi & Bán Lẻ",
    "nameEn": "Convenience Stores & Checkout",
    "icon": "🏪",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t93",
    "name": "Mua Sắm & Thương Hiệu Cao Cấp",
    "nameEn": "Boutiques & Department Stores",
    "icon": "🛍️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t94",
    "name": "Thời Trang & Sàn Diễn",
    "nameEn": "Fashion Trends & Runways",
    "icon": "👗",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#ec4899",
    "category": "general_advanced"
  },
  {
    "id": "t95",
    "name": "Thiết Kế & Tư Duy Sáng Tạo",
    "nameEn": "Design & Creative Sketching",
    "icon": "✏️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#8b5cf6",
    "category": "general_advanced"
  },
  {
    "id": "t96",
    "name": "Quảng Cáo & Chiến Dịch Thương Hiệu",
    "nameEn": "Advertising & Brand Campaigns",
    "icon": "📣",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#d97706",
    "category": "business"
  },
  {
    "id": "t97",
    "name": "Văn Hóa Tiêu Dùng & Bán Lẻ",
    "nameEn": "Consumer Culture & E-Retail",
    "icon": "🏷️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t98",
    "name": "Mỹ Phẩm & Chăm Sóc Da",
    "nameEn": "Cosmetics & Skincare Routine",
    "icon": "💄",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#ec4899",
    "category": "general_advanced"
  },
  {
    "id": "t99",
    "name": "Làm Đẹp & Chăm Sóc Bản Thân",
    "nameEn": "Beauty, Self-Care & Elegance",
    "icon": "✨",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#ec4899",
    "category": "general_advanced"
  },
  {
    "id": "t100",
    "name": "Lối Sống Cân Bằng & Tinh Thần",
    "nameEn": "Balanced Lifestyle & Well-Being",
    "icon": "🧘",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#059669",
    "category": "general_advanced"
  },
  {
    "id": "t101",
    "name": "Cảm Xúc & Trạng Thái Tâm Lý",
    "nameEn": "Core Emotions & Moods",
    "icon": "😊",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#8b5cf6",
    "category": "academic"
  },
  {
    "id": "t102",
    "name": "Sắc Thái Cảm Xúc Nâng Cao",
    "nameEn": "Nuanced & Complex Emotions",
    "icon": "💭",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#8b5cf6",
    "category": "academic"
  },
  {
    "id": "t103",
    "name": "Tính Cách & Tâm Lý Cá Nhân",
    "nameEn": "Personality Types & Traits",
    "icon": "🎭",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#6366f1",
    "category": "academic"
  },
  {
    "id": "t104",
    "name": "Mối Quan Hệ & Sự Gắn Kết",
    "nameEn": "Relationships & Social Bonds",
    "icon": "🤝",
    "difficulty": 3,
    "totalVocabs": 32,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t105",
    "name": "Xung Đột & Đàm Phán Hòa Giải",
    "nameEn": "Conflict Resolution & Mediation",
    "icon": "⚖️",
    "difficulty": 3,
    "totalVocabs": 29,
    "color": "#4f46e5",
    "category": "general_advanced"
  },
  {
    "id": "t106",
    "name": "Kỹ Năng Giao Tiếp Xã Hội",
    "nameEn": "Social Skills & Empathy",
    "icon": "💬",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#8b5cf6",
    "category": "general_advanced"
  },
  {
    "id": "t107",
    "name": "Lãnh Đạo & Dẫn Dắt Đội Nhóm",
    "nameEn": "Leadership & Team Empowerment",
    "icon": "🧭",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t108",
    "name": "Quản Lý Thời Gian & Hiệu Suất",
    "nameEn": "Time Management & Productivity",
    "icon": "⏱️",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#0284c7",
    "category": "business"
  },
  {
    "id": "t109",
    "name": "Quản Lý Dự Án & Giao Việc",
    "nameEn": "Project & Task Management",
    "icon": "📌",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t110",
    "name": "Áp Lực Công Việc & Phục Hồi",
    "nameEn": "Work Stress & Burnout Recovery",
    "icon": "🌿",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#0d9488",
    "category": "general_advanced"
  },
  {
    "id": "t111",
    "name": "Sự Nghiệp & Chế Độ Đãi Ngộ",
    "nameEn": "Careers, Salaries & Benefits",
    "icon": "💼",
    "difficulty": 3,
    "totalVocabs": 32,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t112",
    "name": "Môi Trường Làm Việc Hiện Đại",
    "nameEn": "Modern & Hybrid Workplaces",
    "icon": "🏢",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#0284c7",
    "category": "business"
  },
  {
    "id": "t113",
    "name": "Kỹ Năng Mềm & Tư Duy Phản Biện",
    "nameEn": "Soft Skills & Critical Thinking",
    "icon": "🧠",
    "difficulty": 3,
    "totalVocabs": 29,
    "color": "#7c3aed",
    "category": "academic"
  },
  {
    "id": "t114",
    "name": "Phỏng Vấn & Tuyển Dụng",
    "nameEn": "Job Interviews & Recruitment",
    "icon": "📝",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t115",
    "name": "Doanh Nghiệp & Khởi Nghiệp",
    "nameEn": "Corporations & Entrepreneurship",
    "icon": "🏢",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t116",
    "name": "Tài Chính Cá Nhân & Ngân Sách",
    "nameEn": "Personal Finance & Budgeting",
    "icon": "💰",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t117",
    "name": "Đầu Tư & Thị Trường Chứng Khoán",
    "nameEn": "Investing & Stock Markets",
    "icon": "📈",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t118",
    "name": "Tài Khoản & Dịch Vụ Ngân Hàng",
    "nameEn": "Bank Accounts & Services",
    "icon": "🏦",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t119",
    "name": "Thương Mại Điện Tử & Thanh Toán",
    "nameEn": "E-Commerce & Digital Checkout",
    "icon": "🛒",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#0284c7",
    "category": "business"
  },
  {
    "id": "t120",
    "name": "Logistics & Chuỗi Cung Ứng",
    "nameEn": "Logistics & Supply Chain",
    "icon": "🚚",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#0891b2",
    "category": "business"
  },
  {
    "id": "t121",
    "name": "Quản Trị Doanh Nghiệp & Chiến Lược",
    "nameEn": "Business Administration & Strategy",
    "icon": "📊",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t122",
    "name": "Chiến Lược Marketing & Thương Hiệu",
    "nameEn": "Marketing Strategy & Branding",
    "icon": "📢",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#d97706",
    "category": "business"
  },
  {
    "id": "t123",
    "name": "Sản Xuất & Vận Hành Nhà Máy",
    "nameEn": "Production & Manufacturing Ops",
    "icon": "🏭",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#475569",
    "category": "business"
  },
  {
    "id": "t124",
    "name": "Kinh Tế Học Vĩ Mô & Vi Mô",
    "nameEn": "Micro & Macroeconomics",
    "icon": "📉",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t125",
    "name": "Tài Chính Quốc Tế & Ngoại Thương",
    "nameEn": "International Finance & Trade",
    "icon": "🌐",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t126",
    "name": "Khởi Nghiệp & Gọi Vốn Đầu Tư",
    "nameEn": "Startups & Venture Capital",
    "icon": "🚀",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#4f46e5",
    "category": "business"
  },
  {
    "id": "t127",
    "name": "CNTT, An Ninh Mạng & Đám Mây",
    "nameEn": "IT, Cybersecurity & Cloud",
    "icon": "💻",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#0284c7",
    "category": "specialized"
  },
  {
    "id": "t128",
    "name": "Mạng Xã Hội & Sáng Tạo Nội Dung",
    "nameEn": "Social Media & Viral Content",
    "icon": "📱",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#ec4899",
    "category": "business"
  },
  {
    "id": "t129",
    "name": "Báo Chí & Nghiệp Vụ Biên Tập",
    "nameEn": "Journalism & News Reporting",
    "icon": "📰",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#475569",
    "category": "business"
  },
  {
    "id": "t130",
    "name": "Quan Hệ Công Chúng (PR) & Hình Ảnh",
    "nameEn": "Public Relations & Reputation",
    "icon": "🎙️",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#d97706",
    "category": "business"
  },
  {
    "id": "t131",
    "name": "Quảng Cáo & Truyền Thông Thương Mại",
    "nameEn": "Advertising & Commercial Media",
    "icon": "📺",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#d97706",
    "category": "business"
  },
  {
    "id": "t132",
    "name": "Bán Hàng & Đàm Phán B2B",
    "nameEn": "Sales Pipeline & Negotiation",
    "icon": "🤝",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t133",
    "name": "Trải Nghiệm & Hỗ Trợ Khách Hàng",
    "nameEn": "Customer Experience & Help Desk",
    "icon": "💬",
    "difficulty": 3,
    "totalVocabs": 30,
    "color": "#0284c7",
    "category": "business"
  },
  {
    "id": "t134",
    "name": "Phương Pháp Nghiên Cứu Khoa Học",
    "nameEn": "Research Methodology",
    "icon": "🔬",
    "difficulty": 3,
    "totalVocabs": 28,
    "color": "#7c3aed",
    "category": "academic"
  },
  {
    "id": "t135",
    "name": "Quản Lý Chất Lượng (QA/QC)",
    "nameEn": "Quality Assurance & Standards",
    "icon": "✅",
    "difficulty": 3,
    "totalVocabs": 27,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t136",
    "name": "Thiên Nhiên Hoang Dã & Sinh Quyển",
    "nameEn": "Wilderness & Wildlife Habitats",
    "icon": "🌲",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#15803d",
    "category": "general_advanced"
  },
  {
    "id": "t137",
    "name": "Thiên Tai & Khí Tượng Học",
    "nameEn": "Meteorology & Disasters",
    "icon": "🌪️",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#dc2626",
    "category": "academic"
  },
  {
    "id": "t138",
    "name": "Lễ Hội & Văn Hóa Quốc Tế",
    "nameEn": "Global Festivals & Heritage",
    "icon": "🎉",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#c084fc",
    "category": "general_advanced"
  },
  {
    "id": "t139",
    "name": "Thời Trang Cao Cấp & May Mặc",
    "nameEn": "Haute Couture & Costumes",
    "icon": "🎭",
    "difficulty": 3,
    "totalVocabs": 24,
    "color": "#fb7185",
    "category": "general_advanced"
  },
  {
    "id": "t140",
    "name": "Môn Học Chuyên Sâu",
    "nameEn": "Advanced Academic Subjects",
    "icon": "📚",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#818cf8",
    "category": "academic"
  },
  {
    "id": "t141",
    "name": "Nghệ Thuật Thị Giác & Triển Lãm",
    "nameEn": "Visual Arts & Curation",
    "icon": "🖼️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#f472b6",
    "category": "general_advanced"
  },
  {
    "id": "t142",
    "name": "Kiến Trúc & Thiết Kế Đô Thị",
    "nameEn": "Architecture & Urban Planning",
    "icon": "🏛️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#2dd4bf",
    "category": "specialized"
  },
  {
    "id": "t143",
    "name": "Truyền Thông Đa Phương Tiện & Báo Chí",
    "nameEn": "Mass Media & Journalism",
    "icon": "📱",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#f43f5e",
    "category": "specialized"
  },
  {
    "id": "t144",
    "name": "Dụng Cụ Học Tập & Thiết Bị Nghiên Cứu",
    "nameEn": "Advanced Educational Tools",
    "icon": "✏️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#34d399",
    "category": "academic"
  },
  {
    "id": "t145",
    "name": "Ẩm Thực Cao Cấp & Nhà Hàng",
    "nameEn": "Fine Dining & Gastronomy",
    "icon": "🍽️",
    "difficulty": 3,
    "totalVocabs": 25,
    "color": "#fbbf24",
    "category": "general_advanced"
  },
  {
    "id": "t146",
    "name": "CNTT & Trí Tuệ Nhân Tạo",
    "nameEn": "IT & Artificial Intelligence",
    "icon": "💻",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#0284c7",
    "category": "specialized"
  },
  {
    "id": "t147",
    "name": "Y Tế & Chăm Sóc Sức Khỏe",
    "nameEn": "Healthcare & Medicine",
    "icon": "🏥",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#e11d48",
    "category": "specialized"
  },
  {
    "id": "t148",
    "name": "Tài Chính & Ngân Hàng",
    "nameEn": "Finance & Banking",
    "icon": "📈",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t149",
    "name": "Luật Pháp & Pháp Lý",
    "nameEn": "Law & Jurisprudence",
    "icon": "⚖️",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#4f46e5",
    "category": "specialized"
  },
  {
    "id": "t150",
    "name": "Môi Trường & Sinh Thái",
    "nameEn": "Environment & Ecosystem",
    "icon": "🌿",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#16a34a",
    "category": "academic"
  },
  {
    "id": "t151",
    "name": "Marketing & Truyền Thông",
    "nameEn": "Marketing & Strategic Media",
    "icon": "📢",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#d97706",
    "category": "business"
  },
  {
    "id": "t152",
    "name": "Du Lịch & Hàng Không",
    "nameEn": "Aviation & Hospitality",
    "icon": "✈️",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#0284c7",
    "category": "general_advanced"
  },
  {
    "id": "t153",
    "name": "Khoa Học & Nghiên Cứu",
    "nameEn": "Science & Scientific Research",
    "icon": "🔬",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#7c3aed",
    "category": "academic"
  },
  {
    "id": "t154",
    "name": "Nghệ Thuật & Thiết Kế",
    "nameEn": "Art, Aesthetics & Design",
    "icon": "🎨",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#db2777",
    "category": "general_advanced"
  },
  {
    "id": "t155",
    "name": "Thể Thao & Huấn Luyện",
    "nameEn": "Professional Sports & Athletics",
    "icon": "⚽",
    "difficulty": 3,
    "totalVocabs": 35,
    "color": "#ea580c",
    "category": "general_advanced"
  },
  {
    "id": "t_ielts_collocations",
    "name": "Collocations Học Thuật IELTS Band 7.5+",
    "nameEn": "IELTS Academic Collocations",
    "icon": "🎓",
    "difficulty": 4,
    "totalVocabs": 30,
    "color": "#7c3aed",
    "category": "academic"
  },
  {
    "id": "t_toeic_business_collocations",
    "name": "Collocations Kinh Doanh & Công Sở TOEIC",
    "nameEn": "TOEIC Business Collocations",
    "icon": "💼",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#059669",
    "category": "business"
  },
  {
    "id": "t_essential_phrasal_verbs",
    "name": "Cụm Động Từ Thông Dụng (Phrasal Verbs)",
    "nameEn": "Essential Phrasal Verbs",
    "icon": "⚡",
    "difficulty": 3,
    "totalVocabs": 20,
    "color": "#4f46e5",
    "category": "general_advanced"
  },
  {
    "id": "t_idioms_expressions",
    "name": "Thành Ngữ & Quán Ngữ (Idioms)",
    "nameEn": "Idioms & Figurative Expressions",
    "icon": "💡",
    "difficulty": 4,
    "totalVocabs": 20,
    "color": "#db2777",
    "category": "general_advanced"
  }
];

/**
 * Toàn bộ danh sách từ vựng nâng cao (4.347 mục gồm từ đơn, học thuật & 90 cụm Collocations/Idioms/Phrasal Verbs)
 */
export const ADVANCED_VOCABULARIES: AdvancedVocabularyItem[] = [
  ...(MOCK_VOCABULARIES as AdvancedVocabularyItem[]),
  ...ACADEMIC_COLLOCATIONS.map((item) => ({ ...item, difficulty: 4 })),
  ...BUSINESS_COLLOCATIONS.map((item) => ({ ...item, difficulty: 3 })),
  ...ESSENTIAL_PHRASAL_VERBS.map((item) => ({ ...item, difficulty: 3 })),
  ...ESSENTIAL_IDIOMS.map((item) => ({ ...item, difficulty: 4 })),
];

let advancedVocabMapCache: Map<string, AdvancedVocabularyItem> | null = null;

function getAdvancedVocabMap(): Map<string, AdvancedVocabularyItem> {
  if (!advancedVocabMapCache) {
    advancedVocabMapCache = new Map();
    for (const item of ADVANCED_VOCABULARIES) {
      advancedVocabMapCache.set(item.id, item);
    }
  }
  return advancedVocabMapCache;
}

/**
 * O(1) lookup for an advanced vocabulary item by ID
 */
export function getAdvancedVocabularyById(id: string): AdvancedVocabularyItem | undefined {
  if (!id) return undefined;
  return getAdvancedVocabMap().get(id);
}

/**
 * Helper to get advanced vocabularies filtered by themeId
 */
export function getAdvancedVocabulariesByTheme(themeId: string): AdvancedVocabularyItem[] {
  return ADVANCED_VOCABULARIES.filter((v) => v.themeId === themeId);
}

/**
 * Helper to search advanced vocabularies by keyword
 */
export function searchAdvancedVocabularies(query: string): AdvancedVocabularyItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return ADVANCED_VOCABULARIES;
  return ADVANCED_VOCABULARIES.filter(
    (v) =>
      v.word.toLowerCase().includes(q) ||
      (v.definitionVn && v.definitionVn.toLowerCase().includes(q)) ||
      (v.definition && v.definition.toLowerCase().includes(q))
  );
}
