import { LEVEL_TITLES, LEVEL_XP } from "@/shared/constants";
import type {
  AchievementEvaluationStats,
  AchievementItem,
  ShopCosmeticItem,
  SkillKey,
  SkillMinutes,
  TitleProgressionItem,
} from "../types";

export const TOTAL_VOCAB_TARGET = 3903;

export const AVAILABLE_EMOJIS = ["🦉", "🎓", "🦊", "🦁", "🚀", "👑", "⚡", "🎯"] as const;

export const EMPTY_SKILL_MINUTES: SkillMinutes = {
  dictation: 0,
  shadowing: 0,
  speaking: 0,
  vocab: 0,
  writing: 0,
};

interface ShopCatalogEntry {
  id: string;
  name: string;
  emoji: string;
  category: "cosmetic" | "frame" | "bubble" | "consumable";
  equippable: boolean;
}

export const SHOP_COSMETIC_CATALOG: Record<string, ShopCatalogEntry> = {
  premium_owl: {
    id: "premium_owl",
    name: "Mũ Cử Nhân Cú Vàng",
    emoji: "🎓",
    category: "cosmetic",
    equippable: true,
  },
  cyber_glasses: {
    id: "cyber_glasses",
    name: "Kính Cyberpunk Neon",
    emoji: "🕶️",
    category: "cosmetic",
    equippable: true,
  },
  golden_badge: {
    id: "golden_badge",
    name: "Vương Miện Hoàng Gia",
    emoji: "👑",
    category: "cosmetic",
    equippable: true,
  },
  ielts_champion_cape: {
    id: "ielts_champion_cape",
    name: "Áo Choàng Quán Quân",
    emoji: "🦸",
    category: "cosmetic",
    equippable: true,
  },
  streak_freeze: {
    id: "streak_freeze",
    name: "Bùa Bảo Vệ Streak",
    emoji: "🧊",
    category: "consumable",
    equippable: false,
  },
  super_streak_shield: {
    id: "super_streak_shield",
    name: "Khiên Kim Cương 3 Ngày",
    emoji: "🛡️",
    category: "consumable",
    equippable: false,
  },
  double_xp: {
    id: "double_xp",
    name: "Thuốc Nhân Đôi XP",
    emoji: "⚡",
    category: "consumable",
    equippable: false,
  },
};

export const EQUIPPED_COSMETIC_EMOJI: Record<string, string> = {
  premium_owl: "🎓",
  cyber_glasses: "🕶️",
  golden_badge: "👑",
  ielts_champion_cape: "🦸",
};

export function normalizeSkillKey(rawSkill: string): SkillKey | null {
  const key = rawSkill.trim().toLowerCase();
  if (key === "dictation") return "dictation";
  if (key === "shadowing") return "shadowing";
  if (key === "speaking" || key === "ai_ask") return "speaking";
  if (key === "vocab" || key === "vocabulary") return "vocab";
  if (key === "writing" || key === "grammar") return "writing";
  return null;
}

export function aggregateSkillMinutes(
  records: Array<{ skill: string; minutes: number }>
): SkillMinutes {
  const result: SkillMinutes = { ...EMPTY_SKILL_MINUTES };
  for (const row of records) {
    const normalized = normalizeSkillKey(row.skill);
    if (!normalized) continue;
    const mins = Number(row.minutes) || 0;
    if (mins > 0) {
      result[normalized] += Math.round(mins);
    }
  }
  return result;
}

function formatProgressLabel(current: number, target: number, unit: string, unlocked: boolean): string {
  if (unlocked) {
    return unit ? `${Math.min(current, target)}/${target} ${unit}` : "Đã mở khóa";
  }
  const clamped = Math.max(0, Math.min(current, target));
  return unit ? `${clamped}/${target} ${unit}` : `${clamped}/${target}`;
}

export function evaluateAchievements(stats: AchievementEvaluationStats): AchievementItem[] {
  const maxStreak = Math.max(stats.currentStreak || 0, stats.longestStreak || 0);
  const firstStepValue = stats.totalXp > 0 || stats.wordsLearned > 0 || stats.minutesStudied > 0 ? 1 : 0;

  const definitions: Array<{
    id: string;
    title: string;
    titleEn: string;
    description: string;
    iconKey: AchievementItem["iconKey"];
    category: AchievementItem["category"];
    xpReward: number;
    currentValue: number;
    targetValue: number;
    unit: string;
  }> = [
    {
      id: "first_steps",
      title: "Bước Chân Đầu Tiên",
      titleEn: "First Steps",
      description: "Hoàn thành bài học đầu tiên hoặc tích lũy điểm XP trên hệ thống.",
      iconKey: "sparkles",
      category: "milestone",
      xpReward: 50,
      currentValue: firstStepValue,
      targetValue: 1,
      unit: "",
    },
    {
      id: "streak_master",
      title: "Ngọn Lửa Bền Bỉ",
      titleEn: "Streak Master",
      description: "Duy trì chuỗi học tập liên tục đạt mốc 7 ngày không gián đoạn.",
      iconKey: "flame",
      category: "streak",
      xpReward: 150,
      currentValue: maxStreak,
      targetValue: 7,
      unit: "ngày",
    },
    {
      id: "bookworm",
      title: "Kho Tàng Từ Vựng",
      titleEn: "Vocabulary Collector",
      description: "Luyện tập và ghi nhớ ít nhất 50 từ vựng trong kho cá nhân.",
      iconKey: "book",
      category: "mastery",
      xpReward: 200,
      currentValue: stats.wordsLearned,
      targetValue: 50,
      unit: "từ",
    },
    {
      id: "arena_champion",
      title: "Chiến Thần Đấu Trường",
      titleEn: "Arena Champion",
      description: "Giành chiến thắng 5 trận đối kháng từ vựng tại PvP Arena.",
      iconKey: "swords",
      category: "arena",
      xpReward: 300,
      currentValue: stats.pvpWins,
      targetValue: 5,
      unit: "trận thắng",
    },
    {
      id: "essay_pro",
      title: "Cao Thủ Luyện Đề",
      titleEn: "Exam Strategist",
      description: "Hoàn thành 5 bài kiểm tra hoặc luyện đề chuẩn trong Phòng Thi Thử.",
      iconKey: "award",
      category: "mastery",
      xpReward: 250,
      currentValue: stats.examsCompleted,
      targetValue: 5,
      unit: "bài thi",
    },
    {
      id: "perfect_score",
      title: "Đôi Tai Siêu Đẳng",
      titleEn: "Listening Virtuoso",
      description: "Hoàn thành 5 bài luyện nghe chép Dictation / Shadowing song ngữ.",
      iconKey: "headphones",
      category: "mastery",
      xpReward: 200,
      currentValue: stats.listeningCompleted,
      targetValue: 5,
      unit: "bài nghe",
    },
    {
      id: "big_spender",
      title: "Nhà Sưu Tầm XP Shop",
      titleEn: "Shop Collector",
      description: "Mua ít nhất 1 vật phẩm hoặc trang phục bằng Vàng tích lũy.",
      iconKey: "gem",
      category: "special",
      xpReward: 100,
      currentValue: stats.shopPurchasesCount > 0 || stats.streakFreezes > 0 ? Math.max(1, stats.shopPurchasesCount) : 0,
      targetValue: 1,
      unit: "vật phẩm",
    },
    {
      id: "legend",
      title: "Huyền Thoại Ngôn Ngữ",
      titleEn: "XP Legend",
      description: "Chạm mốc Cấp độ 10 và khẳng định vị thế học viên kỳ cựu.",
      iconKey: "crown",
      category: "milestone",
      xpReward: 500,
      currentValue: stats.level,
      targetValue: 10,
      unit: "cấp",
    },
  ];

  return definitions.map((def) => {
    const safeCurrent = Math.max(0, Math.floor(def.currentValue || 0));
    const unlocked = safeCurrent >= def.targetValue;
    const clampedCurrent = Math.min(safeCurrent, def.targetValue);
    const progressPct = Math.min(100, Math.round((clampedCurrent / def.targetValue) * 100));

    return {
      id: def.id,
      title: def.title,
      titleEn: def.titleEn,
      description: def.description,
      iconKey: def.iconKey,
      category: def.category,
      xpReward: def.xpReward,
      unlocked,
      progress: formatProgressLabel(safeCurrent, def.targetValue, def.unit, unlocked),
      progressPct,
      currentValue: safeCurrent,
      targetValue: def.targetValue,
    };
  });
}

export function buildTitleProgression(currentLevel: number): TitleProgressionItem[] {
  const safeLevel = Math.max(1, Math.min(currentLevel || 1, Object.keys(LEVEL_TITLES).length));
  const canonicalMilestones = [1, 3, 5, 8, 10, 12, 15];
  const milestoneSet = new Set(canonicalMilestones);
  if (LEVEL_TITLES[safeLevel]) {
    milestoneSet.add(safeLevel);
  }

  return Array.from(milestoneSet)
    .sort((a, b) => a - b)
    .map((lvl) => ({
      level: lvl,
      title: LEVEL_TITLES[lvl] || `Cấp ${lvl}`,
      xpRequired: LEVEL_XP[lvl - 1] ?? 0,
      unlocked: safeLevel >= lvl,
      isCurrent: safeLevel === lvl,
    }));
}

export function buildShopInventory(
  purchaseLogs: Array<{ itemId: string; quantity?: number; isEquipped?: boolean }>,
  activeAvatarFrame?: string | null,
  activeChatBubble?: string | null,
  avatarEmoji?: string | null
): ShopCosmeticItem[] {
  const ownedMap = new Map<string, { quantity: number; isEquipped: boolean }>();

  for (const log of purchaseLogs) {
    const existing = ownedMap.get(log.itemId);
    const qty = Math.max(1, log.quantity ?? 1);
    const equippedByField =
      (log.itemId.includes("frame") && activeAvatarFrame === log.itemId) ||
      (log.itemId.includes("bubble") && activeChatBubble === log.itemId) ||
      (EQUIPPED_COSMETIC_EMOJI[log.itemId] && EQUIPPED_COSMETIC_EMOJI[log.itemId] === avatarEmoji) ||
      Boolean(log.isEquipped);

    if (existing) {
      existing.quantity += qty;
      existing.isEquipped = existing.isEquipped || equippedByField;
    } else {
      ownedMap.set(log.itemId, { quantity: qty, isEquipped: equippedByField });
    }
  }

  const cosmeticKeys = ["premium_owl", "cyber_glasses", "golden_badge", "ielts_champion_cape"];
  const items: ShopCosmeticItem[] = [];

  for (const itemId of cosmeticKeys) {
    const meta = SHOP_COSMETIC_CATALOG[itemId];
    const ownedEntry = ownedMap.get(itemId);
    items.push({
      id: itemId,
      name: meta.name,
      emoji: meta.emoji,
      category: meta.category,
      equippable: true,
      owned: Boolean(ownedEntry),
      equipped: Boolean(ownedEntry?.isEquipped),
      quantity: ownedEntry?.quantity ?? 0,
    });
  }

  // Include any extra owned frames, chat bubbles, or consumables from PurchaseLog
  for (const [itemId, entry] of ownedMap.entries()) {
    if (cosmeticKeys.includes(itemId)) continue;
    const known = SHOP_COSMETIC_CATALOG[itemId];
    const isFrame = itemId.includes("frame");
    const isBubble = itemId.includes("bubble");
    items.push({
      id: itemId,
      name: known?.name || itemId,
      emoji: known?.emoji || (isFrame ? "🖼️" : isBubble ? "💬" : "🎁"),
      category: known?.category || (isFrame ? "frame" : isBubble ? "bubble" : "consumable"),
      equippable: known ? known.equippable : isFrame || isBubble,
      owned: true,
      equipped: entry.isEquipped,
      quantity: entry.quantity,
    });
  }

  return items;
}
