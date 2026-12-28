"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useUserStore } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useNotificationStore } from "@/stores/notificationStore";
import {
  isAuthenticatedProfileUser,
  useProfileCatalogStore,
} from "@/stores/profileCatalogStore";
import { LEVEL_TITLES } from "@/shared/constants";
import { getXpProgress } from "@/shared/utils/calculateXP";
import {
  buildShopInventory,
  buildTitleProgression,
  EMPTY_SKILL_MINUTES,
  EQUIPPED_COSMETIC_EMOJI,
  evaluateAchievements,
} from "../services/achievementCatalog";
import type {
  ProfileOverviewResponse,
  ProfileStatsSnapshot,
  ProfileStudyGoalSummary,
  ShopCosmeticItem,
  SkillMinutes,
} from "../types";

const EMPTY_SUBSCRIBE = () => () => {};

function readLocalSkillMinutes(userId?: string): SkillMinutes {
  if (typeof window === "undefined") return { ...EMPTY_SKILL_MINUTES };
  const activeId = userId || "local_user";
  const result: SkillMinutes = { ...EMPTY_SKILL_MINUTES };
  const skills: Array<keyof SkillMinutes> = [
    "dictation",
    "shadowing",
    "speaking",
    "vocab",
    "writing",
  ];

  for (const skill of skills) {
    try {
      const raw = localStorage.getItem(`xp_voca_skill_${skill}_${activeId}`);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        result[skill] = Object.values(parsed as Record<string, number>).reduce(
          (sum, val) => sum + (Number(val) || 0),
          0
        );
      }
    } catch {
      // Ignore malformed local chart storage
    }
  }
  return result;
}

function syncUserStoreFromOverviewPayload(
  overviewData: ProfileOverviewResponse,
  setBio?: (bio: string) => void
): void {
  const p = overviewData.profile;
  if (!p) return;
  const currentStoreUser = useUserStore.getState().user;
  if (!currentStoreUser || currentStoreUser.id !== p.id) return;

  const rawServerAvatar = typeof p.avatarUrl === "string" ? p.avatarUrl.trim() : "";
  const validServerAvatar =
    rawServerAvatar && !rawServerAvatar.toLowerCase().startsWith("/images/characters/")
      ? rawServerAvatar
      : "";
  const resolvedAvatar =
    validServerAvatar ||
    currentStoreUser.avatarUrl ||
    currentStoreUser.imageUrl ||
    currentStoreUser.avatar ||
    "";
  const cleanServerEmoji =
    p.avatarEmoji === "🔥" || p.avatarEmoji === "👤" ? "" : p.avatarEmoji;

  useUserStore.setState({
    user: {
      ...currentStoreUser,
      level: p.level,
      totalXp: p.totalXp,
      currentStreak: p.currentStreak,
      longestStreak: p.longestStreak,
      minutesStudied: p.minutesStudied,
      coins: p.coins,
      streakFreezes: p.streakFreezes,
      wordsLearned: p.wordsLearned,
      avatarEmoji: cleanServerEmoji,
      avatarUrl: resolvedAvatar,
      imageUrl: resolvedAvatar,
      avatar: resolvedAvatar,
      bio: p.bio ?? currentStoreUser.bio,
      preferences: p.preferences ?? currentStoreUser.preferences,
      activeAvatarFrame: p.activeAvatarFrame,
      activeChatBubble: p.activeChatBubble,
      title: p.title,
    },
  });

  if (setBio && typeof p.bio === "string" && p.bio) {
    setBio(p.bio);
  }
}

export function useProfileManager() {
  const user = useUserStore((state) => state.user);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const hasCheckedSession = useUserStore((state) => state.hasCheckedSession);
  const isCheckingSession = useUserStore((state) => state.isCheckingSession);
  const checkSession = useUserStore((state) => state.checkSession);
  const updateProfile = useUserStore((state) => state.updateProfile);

  const hasClientHydrated = useProfileCatalogStore((state) => state.hasClientHydrated);
  const overviewByUser = useProfileCatalogStore((state) => state.overviewByUser);
  const getCachedProfileSnapshot = useProfileCatalogStore(
    (state) => state.getCachedProfileSnapshot
  );

  const learned = useVocabularyStore((state) => state.learned);
  const { addToast } = useNotificationStore();

  const isMounted = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const userId = user?.id;
  const isAuthenticatedUser = isAuthenticated && isAuthenticatedProfileUser(userId);
  const isAuthPending =
    (Boolean(isCheckingSession) || !Boolean(hasCheckedSession)) && !isAuthenticatedUser;

  const activeCacheSnapshot = useMemo(() => {
    if (!hasClientHydrated || isAuthPending || !isAuthenticatedUser || !userId) {
      return null;
    }
    return getCachedProfileSnapshot(userId);
  }, [
    hasClientHydrated,
    isAuthPending,
    isAuthenticatedUser,
    userId,
    overviewByUser,
    getCachedProfileSnapshot,
  ]);

  const overview: ProfileOverviewResponse | null = activeCacheSnapshot?.data ?? null;

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState<boolean>(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [isStaleFallback, setIsStaleFallback] = useState(false);
  const [equippingItemId, setEquippingItemId] = useState<string | null>(null);

  const [syncedFormUserId, setSyncedFormUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("");
  const [useEmojiAvatar, setUseEmojiAvatar] = useState(false);
  const [achievementFilter, setAchievementFilter] = useState<
    "all" | "unlocked" | "locked"
  >("all");

  if (isMounted && user && user.id !== syncedFormUserId) {
    setSyncedFormUserId(user.id);
    setFullName(user.fullName || "");
    setUsername(user.username || "");
    setBio(user.bio || "");
    setSelectedEmoji(
      user.avatarEmoji === "🔥" || user.avatarEmoji === "👤" ? "" : user.avatarEmoji || ""
    );
    setOverviewError(null);
    setIsStaleFallback(false);
  }

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    useProfileCatalogStore.getState().hydrateProfileSessionCache();
    useProfileCatalogStore.getState().markClientHydrated();
    void checkSession();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [checkSession]);

  const refreshOverview = useCallback(async (options?: { forceRefresh?: boolean }) => {
    const authState = useUserStore.getState();
    const activeUser = authState.user;
    const activeId = activeUser?.id;
    const activeAuthed = authState.isAuthenticated && isAuthenticatedProfileUser(activeId);

    if (!activeAuthed || !activeId) {
      setIsLoadingOverview(false);
      setOverviewError(null);
      setIsStaleFallback(false);
      return;
    }

    const store = useProfileCatalogStore.getState();
    const snap = store.getCachedProfileSnapshot(activeId);
    const shouldForce = Boolean(options?.forceRefresh || (snap && snap.isStale));

    if (!shouldForce && snap?.isFresh) {
      setIsLoadingOverview(false);
      setOverviewError(null);
      setIsStaleFallback(false);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (!snap) {
      setIsLoadingOverview(true);
    }
    setOverviewError(null);

    try {
      const result = await store.fetchProfileOverview({
        userId: activeId,
        forceRefresh: shouldForce,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (result.data && !result.fromCache) {
        syncUserStoreFromOverviewPayload(result.data, setBio);
        setIsStaleFallback(false);
        setOverviewError(null);
      } else if (result.staleFallback) {
        setIsStaleFallback(true);
        setOverviewError(result.errorMessage ?? null);
      } else {
        setIsStaleFallback(false);
        setOverviewError(null);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        return;
      }
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Không thể tải dữ liệu hồ sơ từ máy chủ.";
      setOverviewError(message);
      setIsStaleFallback(Boolean(useProfileCatalogStore.getState().getCachedProfileSnapshot(activeId)));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingOverview(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!hasClientHydrated || isAuthPending) return;
    if (!isAuthenticatedUser || !userId) return;

    const snap = useProfileCatalogStore.getState().getCachedProfileSnapshot(userId);
    if (snap?.isFresh) return;

    void refreshOverview({ forceRefresh: Boolean(snap?.isStale) });
  }, [hasClientHydrated, isAuthPending, isAuthenticatedUser, userId, refreshOverview]);

  const retryOverview = useCallback(async () => {
    setOverviewError(null);
    await refreshOverview({ forceRefresh: true });
  }, [refreshOverview]);

  const localSkillMinutes: SkillMinutes = useMemo(() => {
    if (!hasClientHydrated || isAuthenticatedUser) {
      return EMPTY_SKILL_MINUTES;
    }
    return readLocalSkillMinutes(userId);
  }, [hasClientHydrated, isAuthenticatedUser, userId]);

  const effectiveProfile = overview?.profile ?? null;
  const level = effectiveProfile?.level ?? user?.level ?? 1;
  const totalXp = effectiveProfile?.totalXp ?? user?.totalXp ?? 0;
  const xpProgress = useMemo(() => getXpProgress(level, totalXp), [level, totalXp]);

  const userTitle =
    LEVEL_TITLES[level] ||
    effectiveProfile?.title ||
    user?.title ||
    "Tân Binh";

  const localWordsCount = useMemo(
    () => learned.filter((item) => (item.proficiency ?? 0) > 0 || item.isLearned).length,
    [learned]
  );

  const wordsLearned =
    isAuthenticated && isAuthenticatedProfileUser(user?.id)
      ? effectiveProfile?.wordsLearned ?? user?.wordsLearned ?? 0
      : Math.max(user?.wordsLearned ?? 0, localWordsCount);

  const skillMinutes: SkillMinutes = useMemo(() => {
    if (overview?.skillMinutes) {
      return overview.skillMinutes;
    }
    return localSkillMinutes;
  }, [overview, localSkillMinutes]);

  const totalFromSkills =
    skillMinutes.dictation +
    skillMinutes.shadowing +
    skillMinutes.speaking +
    skillMinutes.vocab +
    skillMinutes.writing;

  const totalMinutesStudied =
    effectiveProfile?.minutesStudied ??
    Math.max(user?.minutesStudied ?? 0, totalFromSkills);

  const stats: ProfileStatsSnapshot = useMemo(
    () =>
      overview?.stats ?? {
        wordsLearned,
        examsCompleted: 0,
        pvpMatches: 0,
        pvpWins: 0,
        listeningCompleted: 0,
        friendsCount: 0,
        shopPurchasesCount: 0,
      },
    [overview, wordsLearned]
  );

  const achievements = useMemo(() => {
    if (overview?.achievements) {
      return overview.achievements;
    }
    return evaluateAchievements({
      totalXp,
      level,
      currentStreak: user?.currentStreak ?? 0,
      longestStreak: user?.longestStreak ?? 0,
      wordsLearned,
      minutesStudied: totalMinutesStudied,
      streakFreezes: user?.streakFreezes ?? 0,
      examsCompleted: stats.examsCompleted,
      pvpMatches: stats.pvpMatches,
      pvpWins: stats.pvpWins,
      listeningCompleted: stats.listeningCompleted,
      friendsCount: stats.friendsCount,
      shopPurchasesCount: stats.shopPurchasesCount,
      coins: user?.coins ?? 0,
    });
  }, [
    overview,
    totalXp,
    level,
    user?.currentStreak,
    user?.longestStreak,
    user?.streakFreezes,
    user?.coins,
    wordsLearned,
    totalMinutesStudied,
    stats,
  ]);

  const unlockedCount = useMemo(
    () => achievements.filter((item) => item.unlocked).length,
    [achievements]
  );

  const filteredAchievements = useMemo(
    () =>
      achievements.filter((ach) => {
        if (achievementFilter === "unlocked") return ach.unlocked;
        if (achievementFilter === "locked") return !ach.unlocked;
        return true;
      }),
    [achievements, achievementFilter]
  );

  const titleProgression = useMemo(() => {
    if (overview?.titleProgression) {
      return overview.titleProgression;
    }
    return buildTitleProgression(level);
  }, [overview, level]);

  const inventory: ShopCosmeticItem[] = useMemo(() => {
    if (overview?.inventory) {
      return overview.inventory;
    }
    return buildShopInventory([], user?.activeAvatarFrame, user?.activeChatBubble, user?.avatarEmoji);
  }, [overview, user?.activeAvatarFrame, user?.activeChatBubble, user?.avatarEmoji]);

  const studyGoal: ProfileStudyGoalSummary | null = overview?.studyGoal ?? null;

  const equippedHat = useMemo(
    () =>
      Boolean(
        inventory.find((item) => item.id === "premium_owl")?.equipped ||
          user?.avatarEmoji === "🎓"
      ),
    [inventory, user?.avatarEmoji]
  );

  const equipCosmetic = useCallback(
    async (itemId: string, equip: boolean) => {
      if (!isAuthenticatedProfileUser(user?.id)) {
        addToast({
          type: "info",
          title: "Cần đăng nhập",
          message: "Đăng nhập để trang bị và đồng bộ vật phẩm từ XP Shop.",
        });
        return;
      }

      setEquippingItemId(itemId);
      try {
        const res = await fetch("/api/shop/equip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, equip }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.success) {
          addToast({
            type: "error",
            title: "Không thể trang bị",
            message: data?.error || "Bạn cần sở hữu vật phẩm này trong XP Shop trước.",
          });
          return;
        }

        const nextEmoji =
          data.data && "avatarEmoji" in data.data
            ? (data.data.avatarEmoji ?? "")
            : equip
            ? EQUIPPED_COSMETIC_EMOJI[itemId] || user?.avatarEmoji || ""
            : "";
        setSelectedEmoji(nextEmoji);

        if (user) {
          const updatedUser = {
            ...user,
            avatarEmoji: nextEmoji,
            activeAvatarFrame:
              data.data && "activeAvatarFrame" in data.data
                ? data.data.activeAvatarFrame
                : user.activeAvatarFrame,
            activeChatBubble:
              data.data && "activeChatBubble" in data.data
                ? data.data.activeChatBubble
                : user.activeChatBubble,
          };
          useUserStore.setState({ user: updatedUser });
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(`xp_voca_user_${user.id}`, JSON.stringify(updatedUser));
            } catch {}
          }
          useProfileCatalogStore.getState().markProfileOverviewStale(user.id);
        }

        addToast({
          type: "success",
          title: equip ? "Đã trang bị vật phẩm" : "Đã tháo trang bị",
          message: equip
            ? "Avatar và hồ sơ cá nhân của bạn đã được cập nhật."
            : "Avatar đã trở về trạng thái mặc định.",
        });
        await refreshOverview({ forceRefresh: true });
      } catch {
        addToast({
          type: "error",
          title: "Lỗi kết nối",
          message: "Không thể đồng bộ trạng thái trang bị lúc này.",
        });
      } finally {
        setEquippingItemId(null);
      }
    },
    [user, addToast, refreshOverview]
  );

  const openEditor = useCallback(() => {
    setSaveError(null);
    setFullName(user?.fullName || "");
    setUsername(user?.username || "");
    setBio(user?.bio || "");
    setSelectedEmoji(
      user?.avatarEmoji === "🔥" || user?.avatarEmoji === "👤" ? "" : user?.avatarEmoji || ""
    );
    const rawPhoto = (
      user?.avatarUrl ||
      user?.imageUrl ||
      (user as { avatar?: string })?.avatar ||
      ""
    ).trim();
    const hasPhoto = Boolean(
      rawPhoto && !rawPhoto.toLowerCase().startsWith("/images/characters/")
    );
    setUseEmojiAvatar(!hasPhoto);
    setIsEditing(true);
  }, [user]);

  const handleSelectEmoji = useCallback((emoji: string) => {
    setSelectedEmoji(emoji);
    setUseEmojiAvatar(true);
  }, []);

  const handleSaveProfile = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (isSaving) return;

      const trimmedName = fullName.trim();
      const trimmedUsername = username.trim().toLowerCase().replace(/[^a-zA-Z0-9_]/g, "");

      if (trimmedName.length < 2) {
        setSaveError("Tên hiển thị cần ít nhất 2 ký tự.");
        return;
      }

      if (trimmedUsername.length < 3) {
        setSaveError("Username cần ít nhất 3 ký tự (chữ cái không dấu, số hoặc dấu _).");
        return;
      }

      setSaveError(null);
      setIsSaving(true);
      try {
        const result = await updateProfile(
          trimmedName,
          bio.trim(),
          useEmojiAvatar ? "" : undefined,
          selectedEmoji,
          trimmedUsername
        );

        if (!result.success) {
          setSaveError(result.error || "Không thể lưu thay đổi hồ sơ.");
          addToast({
            type: "error",
            title: "Cập nhật thất bại",
            message: result.error || "Vui lòng kiểm tra lại thông tin nhập vào.",
          });
          return;
        }

        setIsEditing(false);
        addToast({
          type: "success",
          title: "Đã lưu hồ sơ",
          message: "Thông tin học viên đã được đồng bộ lên hệ thống.",
        });
        useProfileCatalogStore.getState().markProfileOverviewStale(user?.id);
        await refreshOverview({ forceRefresh: true });
      } finally {
        setIsSaving(false);
      }
    },
    [
      isSaving,
      fullName,
      username,
      bio,
      selectedEmoji,
      useEmojiAvatar,
      updateProfile,
      addToast,
      refreshOverview,
      user?.id,
    ]
  );

  const handleShareProfile = useCallback(() => {
    const shareText = `Hồ sơ XP English của ${user?.fullName || "Học viên"} (@${user?.username || "learner"}): ${totalXp} XP · Cấp ${level} (${userTitle}) · ${wordsLearned} từ vựng`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    addToast({
      type: "success",
      title: "Đã sao chép hồ sơ",
      message: "Thông tin thành tích học tập đã được lưu vào khay nhớ tạm.",
    });
  }, [user?.fullName, user?.username, totalXp, level, userTitle, wordsLearned, addToast]);

  const effectiveLoadingOverview =
    isLoadingOverview ||
    Boolean(hasClientHydrated && !isAuthPending && isAuthenticatedUser && !overview && !overviewError);

  return {
    user,
    hasClientHydrated,
    isAuthPending,
    isAuthenticatedUser,
    isMounted,
    overview,
    overviewError,
    isStaleFallback,
    isEditing,
    setIsEditing,
    openEditor,
    isSaving,
    saveError,
    setSaveError,
    isLoadingOverview: effectiveLoadingOverview,
    equippingItemId,
    equipCosmetic,
    equippedHat,
    fullName,
    setFullName,
    username,
    setUsername,
    bio,
    setBio,
    selectedEmoji,
    setSelectedEmoji: handleSelectEmoji,
    useEmojiAvatar,
    setUseEmojiAvatar,
    achievementFilter,
    setAchievementFilter,
    skillMinutes,
    totalFromSkills,
    totalMinutesStudied,
    xpProgress,
    userTitle,
    level,
    totalXp,
    wordsLearned,
    stats,
    achievements,
    unlockedCount,
    filteredAchievements,
    titleProgression,
    inventory,
    studyGoal,
    handleSaveProfile,
    handleShareProfile,
    refreshOverview,
    retryOverview,
  };
}
