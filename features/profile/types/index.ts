export type SkillKey = "dictation" | "shadowing" | "speaking" | "vocab" | "writing";

export type SkillMinutes = Record<SkillKey, number>;

export type AchievementCategory = "milestone" | "streak" | "mastery" | "arena" | "special";

export type AchievementIconKey =
  | "sparkles"
  | "flame"
  | "book"
  | "swords"
  | "award"
  | "headphones"
  | "gem"
  | "crown";

export interface AchievementEvaluationStats {
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  wordsLearned: number;
  minutesStudied: number;
  streakFreezes: number;
  examsCompleted: number;
  pvpMatches: number;
  pvpWins: number;
  listeningCompleted: number;
  friendsCount: number;
  shopPurchasesCount: number;
  coins: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  iconKey: AchievementIconKey;
  category: AchievementCategory;
  xpReward: number;
  unlocked: boolean;
  progress: string;
  progressPct: number;
  currentValue: number;
  targetValue: number;
}

export interface TitleProgressionItem {
  level: number;
  title: string;
  xpRequired: number;
  unlocked: boolean;
  isCurrent: boolean;
}

export interface ShopCosmeticItem {
  id: string;
  name: string;
  emoji: string;
  category: "cosmetic" | "frame" | "bubble" | "consumable";
  equippable: boolean;
  owned: boolean;
  equipped: boolean;
  quantity: number;
}

export interface ProfileStudyGoalSummary {
  targetExam: string;
  targetScore: number | null;
  targetDate: string | null;
  currentLevel: string | null;
  weeklyHours: number;
  dailyMinutesTarget: number;
}

export interface ProfileStatsSnapshot {
  wordsLearned: number;
  examsCompleted: number;
  pvpMatches: number;
  pvpWins: number;
  listeningCompleted: number;
  friendsCount: number;
  shopPurchasesCount: number;
}

export interface ProfileOverviewResponse {
  profile: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    level: number;
    totalXp: number;
    currentStreak: number;
    longestStreak: number;
    minutesStudied: number;
    avatarEmoji: string;
    avatarUrl: string | null;
    bio?: string;
    preferences?: Record<string, unknown> | null;
    title: string;
    coins: number;
    streakFreezes: number;
    role: string;
    isPremium: boolean;
    premiumTier: string | null;
    activeAvatarFrame: string | null;
    activeChatBubble: string | null;
    doubleXpUntil: string | null;
    wordsLearned: number;
  };
  stats: ProfileStatsSnapshot;
  skillMinutes: SkillMinutes;
  achievements: AchievementItem[];
  unlockedAchievementsCount: number;
  titleProgression: TitleProgressionItem[];
  inventory: ShopCosmeticItem[];
  studyGoal: ProfileStudyGoalSummary | null;
}
