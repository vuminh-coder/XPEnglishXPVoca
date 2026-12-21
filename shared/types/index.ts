export interface UserPreferences {
  dailyGoal?: number;
  dailyMinutes?: number;
  notifyXp?: boolean;
  notifyChallenge?: boolean;
  notifyStreak?: boolean;
  darkMode?: boolean;
  hideFromLeaderboard?: boolean;
  leaderboardAlias?: string;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  level: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  avatarEmoji: string;
  bio: string;
  preferences?: UserPreferences | null;
  title: string;
  wordsLearned: number;
  wordsToReview: number;
  minutesStudied: number;
  imageUrl?: string;
  avatar?: string;
  avatarUrl?: string;
  coins?: number;
  streakFreezes?: number;
  role?: "USER" | "ADMIN";
  isPremium?: boolean;
  premiumTier?: "monthly" | "yearly" | "lifetime";
  premiumExpiresAt?: string | null;
  premiumStartedAt?: string | null;
  doubleXpUntil?: string | null;
  activeAvatarFrame?: string | null;
  activeChatBubble?: string | null;
  hasPassword?: boolean;
  ageConfirmedAt?: string | null;
  emailVerifiedAt?: string | null;
}

export interface Vocabulary {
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
  synonyms: string[];
  antonyms: string[];
}

export interface LearnedVocabulary {
  userId: string;
  vocabId: string;
  proficiency: number;
  lastPracticed: string | null;
  nextReview: string | null;
  isFavorite: boolean;
  isLearned?: boolean;
  word?: string;
  phonetic?: string;
  definition?: string;
  definitionVn?: string;
  pos?: string;
  difficulty?: number;
  frequency?: number;
  themeId?: string;
  examples?: string[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface Achievement {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  category: string;
  condition: { type: string; value: number };
  xpBonus: number;
}

export interface GeneratedFlashcard {
  id: string;
  word: string;
  phonetic: string;
  pos: string;
  definitionVn: string;
  contextSentence: string;
  contextTranslation: string;
  memoryTip?: string;
}

export interface GeneratedQuiz {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface VideoStudySetResponse {
  summary: {
    en: string;
    vn: string;
  };
  flashcards: GeneratedFlashcard[];
  quizzes: GeneratedQuiz[];
  totalWords: number;
  sourceVideoId: string;
}