"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useNotificationStore } from "@/stores/notificationStore";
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

function isAuthenticatedUserId(userId?: string | null): boolean {
  if (!userId) return false;
  return (
    userId !== "local_user" &&
    !userId.startsWith("local_user") &&
    !userId.startsWith("guest")
  );
}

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

export function useProfileManager() {
  const user = useUserStore((state) => state.user);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const checkSession = useUserStore((state) => state.checkSession);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const learned = useVocabularyStore((state) => state.learned);
  const { addToast } = useNotificationStore();

  const [isMounted, setIsMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState(false);
  const [equippingItemId, setEquippingItemId] = useState<string | null>(null);

  const [overview, setOverview] = useState<ProfileOverviewResponse | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("");
  const [useEmojiAvatar, setUseEmojiAvatar] = useState(false);
  const [achievementFilter, setAchievementFilter] = useState<
    "all" | "unlocked" | "locked"
  >("all");
  const [localSkillMinutes, setLocalSkillMinutes] =
    useState<SkillMinutes>(EMPTY_SKILL_MINUTES);

  const inFlightOverviewRef = useRef<Promise<void> | null>(null);

  const refreshOverview = useCallback(async () => {
    const authState = useUserStore.getState();
    const activeUser = authState.user;
    if (!authState.isAuthenticated || !isAuthenticatedUserId(activeUser?.id)) {
      setLocalSkillMinutes(readLocalSkillMinutes(activeUser?.id));
      setOverview(null);
      return;
    }

    if (inFlightOverviewRef.current) {
      return inFlightOverviewRef.current;
    }

    setIsLoadingOverview(true);
    const task = (async () => {
      try {
        const res = await fetch("/api/user/profile/overview", {
          credentials: "same-origin",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && json?.data) {
          setOverview(json.data as ProfileOverviewResponse);
          const p = json.data.profile;
          if (p) {
            const currentStoreUser = useUserStore.getState().user;
            if (currentStoreUser && currentStoreUser.id === p.id) {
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
              if (typeof p.bio === "string" && p.bio) {
                setBio(p.bio);
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to hydrate profile overview:", err);
      } finally {
        setIsLoadingOverview(false);
        inFlightOverviewRef.current = null;
      }
    })();

    inFlightOverviewRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    setIsMounted(true);
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!isMounted || !user) return;
    setFullName(user.fullName || "");
    setUsername(user.username || "");
    setBio(user.bio || "");
    setSelectedEmoji(
      user.avatarEmoji === "🔥" || user.avatarEmoji === "👤" ? "" : user.avatarEmoji || ""
    );
    void refreshOverview();
  }, [isMounted, user?.id, refreshOverview]);

  const effectiveProfile = overview?.profile ?? null;
  const level = effectiveProfile?.level ?? user?.level ?? 1;
  const totalXp = effectiveProfile?.totalXp ?? user?.totalXp ?? 0;
  const xpProgress = useMemo(
    () => getXpProgress(level, totalXp),
    [level, totalXp]
  );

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
    isAuthenticated && isAuthenticatedUserId(user?.id)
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
      if (!isAuthenticatedUserId(user?.id)) {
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
        }

        addToast({
          type: "success",
          title: equip ? "Đã trang bị vật phẩm" : "Đã tháo trang bị",
          message: equip
            ? "Avatar và hồ sơ cá nhân của bạn đã được cập nhật."
            : "Avatar đã trở về trạng thái mặc định.",
        });
        await refreshOverview();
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
        await refreshOverview();
      } finally {
        setIsSaving(false);
      }
    },
    [isSaving, fullName, username, bio, selectedEmoji, useEmojiAvatar, updateProfile, addToast, refreshOverview]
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

  return {
    user,
    isMounted,
    isEditing,
    setIsEditing,
    openEditor,
    isSaving,
    saveError,
    setSaveError,
    isLoadingOverview,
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
  };
}
