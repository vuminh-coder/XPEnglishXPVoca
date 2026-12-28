import { create } from "zustand";
import { User } from "@/shared/types";
import { useVocabularyStore } from "./vocabularyStore";
import { useVocabularyCatalogStore } from "./vocabularyCatalogStore";
import {
  addSkillPracticeMinutes,
  addSkillPracticeSession,
  clearUserAnalyticsLocalStorage,
  SKILL_CONFIGS,
  SkillType,
} from "./skillChartStore";
import { useAnalyticsCatalogStore } from "./analyticsCatalogStore";
import { useReadingCatalogStore } from "./readingCatalogStore";
import { usePracticeCatalogStore } from "./practiceCatalogStore";
import { useGameCatalogStore } from "./gameCatalogStore";
import { useAudioCatalogStore } from "./audioCatalogStore";
import { useVideoCatalogStore } from "./videoCatalogStore";
import { useLeaderboardCatalogStore } from "./leaderboardCatalogStore";
import { useProfileCatalogStore } from "./profileCatalogStore";
import { useCommunityCatalogStore } from "./communityCatalogStore";
import { useRoadmapCatalogStore } from "./roadmapCatalogStore";
import { useListeningStore } from "./listeningStore";
import { clearUserStudyRoomLocalStorage, useStudyRoomStore } from "./studyRoomStore";
import { clearUserMyVideoLocalStorage, useVideoStore } from "./videoStore";
import { clearUserGameRecordsLocalStorage } from "@/features/games/utils/gameRecords";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";
import { clearUserRoadmapLocalStorage } from "@/shared/utils/storageKeys";
import { resetVocabXpRewardGuards } from "@/shared/utils/vocabXpGuards";
import { calculateLevelFromXp, calculateLevelProgression } from "@/shared/utils/xp";
import { useNotificationStore } from "./notificationStore";
import {
  enqueueXpTelemetry,
  hydrateAndFlushXpQueue,
  resetXpTelemetryQueue,
  setTelemetryFlushCallbacks,
} from "./telemetryQueue";

let telemetryBridgeBound = false;

function registerUserTelemetryBridge(getState: () => UserState) {
  if (telemetryBridgeBound) return;
  telemetryBridgeBound = true;
  setTelemetryFlushCallbacks({
    getCurrentUserId: () => getState().user?.id,
    onSyncedStats: (data) => {
      const current = getState().user;
      if (!current) return;
      const patch: Partial<User> = {};
      if (typeof data.totalXp === "number") patch.totalXp = data.totalXp;
      if (typeof data.level === "number") patch.level = data.level;
      if (typeof data.title === "string") patch.title = data.title;
      if (typeof data.coins === "number") patch.coins = data.coins;
      if (typeof data.minutesStudied === "number") patch.minutesStudied = data.minutesStudied;
      if (typeof data.currentStreak === "number") patch.currentStreak = data.currentStreak;
      if (typeof data.longestStreak === "number") patch.longestStreak = data.longestStreak;
      if (typeof data.streakFreezes === "number") patch.streakFreezes = data.streakFreezes;
      if (Object.keys(patch).length > 0) {
        getState().updateUserStats(patch);
      }
    },
    onRevertDelta: (revertedBaseXp, revertedMinutes) => {
      const current = getState().user;
      if (!current) return;
      const hasDoubleXp = Boolean(
        current.isPremium ||
          (current.doubleXpUntil && new Date(current.doubleXpUntil).getTime() > Date.now())
      );
      const effectiveXp = revertedBaseXp * (hasDoubleXp ? 2 : 1);
      const nextXp = Math.max(0, (current.totalXp || 0) - effectiveXp);
      const nextProg = calculateLevelFromXp(nextXp);
      const nextMinutes = Math.max(0, (current.minutesStudied || 0) - revertedMinutes);
      getState().updateUserStats({
        totalXp: nextXp,
        level: nextProg.level,
        title: nextProg.title,
        minutesStudied: nextMinutes,
      });
    },
  });
}

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  hasCheckedSession: boolean;
  isCheckingSession: boolean;
  sessionError: string | null;
  awardXp: (amount: number, skill?: SkillType | string) => { levelUp: boolean };
  addPracticeTime: (minutes: number, skill?: SkillType | string) => void;
  awardCoins: (amount: number) => void;
  applyLocalReward: (delta: {
    xp?: number;
    coins?: number;
    minutes?: number;
    syncLocalStreak?: boolean;
  }) => { levelUp: boolean };
  updateProfile: (
    fullName: string,
    bio: string,
    avatarUrl?: string,
    avatarEmoji?: string,
    username?: string
  ) => Promise<{ success: boolean; error?: string }>;
  updateUserStats: (stats: Partial<User>) => void;
  setLocalUser: () => void;
  setUserPayload: (user: User) => void;
  checkSession: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  deleteAccount: (payload: {
    currentPassword?: string;
    confirmPhrase?: string;
    confirmPremiumLoss?: boolean;
  }) => Promise<{
    success: boolean;
    requiresPremiumConfirmation?: boolean;
    premiumTier?: string | null;
    premiumExpiresAt?: string | null;
    error?: string;
  }>;
  buyStreakFreeze: () => Promise<boolean>;
  buyDoubleXp: () => Promise<boolean>;
  syncStreak: (hasCompletedActivity: boolean) => void;
  activateSubscription: (planKey: "monthly" | "yearly" | "lifetime", data?: any) => Promise<boolean>;
  logout: () => void | Promise<void>;
}

export const DEFAULT_LEARNER_USER: User = {
  id: "local_user",
  email: "learner@xpenglish.com",
  username: "learner",
  fullName: "Học viên XP Voca",
  bio: "Học viên chăm chỉ tại XP Voca.",
  level: 1,
  title: "Tân Binh",
  totalXp: 150,
  currentStreak: 1,
  longestStreak: 1,
  streakFreezes: 0,
  coins: 100,
  minutesStudied: 15,
  wordsLearned: 10,
  wordsToReview: 0,
  avatarEmoji: "",
  avatar: "",
  imageUrl: "",
  avatarUrl: "",
  isPremium: false,
  premiumTier: undefined,
  premiumExpiresAt: null,
  premiumStartedAt: null,
};

let inFlightSessionPromise: Promise<void> | null = null;
let inFlightRefreshPromise: Promise<boolean> | null = null;

function addDedupedSessionToast(title: string, message: string): void {
  const store = useNotificationStore.getState();
  if (store.toasts.some((t) => t.title === title && t.message === message)) {
    return;
  }
  store.addToast({
    type: "warning",
    title,
    message,
    duration: 6000,
  });
}

function purgeClientUserSession(prevUserId: string | null | undefined): void {
  resetXpTelemetryQueue(prevUserId ?? undefined);
  resetVocabXpRewardGuards();
  clearUserRoadmapLocalStorage(prevUserId ?? undefined);
  useVocabularyStore.getState().resetForUser(null);
  useVocabularyCatalogStore.getState().invalidateCache("all");
  useVocabularyCatalogStore.getState().resetUserSessions();
  usePracticeCatalogStore.getState().resetForUser(null);
  useGameCatalogStore.getState().resetForUser(null);
  useStudyRoomStore.getState().resetForUser(null);
  useAnalyticsCatalogStore.getState().resetCatalog(null);
  useReadingCatalogStore.getState().invalidateCache("all");
  useReadingCatalogStore.getState().resetForUser(null);
  useAudioCatalogStore.getState().invalidateCache("all");
  useVideoCatalogStore.getState().invalidateCache("all");
  useLeaderboardCatalogStore.getState().invalidateCache("all");
  useLeaderboardCatalogStore.getState().resetSession();
  useProfileCatalogStore.getState().invalidateCache("session");
  useCommunityCatalogStore.getState().invalidateCache("all");
  useRoadmapCatalogStore.getState().invalidateCache("all");
  useListeningStore.getState().syncOwnerUser(null);
  void import("./studyPlanStore")
    .then((m) => m.useStudyPlanStore.getState().resetForUser(null))
    .catch(() => {});
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("xp_voca_listening_store");
    } catch {}
    if (prevUserId) {
      localStorage.removeItem(`xp_voca_user_${prevUserId}`);
      localStorage.removeItem(`xp_voca_avatar_${prevUserId}`);
      localStorage.removeItem(`xp_voca_subscription_${prevUserId}`);
      clearUserAnalyticsLocalStorage(prevUserId);
      clearUserGameRecordsLocalStorage(prevUserId);
      clearUserStudyRoomLocalStorage(prevUserId);
      localStorage.removeItem(`xp_reading_completed_passages_${prevUserId}`);
      localStorage.removeItem(`xp_voca_custom_notebook_${prevUserId}`);
      localStorage.removeItem(`xp_voca_learned_${prevUserId}`);
      localStorage.removeItem(`xp_voca_bookmarked_${prevUserId}`);
      localStorage.removeItem(`xp_bookmarked_words_${prevUserId}`);
      localStorage.removeItem(`xp_grammar_progress_${prevUserId}`);
      localStorage.removeItem(`xp_user_settings_${prevUserId}`);
      localStorage.removeItem(`xp_daily_challenges_${prevUserId}`);
      localStorage.removeItem(`xp_voca_study_plan_${prevUserId}`);
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && key.includes(prevUserId)) {
            localStorage.removeItem(key);
          }
        }
      } catch {}
      try {
        if (typeof window.sessionStorage !== "undefined") {
          for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const key = sessionStorage.key(i);
            if (key && key.includes(prevUserId)) {
              sessionStorage.removeItem(key);
            }
          }
        }
      } catch {}
    }
    void import("./aiChatbotStore").then((m) => m.useAiChatbotStore.getState().initPositionFromStorage()).catch(() => {});
    void import("./aiSessionStore").then((m) => m.useAiSessionStore.setState({ tutorSession: null, conversationSession: null })).catch(() => {});
    void import("./examCatalogStore")
      .then((m) => {
        const st = m.useExamCatalogStore.getState();
        st.invalidateCache("all");
        st.resetUserSession(null);
      })
      .catch(() => {});
    void import("./grammarCatalogStore")
      .then((m) => {
        const st = m.useGrammarCatalogStore.getState();
        st.invalidateCache("all");
        st.resetUserSession(null);
      })
      .catch(() => {});
    void import("./grammarProgressStore").then((m) => m.useGrammarProgressStore.getState().resetProgress()).catch(() => {});
    void import("./dailyChallengeStore").then((m) => m.useDailyChallengeStore.getState().initChallenges()).catch(() => {});
    clearUserMyVideoLocalStorage(prevUserId ?? undefined);
    useVideoStore.getState().invalidateCache("all");
    useVideoStore.getState().resetForUser(null);
  }
}

function isRealAuthenticatedId(userId: string | undefined | null): boolean {
  if (!userId) return false;
  return (
    userId !== "local_user" &&
    !userId.startsWith("local_user") &&
    !userId.startsWith("guest")
  );
}

export const useUserStore = create<UserState>((set, get) => {
  const preserveSessionOnTransientFailure = (context: "verify" | "refresh") => {
    const retryMessage =
      context === "refresh"
        ? "Lỗi máy chủ (503). Đang giữ phiên, vui lòng thử lại."
        : "Chưa xác minh được phiên (503). Đang giữ phiên, thử lại sau.";

    const currentUser = get().user;
    if (isRealAuthenticatedId(currentUser?.id)) {
      set({ isAuthenticated: true, hasCheckedSession: true, sessionError: retryMessage });
      addDedupedSessionToast("Tạm thời mất kết nối máy chủ", retryMessage);
      return;
    }

    if (typeof window !== "undefined") {
      const activeId = localStorage.getItem("xp_voca_active_userId");
      if (activeId && isRealAuthenticatedId(activeId)) {
        try {
          const cachedRaw = localStorage.getItem(`xp_voca_user_${activeId}`);
          if (cachedRaw) {
            const cachedUser = JSON.parse(cachedRaw) as User;
            if (cachedUser && isRealAuthenticatedId(cachedUser.id)) {
              set({
                user: cachedUser,
                isAuthenticated: true,
                hasCheckedSession: true,
                sessionError: retryMessage,
              });
              useVocabularyStore.getState().loadLearnedWords(activeId);
              addDedupedSessionToast("Tạm thời mất kết nối máy chủ", retryMessage);
              return;
            }
          }
        } catch {}
        set({ isAuthenticated: true, hasCheckedSession: true, sessionError: retryMessage });
        addDedupedSessionToast("Tạm thời mất kết nối máy chủ", retryMessage);
        return;
      }
    }

    if (context === "verify") {
      set({ sessionError: null });
      get().setLocalUser();
    }
  };

  const handleExpiredOrRevokedSession = (status: number) => {
    const storedActiveId =
      typeof window !== "undefined" ? localStorage.getItem("xp_voca_active_userId") : null;
    const prevRealUserId = isRealAuthenticatedId(get().user?.id)
      ? get().user!.id
      : isRealAuthenticatedId(storedActiveId)
        ? storedActiveId
        : null;
    const hadRealSession = Boolean(prevRealUserId);

    if (prevRealUserId) {
      purgeClientUserSession(prevRealUserId);
    }
    if (typeof window !== "undefined" && (isRealAuthenticatedId(storedActiveId) || status === 401)) {
      localStorage.setItem("xp_voca_active_userId", "local_user");
    }
    set({ sessionError: null });
    get().setLocalUser();

    if (status === 401 || hadRealSession) {
      addDedupedSessionToast(
        "Phiên đăng nhập đã hết hiệu lực",
        "Phiên đăng nhập cũ đã hết hiệu lực để nâng cấp bảo mật, vui lòng đăng nhập lại."
      );
    }
  };

  return {
  user: null,
  isAuthenticated: false,
  hasCheckedSession: false,
  isCheckingSession: false,
  sessionError: null,
  syncStreak: (hasCompletedActivity) => {
    const user = get().user;
    if (!user) return;

    const todayStr = getLocalDateString(new Date());
    const lastActiveKey = `xp_voca_last_active_${user.id}`;
    const lastActive = typeof window !== "undefined" ? localStorage.getItem(lastActiveKey) : null;

    if (hasCompletedActivity) {
      if (lastActive === todayStr) {
        return;
      }

      let newStreak = user.currentStreak || 0;
      let newLongest = user.longestStreak || 0;
      let newFreezes = user.streakFreezes || 0;

      if (!lastActive) {
        newStreak = 1;
      } else {
        const lastDate = new Date(lastActive + "T00:00:00.000+07:00");
        const todayDate = new Date(todayStr + "T00:00:00.000+07:00");
        const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          if (newFreezes > 0) {
            newFreezes -= 1;
            newStreak += 1;
          } else {
            newStreak = 1;
          }
        }
      }

      if (newStreak > newLongest) {
        newLongest = newStreak;
      }

      const updatedUser = {
        ...user,
        currentStreak: newStreak,
        longestStreak: newLongest,
        streakFreezes: newFreezes,
      };

      set({ user: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(lastActiveKey, todayStr);
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
      }

      if (user.id !== "local_user" && !user.id.startsWith("local_user") && typeof fetch === "function") {
        fetch("/api/user/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentStreak: newStreak,
            longestStreak: newLongest,
            streakFreezes: newFreezes,
          }),
        })?.catch((err) => console.error("Error syncing streak activity:", err));
      }

    } else {
      if (!lastActive) return;

      const lastDate = new Date(lastActive + "T00:00:00.000+07:00");
      const todayDate = new Date(todayStr + "T00:00:00.000+07:00");
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 1) return;

      const newStreak = user.currentStreak || 0;
      let newFreezes = user.streakFreezes || 0;

      if (newFreezes > 0 && newStreak > 0) {
        newFreezes -= 1;
        const yesterdayStr = getShiftedAppDateString(-1);

        const updatedUser = {
          ...user,
          streakFreezes: newFreezes,
        };

        set({ user: updatedUser });
        if (typeof window !== "undefined") {
          localStorage.setItem(lastActiveKey, yesterdayStr);
          localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
        }

        if (user.id !== "local_user" && !user.id.startsWith("local_user") && typeof fetch === "function") {
          fetch("/api/user/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              currentStreak: newStreak,
              streakFreezes: newFreezes,
            }),
          })?.catch((err) => console.error("Error syncing freeze consumption:", err));
        }

      } else if (newStreak > 0) {
        const updatedUser = {
          ...user,
          currentStreak: 0,
        };

        set({ user: updatedUser });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
        }

        if (user.id !== "local_user" && !user.id.startsWith("local_user")) {
          fetch("/api/user/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              currentStreak: 0,
            }),
          }).catch(err => console.error("Error syncing reset streak:", err));
        }
      }
    }
  },
  awardXp: (amount, skill) => {
    get().syncStreak(true);
    const user = get().user;
    if (!user) return { levelUp: false };

    const prevSnapshot = {
      totalXp: user.totalXp || 0,
      level: user.level || 1,
      title: user.title,
      coins: user.coins || 0,
    };

    // Apply 2X XP multiplier for VIP Premium members or active Double XP boost
    const hasDoubleXp = Boolean(
      user.isPremium ||
        (user.doubleXpUntil && new Date(user.doubleXpUntil).getTime() > Date.now())
    );
    const multiplier = hasDoubleXp ? 2 : 1;
    const finalAmount = amount * multiplier;
    const newXp = prevSnapshot.totalXp + finalAmount;

    // Level up check (multi-level jump support)
    const {
      level: newLevel,
      title: newTitle,
      leveledUp: levelUp,
      levelUpCoins,
    } = calculateLevelProgression(newXp, user.level || 1);
    const newCoins = (user.coins || 0) + levelUpCoins;
    const updatedUser = { ...user, totalXp: newXp, level: newLevel, title: newTitle, coins: newCoins };
    set({ user: updatedUser });
    if (typeof window !== "undefined") {
      localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));

      // Record daily active date locally
      const todayStr = getLocalDateString(new Date());
      const activeDatesKey = `xp_voca_active_dates_${user.id}`;
      
      try {
        const storedDates = localStorage.getItem(activeDatesKey);
        const activeDates = storedDates ? JSON.parse(storedDates) : [];
        if (!activeDates.includes(todayStr)) {
          activeDates.push(todayStr);
          localStorage.setItem(activeDatesKey, JSON.stringify(activeDates));
        }
      } catch (e) {
        console.error("Error saving active dates:", e);
      }

      // Record per-skill + general daily XP once in local cache (DB sync is handled by enqueueXpTelemetry below)
      addSkillPracticeSession(user.id, (skill || "vocab") as any, 0, finalAmount);
    }
    
    // Queue with batched client-side telemetry engine (5-10s debounce, 50 XP chunking, localStorage persistence)
    if (user.id !== "local_user" && !user.id.startsWith("local_user")) {
      registerUserTelemetryBridge(get);
      enqueueXpTelemetry(user.id, skill || "vocab", amount, 0);
    }
    useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
    useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
    useCommunityCatalogStore.getState().markFriendsStale(user.id);

    return { levelUp };
  },
  addPracticeTime: (minutes, skill) => {
    get().syncStreak(true);
    const user = get().user;
    if (!user || typeof minutes !== "number" || isNaN(minutes) || minutes <= 0) return;

    // Normalize skill key and legacy Vietnamese alias
    const rawSkill = (skill || "vocab").toString().toLowerCase();
    let englishKey: SkillType = "vocab";
    let vnSkillName: "Dictation" | "Shadowing" | "Nói" | "Từ vựng" | "Viết" = "Từ vựng";

    if (rawSkill.includes("dictation") || rawSkill.includes("nghe")) {
      englishKey = "dictation";
      vnSkillName = "Dictation";
    } else if (rawSkill.includes("shadowing") || rawSkill.includes("nhại")) {
      englishKey = "shadowing";
      vnSkillName = "Shadowing";
    } else if (rawSkill.includes("speaking") || rawSkill.includes("nói")) {
      englishKey = "speaking";
      vnSkillName = "Nói";
    } else if (rawSkill.includes("writing") || rawSkill.includes("viết")) {
      englishKey = "writing";
      vnSkillName = "Viết";
    } else {
      englishKey = "vocab";
      vnSkillName = "Từ vựng";
    }

    // 1. Sync per-skill & general daily chart minutes once in localStorage
    addSkillPracticeMinutes(user.id, englishKey, minutes);

    // Preserve distinct legacy Vietnamese keys ("Nói", "Viết") without doubling shared mode labels
    if (vnSkillName !== SKILL_CONFIGS[englishKey].label) {
      recordSkillPractice(user.id, vnSkillName, minutes, 0);
    }

    const prevMinutes = user.minutesStudied || 0;
    const newMinutes = prevMinutes + Math.round(minutes);
    const updatedUser = { ...user, minutesStudied: newMinutes };
    set({ user: updatedUser });

    if (typeof window !== "undefined") {
      localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
    }

    if (user.id !== "local_user" && !user.id.startsWith("local_user")) {
      registerUserTelemetryBridge(get);
      enqueueXpTelemetry(user.id, englishKey, 0, Math.round(minutes));
    }
    useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
    useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
  },
  awardCoins: (amount) => {
    const user = get().user;
    if (!user || typeof amount !== "number" || !Number.isFinite(amount)) return;
    const newCoins = Math.max(0, (user.coins || 0) + Math.round(amount));
    const updatedUser = { ...user, coins: newCoins };
    set({ user: updatedUser });
    if (typeof window !== "undefined") {
      localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
    }
  },
  applyLocalReward: ({ xp = 0, coins = 0, minutes = 0, syncLocalStreak = false }) => {
    if (syncLocalStreak) {
      get().syncStreak(true);
    }
    const user = get().user;
    if (!user) return { levelUp: false };

    const safeXp = Math.max(0, Math.round(xp));
    const safeCoins = Math.round(coins);
    const safeMinutes = Math.max(0, Math.round(minutes));

    const newXp = (user.totalXp || 0) + safeXp;
    const {
      level: newLevel,
      title: newTitle,
      leveledUp: levelUp,
      levelUpCoins,
    } = calculateLevelProgression(newXp, user.level || 1, user.title);

    const updatedUser: User = {
      ...user,
      totalXp: newXp,
      level: newLevel,
      title: newTitle,
      coins: Math.max(0, (user.coins || 0) + safeCoins + levelUpCoins),
      minutesStudied: (user.minutesStudied || 0) + safeMinutes,
    };
    set({ user: updatedUser });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
      } catch {}
    }
    useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
    useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
    useCommunityCatalogStore.getState().markFriendsStale(user.id);
    return { levelUp };
  },
  updateProfile: async (fullName, bio, avatarUrl, avatarEmoji, username) => {
    const user = get().user;
    const previousUser = user ? { ...user } : null;
    if (user) {
      const finalAvatar = avatarUrl !== undefined ? avatarUrl : (user.imageUrl || user.avatar || user.avatarUrl || "");
      const updatedUser: User = {
        ...user,
        fullName,
        bio,
        imageUrl: finalAvatar,
        avatar: finalAvatar,
        avatarUrl: finalAvatar,
        avatarEmoji: avatarEmoji !== undefined ? avatarEmoji : user.avatarEmoji,
      };
      set({ user: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
        if (finalAvatar) {
          localStorage.setItem(`xp_voca_avatar_${user.id}`, finalAvatar);
        } else if (avatarUrl === "") {
          localStorage.removeItem(`xp_voca_avatar_${user.id}`);
        }
      }
      
      // Sync with secure profile API endpoint
      const currentAfter = get().user;
      if (currentAfter && username !== undefined && username.trim()) {
        const cleanHandle = username.trim().toLowerCase().replace(/[^a-zA-Z0-9_]/g, "");
        const updatedWithHandle: User = { ...currentAfter, username: cleanHandle || currentAfter.username };
        set({ user: updatedWithHandle });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedWithHandle));
        }
      }
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`xp_voca_bio_${user.id}`, bio);
        } catch {}
      }

      if (get().isAuthenticated && isRealAuthenticatedId(user.id)) {
        try {
          const payloadBody: Record<string, unknown> = {
            fullName,
            bio,
            avatarUrl: avatarUrl !== undefined ? avatarUrl : user.avatarUrl,
            avatarEmoji: avatarEmoji !== undefined ? avatarEmoji : user.avatarEmoji,
          };
          if (username !== undefined) {
            payloadBody.username = username;
          }

          const res = await fetch("/api/user/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadBody),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json?.success) {
            if (previousUser) {
              set({ user: previousUser });
              if (typeof window !== "undefined") {
                localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(previousUser));
                localStorage.setItem(`xp_voca_bio_${user.id}`, previousUser.bio || "");
              }
            }
            return {
              success: false,
              error: (json && typeof json.error === "string" && json.error) || "Không thể cập nhật hồ sơ.",
            };
          }

          if (json.data) {
            const latest = get().user;
            if (latest) {
              const serverAvatar = json.data.avatarUrl === null ? "" : (json.data.avatarUrl ?? latest.avatarUrl ?? "");
              const synced: User = {
                ...latest,
                fullName: json.data.fullName ?? latest.fullName,
                username: json.data.username ?? latest.username,
                bio: json.data.bio ?? latest.bio,
                preferences: json.data.preferences ?? latest.preferences,
                avatarEmoji: json.data.avatarEmoji ?? latest.avatarEmoji,
                avatarUrl: serverAvatar,
                imageUrl: serverAvatar,
                avatar: serverAvatar,
              };
              set({ user: synced });
              if (typeof window !== "undefined") {
                localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(synced));
                if (typeof synced.bio === "string") {
                  localStorage.setItem(`xp_voca_bio_${user.id}`, synced.bio);
                }
              }
            }
          }
          useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
          useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
          useCommunityCatalogStore.getState().markFeedStale(user.id);
          useCommunityCatalogStore.getState().markFriendsStale(user.id);
          return { success: true };
        } catch (err) {
          console.error("Error updating profile in DB:", err);
          if (previousUser) {
            set({ user: previousUser });
          }
          return { success: false, error: "Lỗi kết nối máy chủ khi lưu hồ sơ." };
        }
      }
      return { success: true };
    }
    return { success: false, error: "Không tìm thấy phiên đăng nhập." };
  },
  updateUserStats: (stats) => {
    const user = get().user;
    if (user) {
      const updatedUser: User = { ...user, ...stats };
      set({ user: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
      }
    }
  },
  setUserPayload: (userPayload: User) => {
    const existingUser = get().user;
    const prevStoredActiveId =
      typeof window !== "undefined" ? localStorage.getItem("xp_voca_active_userId") : null;
    let cachedImageUrl = "";
    let cachedBio = "";
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`xp_voca_user_${userPayload.id}`);
        const avatarCached = localStorage.getItem(`xp_voca_avatar_${userPayload.id}`);
        const bioCached = localStorage.getItem(`xp_voca_bio_${userPayload.id}`);
        if (bioCached !== null) {
          cachedBio = bioCached;
        }
        if (cached) {
          const parsed = JSON.parse(cached);
          cachedImageUrl = parsed.imageUrl || parsed.avatar || parsed.avatarUrl || "";
          if (!cachedBio && parsed.bio && parsed.bio !== "Học viên xuất sắc của XP English | XP Voca! 🚀") {
            cachedBio = parsed.bio;
          }
        }
        if (!cachedImageUrl && avatarCached) {
          cachedImageUrl = avatarCached;
        }
      } catch {}
    }

    // Validate avatar URL: only accept real http(s)/data:image/absolute paths (ignoring legacy character assets)
    const isValidAvatarUrl = (url: unknown): url is string => {
      if (typeof url !== "string" || !url.trim()) return false;
      const trimmed = url.trim();
      if (
        trimmed === "null" ||
        trimmed === "undefined" ||
        trimmed.toLowerCase().startsWith("/images/characters/")
      ) {
        return false;
      }
      return (
        trimmed.startsWith("https://") ||
        trimmed.startsWith("http://") ||
        trimmed.startsWith("/") ||
        trimmed.startsWith("data:image/")
      );
    };

    const isSameAccount = existingUser?.id === userPayload.id;
    const candidates = isSameAccount
      ? [
          userPayload.imageUrl,
          (userPayload as any).avatar,
          (userPayload as any).avatarUrl,
          existingUser?.imageUrl,
          existingUser?.avatar,
          existingUser?.avatarUrl,
          cachedImageUrl,
        ]
      : [
          userPayload.imageUrl,
          (userPayload as any).avatar,
          (userPayload as any).avatarUrl,
          cachedImageUrl,
        ];
    const finalAvatar = candidates.find(isValidAvatarUrl) || "";
    const serverBio =
      typeof userPayload.bio === "string" &&
      userPayload.bio !== "Học viên xuất sắc của XP English | XP Voca! 🚀"
        ? userPayload.bio
        : "";
    const resolvedBio =
      (isRealAuthenticatedId(userPayload.id) && serverBio) ||
      cachedBio ||
      (isSameAccount &&
      existingUser?.bio &&
      existingUser.bio !== "Học viên xuất sắc của XP English | XP Voca! 🚀"
        ? existingUser.bio
        : userPayload.bio);

    const rawEmoji = typeof userPayload.avatarEmoji === "string" ? userPayload.avatarEmoji.trim() : "";
    const sanitizedPayloadEmoji =
      rawEmoji === "🔥" || rawEmoji === "👤" ? "" : userPayload.avatarEmoji;

    const mergedUser: User = {
      ...userPayload,
      avatarEmoji: sanitizedPayloadEmoji,
      bio: resolvedBio,
      preferences: userPayload.preferences ?? (isSameAccount ? existingUser?.preferences ?? null : null),
      imageUrl: finalAvatar,
      avatar: finalAvatar,
      avatarUrl: finalAvatar,
    };

    const isSameRealAccountF5 =
      !existingUser &&
      isRealAuthenticatedId(prevStoredActiveId) &&
      prevStoredActiveId === mergedUser.id;

    set({
      user: mergedUser,
      isAuthenticated: isRealAuthenticatedId(mergedUser.id),
      hasCheckedSession: true,
      isCheckingSession: false,
      sessionError: null,
    });
    if (typeof window !== "undefined") {
      localStorage.setItem("xp_voca_active_userId", mergedUser.id);
      localStorage.setItem(`xp_voca_user_${mergedUser.id}`, JSON.stringify(mergedUser));
      if (finalAvatar) {
        localStorage.setItem(`xp_voca_avatar_${mergedUser.id}`, finalAvatar);
      }
      if (mergedUser.preferences && typeof mergedUser.preferences === "object") {
        try {
          const existingLocalRaw = localStorage.getItem(`xp_user_settings_${mergedUser.id}`);
          const existingLocal = existingLocalRaw ? JSON.parse(existingLocalRaw) : {};
          localStorage.setItem(
            `xp_user_settings_${mergedUser.id}`,
            JSON.stringify({ ...existingLocal, ...mergedUser.preferences })
          );
        } catch {}
      }
    }
    if (!isSameAccount && !isSameRealAccountF5) {
      useVocabularyCatalogStore.getState().invalidateCache("all");
      useAudioCatalogStore.getState().invalidateCache("all");
      useVideoCatalogStore.getState().invalidateCache("all");
      useReadingCatalogStore.getState().invalidateCache("all");
      useLeaderboardCatalogStore.getState().invalidateCache("all");
      useLeaderboardCatalogStore.getState().resetSession();
      useProfileCatalogStore.getState().invalidateCache("session");
      useCommunityCatalogStore.getState().invalidateCache("session");
      useRoadmapCatalogStore.getState().invalidateCache("all");
      void import("./examCatalogStore")
        .then((m) => m.useExamCatalogStore.getState().invalidateCache("all"))
        .catch(() => {});
      void import("./grammarCatalogStore")
        .then((m) => m.useGrammarCatalogStore.getState().invalidateCache("all"))
        .catch(() => {});
      useListeningStore.getState().syncOwnerUser(mergedUser.id);
      try {
        if (typeof window !== "undefined") {
          localStorage.removeItem("xp_voca_listening_store");
        }
      } catch {}
    } else {
      useListeningStore.getState().syncOwnerUser(mergedUser.id);
    }
    if (!isSameAccount) {
      resetVocabXpRewardGuards();
      clearUserRoadmapLocalStorage(existingUser?.id);
      useVocabularyStore.getState().resetForUser(mergedUser.id);
      useVocabularyCatalogStore.getState().resetUserSessions();
      usePracticeCatalogStore.getState().resetForUser(mergedUser.id);
      useGameCatalogStore.getState().resetForUser(mergedUser.id);
      useStudyRoomStore.getState().resetForUser(mergedUser.id);
      useAnalyticsCatalogStore.getState().resetCatalog(mergedUser.id);
      useReadingCatalogStore.getState().resetForUser(mergedUser.id);
      void import("./examCatalogStore")
        .then((m) => m.useExamCatalogStore.getState().resetUserSession(mergedUser.id))
        .catch(() => {});
      void import("./grammarCatalogStore")
        .then((m) => m.useGrammarCatalogStore.getState().resetUserSession(mergedUser.id))
        .catch(() => {});
      void import("./studyPlanStore")
        .then((m) => m.useStudyPlanStore.getState().resetForUser(mergedUser.id))
        .catch(() => {});
    }
    useVocabularyStore.getState().loadLearnedWords(mergedUser.id);
    if (isRealAuthenticatedId(mergedUser.id)) {
      registerUserTelemetryBridge(get);
      hydrateAndFlushXpQueue(mergedUser.id);
    }
    if (!isSameAccount && typeof window !== "undefined") {
      void import("./aiChatbotStore").then((m) => m.useAiChatbotStore.getState().initPositionFromStorage()).catch(() => {});
      void import("./aiSessionStore").then((m) => m.useAiSessionStore.setState({ tutorSession: null, conversationSession: null })).catch(() => {});
      void import("./grammarProgressStore").then((m) => {
        const g = m.useGrammarProgressStore as any;
        g.getState().resetProgress();
        if (typeof g.persist?.rehydrate === "function") {
          void Promise.resolve(g.persist.rehydrate()).then(() => g.getState().fetchServerProgress(mergedUser.id));
        } else {
          void g.getState().fetchServerProgress(mergedUser.id);
        }
      }).catch(() => {});
      void import("./dailyChallengeStore").then((m) => m.useDailyChallengeStore.getState().initChallenges()).catch(() => {});
      void import("./readingCatalogStore").then((m) => m.useReadingCatalogStore.getState().fetchReadingProgress({ forceRefresh: true })).catch(() => {});
      if (!isSameRealAccountF5) {
        clearUserMyVideoLocalStorage(existingUser?.id);
        useVideoStore.getState().invalidateCache("all");
        useVideoStore.getState().resetForUser(mergedUser.id);
      }
      useVideoStore.getState().loadSavedVideos(mergedUser.id);
    }
    get().syncStreak(false);
  },
  checkSession: async () => {
    if (inFlightSessionPromise) {
      return inFlightSessionPromise;
    }

    set({ isCheckingSession: true });
    inFlightSessionPromise = (async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.status >= 500 || res.status === 429) {
          // Transient backend / DB outage (e.g. 503) or rate-limit: preserve authenticated session & notify user to retry
          preserveSessionOnTransientFailure("verify");
          return;
        }
        if (res.status === 401) {
          handleExpiredOrRevokedSession(401);
          return;
        }
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success && json?.data) {
          get().setUserPayload(json.data);
        } else {
          handleExpiredOrRevokedSession(res.status);
        }
      } catch {
        // Network error / abort: preserve active authenticated session & show retry notice
        preserveSessionOnTransientFailure("verify");
      } finally {
        set({ isCheckingSession: false });
        inFlightSessionPromise = null;
      }
    })();
    return inFlightSessionPromise;
  },
  refreshSession: async () => {
    if (inFlightRefreshPromise) {
      return inFlightRefreshPromise;
    }

    inFlightRefreshPromise = (async () => {
      try {
        const res = await fetch("/api/auth/refresh", { method: "POST" });
        if (res.status >= 500 || res.status === 429) {
          preserveSessionOnTransientFailure("refresh");
          return false;
        }
        if (res.status === 401) {
          handleExpiredOrRevokedSession(401);
          return false;
        }
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success) {
          set({ sessionError: null });
          return true;
        }
        preserveSessionOnTransientFailure("refresh");
        return false;
      } catch {
        preserveSessionOnTransientFailure("refresh");
        return false;
      } finally {
        inFlightRefreshPromise = null;
      }
    })();

    return inFlightRefreshPromise;
  },
  setLocalUser: () => {
    if (typeof window !== "undefined") {
      const activeUserId = localStorage.getItem("xp_voca_active_userId") || "local_user";
      const localData = localStorage.getItem(`xp_voca_user_${activeUserId}`);
      const cachedAvatar = localStorage.getItem(`xp_voca_avatar_${activeUserId}`);
      // Restore subscription state if active
      const localSubStr = localStorage.getItem(`xp_voca_subscription_${activeUserId}`);
      let isPremium = false;
      let premiumTier: "monthly" | "yearly" | "lifetime" | undefined = undefined;
      let premiumExpiresAt: string | null = null;
      let premiumStartedAt: string | null = null;
      if (localSubStr) {
        try {
          const sub = JSON.parse(localSubStr);
          if (sub.expiresAt && new Date(sub.expiresAt) > new Date()) {
            isPremium = true;
            premiumTier = sub.premiumTier;
            premiumExpiresAt = sub.expiresAt;
            premiumStartedAt = sub.startedAt || null;
          }
        } catch {}
      }

      if (localData) {
        try {
          const localUser = JSON.parse(localData);
          const candidateAvatar = localUser.imageUrl || localUser.avatar || localUser.avatarUrl || cachedAvatar || "";
          const finalAvatar =
            typeof candidateAvatar === "string" &&
            candidateAvatar.trim().toLowerCase().startsWith("/images/characters/")
              ? ""
              : candidateAvatar;
          const isGuestProfile = !isRealAuthenticatedId(activeUserId);
          const isRejectedEmoji =
            localUser.avatarEmoji === "🔥" ||
            localUser.avatarEmoji === "👤" ||
            localUser.avatarEmoji === "🦉" ||
            localUser.avatarEmoji === "🎓";
          const isLegacyMascotEmoji =
            localUser.avatarEmoji === "🦉" || localUser.avatarEmoji === "🎓";
          const sanitizedEmoji =
            localUser.avatarEmoji === "🔥" ||
            localUser.avatarEmoji === "👤" ||
            isGuestProfile ||
            (isLegacyMascotEmoji && !finalAvatar) ||
            (isRejectedEmoji && isGuestProfile)
              ? ""
              : localUser.avatarEmoji;
          const fullUser: User = {
            ...DEFAULT_LEARNER_USER,
            ...localUser,
            avatarEmoji: sanitizedEmoji !== undefined ? sanitizedEmoji : DEFAULT_LEARNER_USER.avatarEmoji,
            isPremium: localUser.isPremium !== undefined ? localUser.isPremium : isPremium,
            premiumTier: localUser.premiumTier || premiumTier,
            premiumExpiresAt: localUser.premiumExpiresAt || premiumExpiresAt,
            premiumStartedAt: localUser.premiumStartedAt || premiumStartedAt,
            imageUrl: finalAvatar,
            avatar: finalAvatar,
            avatarUrl: finalAvatar,
          };
          if (fullUser.avatarEmoji !== localUser.avatarEmoji || finalAvatar !== candidateAvatar) {
            try {
              localStorage.setItem(`xp_voca_user_${activeUserId}`, JSON.stringify(fullUser));
            } catch {}
          }
          set({ user: fullUser, isAuthenticated: false, hasCheckedSession: true, isCheckingSession: false });
          useVocabularyStore.getState().loadLearnedWords(activeUserId);
          
          // Validate streak status on local load
          get().syncStreak(false);
          return;
        } catch (e) {
          console.error("Error parsing local user:", e);
        }
      }

      // Default fallback if no local storage data exists yet
      const fallbackUser: User = {
        ...DEFAULT_LEARNER_USER,
        id: activeUserId,
        isPremium,
        premiumTier,
        premiumExpiresAt,
        premiumStartedAt,
      };
      set({ user: fallbackUser, isAuthenticated: false, hasCheckedSession: true, isCheckingSession: false });
      try {
        localStorage.setItem(`xp_voca_user_${activeUserId}`, JSON.stringify(fallbackUser));
        localStorage.setItem("xp_voca_active_userId", activeUserId);
      } catch {}
      useVocabularyStore.getState().loadLearnedWords(activeUserId);
      get().syncStreak(false);
    }
  },
  buyStreakFreeze: async () => {
    const user = get().user;
    if (!user || (user.coins || 0) < 50) return false;

    if (user.id === "local_user" || user.id.startsWith("local_user")) {
      const updatedUser: User = {
        ...user,
        coins: (user.coins || 0) - 50,
        streakFreezes: (user.streakFreezes || 0) + 1,
      };
      set({ user: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
      }
      return true;
    }

    try {
      const res = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: "streak_freeze" }),
      });
      const data = await res.json();
      if (data.success) {
        const updatedUser: User = {
          ...user,
          coins: data.coins,
          streakFreezes: data.streakFreezes,
        };
        set({ user: updatedUser });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
        }
        useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  },
  buyDoubleXp: async () => {
    const user = get().user;
    if (!user || (user.coins || 0) < 100) return false;

    if (user.id === "local_user" || user.id.startsWith("local_user")) {
      const updatedUser: User = {
        ...user,
        coins: (user.coins || 0) - 100,
      };
      set({ user: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
      }
      return true;
    }

    try {
      const res = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: "double_xp" }),
      });
      const data = await res.json();
      if (data.success) {
        const updatedUser: User = {
          ...user,
          coins: data.coins,
        };
        set({ user: updatedUser });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
        }
        useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  },
  activateSubscription: async (planKey, confirmData) => {
    const user = get().user;
    if (!user) return false;

    const now = new Date();
    let newExpiresAt: Date;
    if (planKey === "lifetime") {
      newExpiresAt = new Date("2099-12-31T23:59:59.999Z");
    } else if (planKey === "yearly") {
      newExpiresAt = new Date(now.getTime() + 456 * 24 * 60 * 60 * 1000);
    } else {
      newExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }

    const freezesToAdd = planKey === "yearly" ? 3 : planKey === "lifetime" ? 99 : 1;
    const finalFreezes = confirmData?.streakFreezes !== undefined 
      ? confirmData.streakFreezes 
      : (user.streakFreezes || 0) + freezesToAdd;

    const updatedUser: User = {
      ...user,
      isPremium: true,
      premiumTier: planKey,
      premiumStartedAt: user.premiumStartedAt || now.toISOString(),
      premiumExpiresAt: confirmData?.premiumExpiresAt || newExpiresAt.toISOString(),
      streakFreezes: finalFreezes,
    };

    set({ user: updatedUser });
    if (
      typeof window !== "undefined" &&
      typeof window.localStorage?.setItem === "function"
    ) {
      try {
        window.localStorage.setItem(
          `xp_voca_user_${user.id}`,
          JSON.stringify(updatedUser)
        );
        window.localStorage.setItem(
          `xp_voca_subscription_${user.id}`,
          JSON.stringify({
            isPremium: true,
            premiumTier: planKey,
            expiresAt: updatedUser.premiumExpiresAt,
            startedAt: updatedUser.premiumStartedAt,
          })
        );
      } catch {
        // Ignore storage quota or restricted storage errors cleanly
      }
    }
    useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
    return true;
  },
  deleteAccount: async (payload) => {
    const current = get().user;
    if (!current || !get().isAuthenticated) {
      return { success: false, error: "Bạn cần đăng nhập để thực hiện thao tác này." };
    }
    try {
      const res = await fetch("/api/user/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 409 && json?.code === "PREMIUM_ACTIVE_CONFIRMATION_REQUIRED") {
        return {
          success: false,
          requiresPremiumConfirmation: true,
          premiumTier: json.premiumTier ?? null,
          premiumExpiresAt: json.premiumExpiresAt ?? null,
          error: json.error,
        };
      }
      if (res.status === 401 && json?.code !== "INVALID_PASSWORD") {
        handleExpiredOrRevokedSession(401);
        return { success: false, error: json?.error || "Phiên đăng nhập đã hết hạn." };
      }
      if (!res.ok || !json?.success) {
        return {
          success: false,
          error: json?.error || "Không thể xóa tài khoản lúc này. Vui lòng thử lại sau.",
        };
      }

      const deletedUserId = current.id;
      set({ user: null, isAuthenticated: false, hasCheckedSession: true, sessionError: null });
      purgeClientUserSession(deletedUserId);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("xp_voca_active_userId");
        } catch {}
      }
      return { success: true };
    } catch {
      return {
        success: false,
        error: "Không thể kết nối máy chủ. Vui lòng thử lại sau.",
      };
    }
  },
  logout: async () => {
    const prevUserId = get().user?.id;
    set({ user: null, isAuthenticated: false, hasCheckedSession: true, sessionError: null });
    purgeClientUserSession(prevUserId);
    if (typeof window !== "undefined") {
      localStorage.removeItem("xp_voca_active_userId");
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch (err) {
        console.warn("Logout request failed:", err);
      } finally {
        window.location.href = "/login";
      }
    }
  },
  };
});

export function recordSkillPractice(
  userId: string | undefined,
  skill: "Dictation" | "Shadowing" | "Nói" | "Từ vựng" | "Viết",
  mins: number,
  xp: number
) {
  if (typeof window === "undefined" || !userId) return;
  const todayStr = getLocalDateString(new Date());
  const dailyXpKey = `xp_voca_daily_xp_${userId}_${skill}`;
  const dailyMinKey = `xp_voca_daily_minutes_${userId}_${skill}`;

  try {
    const storedXp = localStorage.getItem(dailyXpKey);
    const storedMin = localStorage.getItem(dailyMinKey);
    const xpMap = storedXp ? JSON.parse(storedXp) : {};
    const minMap = storedMin ? JSON.parse(storedMin) : {};

    xpMap[todayStr] = (xpMap[todayStr] || 0) + xp;
    minMap[todayStr] = (minMap[todayStr] || 0) + mins;

    localStorage.setItem(dailyXpKey, JSON.stringify(xpMap));
    localStorage.setItem(dailyMinKey, JSON.stringify(minMap));
  } catch (e) {
    console.error("Error recording skill practice:", e);
  }
}
