import type { ConversationDifficulty, Topic } from "../types";

export const QUICK_CUSTOM_TOPIC_IDEAS: string[] = [
  "Gọi điện đặt lịch khám nha khoa",
  "Đàm phán mức lương khi nhận việc",
  "Thuyết trình ý tưởng sản phẩm mới",
  "Trò chuyện làm quen ở quán cà phê",
  "Khiếu nại dịch vụ giao hàng chậm",
  "Hỏi đường khi du lịch nước ngoài",
  "Trao đổi đồ án với giảng viên",
  "Bàn luận về bộ phim yêu thích",
  "Thuê căn hộ và hỏi về hợp đồng",
];

/**
 * Normalizes Vietnamese & English text for accent-insensitive search matching.
 */
export function normalizeSearchText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Returns a concise curated batch of topic suggestions without dumping the entire catalog.
 */
export function getTopicSuggestions(
  allTopics: Topic[],
  query: string,
  currentTopicId?: string | null,
  rotationSeed = 0,
  limit = 4
): Topic[] {
  const pool = allTopics.filter((t) => t.id !== currentTopicId);
  const cleanQuery = normalizeSearchText(query);

  if (!cleanQuery) {
    if (pool.length <= limit) return pool;
    const step = Math.max(1, limit);
    const start = ((rotationSeed % Math.ceil(pool.length / step)) * step) % pool.length;
    const picked: Topic[] = [];
    for (let i = 0; i < Math.min(limit, pool.length); i++) {
      picked.push(pool[(start + i) % pool.length]);
    }
    return picked;
  }

  return pool
    .filter((topic) => {
      const haystack = normalizeSearchText(
        `${topic.name} ${topic.nameEn} ${topic.description} ${topic.level}`
      );
      return haystack.includes(cleanQuery);
    })
    .slice(0, limit);
}

/**
 * Returns rotating free-form custom topic ideas, optionally filtered by query.
 */
export function getCustomTopicIdeas(
  query: string,
  rotationSeed = 0,
  limit = 3
): string[] {
  const cleanQuery = normalizeSearchText(query);
  if (cleanQuery) {
    return QUICK_CUSTOM_TOPIC_IDEAS.filter((idea) =>
      normalizeSearchText(idea).includes(cleanQuery)
    ).slice(0, limit);
  }

  const start =
    QUICK_CUSTOM_TOPIC_IDEAS.length > 0
      ? (rotationSeed * limit) % QUICK_CUSTOM_TOPIC_IDEAS.length
      : 0;
  const picked: string[] = [];
  for (let i = 0; i < Math.min(limit, QUICK_CUSTOM_TOPIC_IDEAS.length); i++) {
    picked.push(
      QUICK_CUSTOM_TOPIC_IDEAS[(start + i) % QUICK_CUSTOM_TOPIC_IDEAS.length]
    );
  }
  return picked;
}

/**
 * Builds a complete Topic descriptor for any user-specified free-form conversation topic.
 */
export function createCustomTopic(
  rawTitle: string,
  level: ConversationDifficulty = "Beginner"
): Topic {
  const cleanTitle = rawTitle.trim().replace(/\s+/g, " ") || "Free Conversation";
  const asciiSlug = normalizeSearchText(cleanTitle)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
  const id = `custom_${asciiSlug || "topic"}_${Date.now().toString(36)}`;

  return {
    id,
    name: cleanTitle,
    nameEn: cleanTitle,
    description: `Chủ đề giao tiếp tự chọn: ${cleanTitle}`,
    level,
    goals: [
      {
        id: `${id}_g1`,
        name: `Mở đầu & nêu bối cảnh "${cleanTitle}"`,
        nameEn: "Introduce the situation clearly",
        keywords: ["hello", "hi", "like", "want", "need", "about", "today", "please"],
      },
      {
        id: `${id}_g2`,
        name: "Đặt câu hỏi hoặc trao đổi chi tiết cụ thể",
        nameEn: "Ask follow-up questions or share details",
        keywords: ["what", "how", "why", "when", "where", "could", "can", "would", "think"],
      },
      {
        id: `${id}_g3`,
        name: "Phản hồi tự nhiên và chốt ý hội thoại",
        nameEn: "Respond naturally and wrap up",
        keywords: ["thank", "great", "sounds", "agree", "sure", "okay", "yes", "appreciate"],
      },
    ],
    welcomeMessage: {
      text: `Hello! Let's start a realistic conversation about "${cleanTitle}". How would you like to kick things off?`,
      vi: `Xin chào! Hãy cùng bắt đầu cuộc hội thoại thực tế về chủ đề "${cleanTitle}" nhé. Bạn muốn mở lời như thế nào?`,
    },
    suggestions: [
      `Hi, I'd like to talk about ${cleanTitle} today.`,
      "Could you help me practice this situation step by step?",
    ],
    suggestedWords: [
      { word: "discuss", meaning: "thảo luận" },
      { word: "situation", meaning: "tình huống" },
      { word: "prefer", meaning: "ưu tiên, thích hơn" },
    ],
    advice: `Cứ phản xạ tự nhiên xoay quanh "${cleanTitle}". AI đã được nạp bối cảnh riêng và sẽ gợi ý từ vựng sát tình huống cho bạn.`,
  };
}
