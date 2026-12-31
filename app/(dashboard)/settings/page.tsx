"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Download,
  GraduationCap,
  LogOut,
  Mail,
  Trash2,
  User,
  UserX,
  Volume2,
  X,
} from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";
import { useResendVerificationEmail } from "@/features/auth/lib/useResendVerificationEmail";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { ThemeVisualCardsGrid } from "@/shared/components/feedback/ThemeSelector";
import { formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { TTSSettingsInlinePanel } from "@/shared/components/ui/TTSSettingsModal";
import { getTTSSettings, type TTSMode, type TTSSettings } from "@/shared/utils/ttsEngine";
import { ProfileWorkspaceHeader } from "@/features/profile/components/shared/ProfileWorkspaceHeader";
import { SettingsPageSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { DeleteAccountDialog } from "@/features/account/components/DeleteAccountDialog";

export interface UserSettings {
  dailyGoal: number;
  dailyMinutes: number;
  notifyXp: boolean;
  notifyChallenge: boolean;
  notifyStreak: boolean;
  hideFromLeaderboard: boolean;
  leaderboardAlias: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  dailyGoal: 10,
  dailyMinutes: 15,
  notifyXp: true,
  notifyChallenge: true,
  notifyStreak: true,
  hideFromLeaderboard: false,
  leaderboardAlias: "",
};

const DEFAULT_TTS_SNAPSHOT: TTSSettings = {
  mode: "lesson_random",
  speed: 1.0,
  pitchShift: true,
  fallbackAccent: "en-US",
};

const DAILY_GOAL_OPTIONS = [
  { value: 5, label: "5 từ" },
  { value: 10, label: "10 từ" },
  { value: 15, label: "15 từ" },
  { value: 20, label: "20 từ" },
] as const;

const DAILY_MINUTE_OPTIONS = [
  { value: 5, label: "5 phút" },
  { value: 10, label: "10 phút" },
  { value: 15, label: "15 phút" },
  { value: 30, label: "30 phút" },
  { value: 60, label: "60 phút" },
] as const;

const TTS_MODE_LABELS: Record<TTSMode, string> = {
  lesson_random: "Ngẫu nhiên theo bài",
  multi_speaker: "Phân vai hội thoại A/B",
  us: "Giọng Mỹ (en-US)",
  uk: "Giọng Anh (en-GB)",
  au: "Giọng Úc (en-AU)",
};

const emptySubscribe = () => () => {};

function getSettingsStorageKey(userId?: string | null): string {
  const uid = userId?.trim();
  return uid ? `xp_user_settings_${uid}` : "xp_user_settings";
}

function getSettings(userId?: string | null): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const key = getSettingsStorageKey(userId);
    const saved =
      localStorage.getItem(key) ??
      (!userId || userId === "local_user" ? localStorage.getItem("xp_user_settings") : null);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        dailyGoal: typeof parsed.dailyGoal === "number" ? parsed.dailyGoal : DEFAULT_SETTINGS.dailyGoal,
        dailyMinutes:
          typeof parsed.dailyMinutes === "number"
            ? parsed.dailyMinutes
            : DEFAULT_SETTINGS.dailyMinutes,
        notifyXp: typeof parsed.notifyXp === "boolean" ? parsed.notifyXp : DEFAULT_SETTINGS.notifyXp,
        notifyChallenge:
          typeof parsed.notifyChallenge === "boolean"
            ? parsed.notifyChallenge
            : DEFAULT_SETTINGS.notifyChallenge,
        notifyStreak:
          typeof parsed.notifyStreak === "boolean"
            ? parsed.notifyStreak
            : DEFAULT_SETTINGS.notifyStreak,
        hideFromLeaderboard:
          typeof parsed.hideFromLeaderboard === "boolean"
            ? parsed.hideFromLeaderboard
            : DEFAULT_SETTINGS.hideFromLeaderboard,
        leaderboardAlias:
          typeof parsed.leaderboardAlias === "string"
            ? parsed.leaderboardAlias.slice(0, 32)
            : DEFAULT_SETTINGS.leaderboardAlias,
      };
    }
  } catch {
    // Ignore malformed local settings
  }
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: UserSettings, userId?: string | null) {
  if (typeof window === "undefined") return;
  localStorage.setItem(getSettingsStorageKey(userId), JSON.stringify(settings));
}

let cachedTtsRaw: string | null = null;
let cachedTtsSnapshot: TTSSettings = DEFAULT_TTS_SNAPSHOT;

function getTtsClientSnapshot(): TTSSettings {
  if (typeof window === "undefined") return DEFAULT_TTS_SNAPSHOT;
  try {
    const raw = localStorage.getItem("xp_tts_settings");
    if (raw === cachedTtsRaw) return cachedTtsSnapshot;
    cachedTtsRaw = raw;
    cachedTtsSnapshot =
      typeof getTTSSettings === "function" ? getTTSSettings() : DEFAULT_TTS_SNAPSHOT;
    return cachedTtsSnapshot;
  } catch {
    return DEFAULT_TTS_SNAPSHOT;
  }
}

function subscribeTtsSettings(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedTtsRaw = null;
    onStoreChange();
  };
  window.addEventListener("tts-settings-changed", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("tts-settings-changed", handler);
    window.removeEventListener("storage", handler);
  };
}

const EMPTY_OVERRIDE: Partial<UserSettings> = {};

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUserStats, logout, deleteAccount, checkSession } =
    useUserStore();
  const { addToast } = useNotificationStore();
  const isAiDismissed = useAiChatbotStore((s) => s.isDismissed);
  const isAiActive = !isAiDismissed;
  const [isExportingData, setIsExportingData] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [localOverrideState, setLocalOverrideState] = useState<{
    userId: string;
    values: Partial<UserSettings>;
  } | null>(null);
  const activeUserKey = user?.id || "anon";
  const localOverride = useMemo(
    () =>
      localOverrideState && localOverrideState.userId === activeUserKey
        ? localOverrideState.values
        : EMPTY_OVERRIDE,
    [localOverrideState, activeUserKey]
  );
  const [aliasDraftState, setAliasDraftState] = useState<{ userId: string; value: string } | null>(
    null
  );
  const [isTtsOpen, setIsTtsOpen] = useState(false);
  const {
    resending: resendingVerifyEmail,
    cooldown: verifyResendCooldown,
    statusMessage: verifyEmailStatus,
    errorMessage: verifyEmailError,
    resend: handleResendVerifyEmail,
  } = useResendVerificationEmail();

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const ttsSettings = useSyncExternalStore(
    subscribeTtsSettings,
    getTtsClientSnapshot,
    () => DEFAULT_TTS_SNAPSHOT
  );

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const settings = useMemo<UserSettings>(() => {
    const localSettings = isMounted ? getSettings(user?.id) : DEFAULT_SETTINGS;
    const rawPrefs =
      user?.preferences && typeof user.preferences === "object"
        ? (user.preferences as Partial<UserSettings>)
        : {};
    return {
      dailyGoal:
        localOverride.dailyGoal ??
        (typeof rawPrefs.dailyGoal === "number" ? rawPrefs.dailyGoal : localSettings.dailyGoal),
      dailyMinutes:
        localOverride.dailyMinutes ??
        (typeof rawPrefs.dailyMinutes === "number"
          ? rawPrefs.dailyMinutes
          : localSettings.dailyMinutes),
      notifyXp:
        localOverride.notifyXp ??
        (typeof rawPrefs.notifyXp === "boolean" ? rawPrefs.notifyXp : localSettings.notifyXp),
      notifyChallenge:
        localOverride.notifyChallenge ??
        (typeof rawPrefs.notifyChallenge === "boolean"
          ? rawPrefs.notifyChallenge
          : localSettings.notifyChallenge),
      notifyStreak:
        localOverride.notifyStreak ??
        (typeof rawPrefs.notifyStreak === "boolean"
          ? rawPrefs.notifyStreak
          : localSettings.notifyStreak),
      hideFromLeaderboard:
        localOverride.hideFromLeaderboard ??
        (typeof rawPrefs.hideFromLeaderboard === "boolean"
          ? rawPrefs.hideFromLeaderboard
          : localSettings.hideFromLeaderboard),
      leaderboardAlias:
        localOverride.leaderboardAlias ??
        (typeof rawPrefs.leaderboardAlias === "string"
          ? rawPrefs.leaderboardAlias.slice(0, 32)
          : localSettings.leaderboardAlias),
    };
  }, [isMounted, user, localOverride]);

  useEffect(() => {
    if (isMounted && user?.id) {
      saveSettings(settings, user.id);
    }
  }, [isMounted, user?.id, settings]);

  if (!isMounted || !user) {
    return <SettingsPageSkeleton />;
  }

  const updateSetting = async <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const prevSettings = settings;
    const prevPreferences = user?.preferences;
    const updated = { ...prevSettings, [key]: value };
    setLocalOverrideState((prev) => ({
      userId: activeUserKey,
      values: {
        ...(prev && prev.userId === activeUserKey ? prev.values : {}),
        [key]: value,
      },
    }));
    saveSettings(updated, user?.id);
    updateUserStats({ preferences: updated });

    const isRealUser =
      isAuthenticated &&
      Boolean(user?.id) &&
      !user!.id.startsWith("local_user") &&
      !user!.id.startsWith("guest");

    if (isRealUser) {
      try {
        const res = await fetch("/api/user/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferences: updated }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || `HTTP ${res.status}`);
        }
        useProfileCatalogStore.getState().markProfileOverviewStale(user?.id);
      } catch {
        setLocalOverrideState((prev) => ({
          userId: activeUserKey,
          values: {
            ...(prev && prev.userId === activeUserKey ? prev.values : {}),
            [key]: prevSettings[key],
          },
        }));
        saveSettings(prevSettings, user?.id);
        updateUserStats({ preferences: prevPreferences ?? prevSettings });
        addToast({
          type: "error",
          title: "Chưa thể lưu cài đặt",
          message: "Lỗi đồng bộ máy chủ, đã hoàn tác.",
        });
        return;
      }
    }

    addToast({
      type: "success",
      title: "Đã lưu cài đặt",
    });
  };

  const handleClearCache = () => {
    const uid = user?.id?.trim() || "local_user";
    localStorage.removeItem(`xp_daily_challenges_${uid}`);
    if (uid === "local_user") {
      localStorage.removeItem("xp_daily_challenges");
    }
    addToast({
      type: "info",
      title: "Đã dọn bộ nhớ tạm",
    });
  };

  const handleLogout = () => {
    logout();
    addToast({ type: "info", title: "Đã đăng xuất!" });
  };

  const handleExportPersonalData = async () => {
    if (isExportingData || !isAuthenticated) return;
    setIsExportingData(true);
    try {
      const res = await fetch("/api/user/export", { method: "GET" });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        addToast({
          type: "error",
          title: "Chưa thể xuất dữ liệu",
          message: errJson?.error || "Vui lòng thử lại sau ít phút.",
        });
        return;
      }

      const wasTruncated = res.headers.get("x-export-truncated") === "true";
      const truncatedList = res.headers.get("x-export-truncated-sections") || "";
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "xp-english-data-export.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      if (wasTruncated) {
        addToast({
          type: "warning",
          title: "Đã tải dữ liệu (rút gọn)",
          message: `Một số mục (${truncatedList}) vượt giới hạn tải.`,
        });
      } else {
        addToast({
          type: "success",
          title: "Đã tải dữ liệu cá nhân",
          message: "Đã tải xuống tệp JSON dữ liệu.",
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể tải dữ liệu cá nhân lúc này.",
      });
    } finally {
      setIsExportingData(false);
    }
  };

  const displayName = formatCleanName(user.fullName || user.username || "Học viên XP Voca");

  return (
    <div
      className="w-full min-h-screen bg-canvas pb-24 sm:pb-14 font-sans antialiased text-main"
      suppressHydrationWarning
    >
      <AppTopHeader className="lg:hidden" hideMobileSearch={true} />

      <PageEntranceWrapper>
        <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
          <ProfileWorkspaceHeader title="Cài đặt" />

          {/* Unboxed Flush 7/5 Folio Desk Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start">
            {/* LEFT COLUMN (7/12): Study Goals, Voice & Learning Path */}
            <div className="lg:col-span-7 lg:pr-8 divide-y divide-[var(--xp-border)] min-w-0">
              <section aria-label="Mục tiêu học tập" className="pb-6 space-y-5">
                <h2 className="font-display text-base sm:text-lg font-bold text-main">
                  Mục tiêu mỗi ngày
                </h2>

                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-sub">Từ vựng</span>
                  <div
                    role="radiogroup"
                    aria-label="Số từ vựng mục tiêu mỗi ngày"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  >
                    {DAILY_GOAL_OPTIONS.map((opt) => {
                      const active = settings.dailyGoal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateSetting("dailyGoal", opt.value)}
                          className={`h-10 sm:h-9 px-3.5 rounded-full border text-xs sm:text-sm transition-colors cursor-pointer tabular-nums active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                            active
                              ? "border-brand bg-brand-tint text-brand-text font-semibold"
                              : "border-theme bg-transparent text-sub hover:text-main hover:border-theme-strong font-medium"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-sub">Thời gian</span>
                  <div
                    role="radiogroup"
                    aria-label="Thời gian luyện tập mỗi ngày"
                    className="grid grid-cols-3 sm:grid-cols-5 gap-2"
                  >
                    {DAILY_MINUTE_OPTIONS.map((opt) => {
                      const active = settings.dailyMinutes === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateSetting("dailyMinutes", opt.value)}
                          className={`h-10 sm:h-9 px-3.5 rounded-full border text-xs sm:text-sm transition-colors cursor-pointer tabular-nums active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                            active
                              ? "border-brand bg-brand-tint text-brand-text font-semibold"
                              : "border-theme bg-transparent text-sub hover:text-main hover:border-theme-strong font-medium"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              <section
                aria-label="Âm thanh và lộ trình học tập"
                className="pt-5 pb-2 lg:pb-0 divide-y divide-[var(--xp-border)]"
              >
                <div className="pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Volume2 className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-main">
                          Giọng đọc TTS
                        </h2>
                        <p className="text-xs text-sub tabular-nums">
                          {TTS_MODE_LABELS[ttsSettings.mode]} · {ttsSettings.speed.toFixed(2)}x
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-expanded={isTtsOpen}
                      onClick={() => setIsTtsOpen((prev) => !prev)}
                      className={`h-10 sm:h-9 px-4 rounded-full border text-xs font-semibold inline-flex items-center transition-colors cursor-pointer shrink-0 active:scale-[0.985] ${
                        isTtsOpen
                          ? "border-brand bg-brand-tint text-brand-text"
                          : "border-theme bg-transparent hover:border-theme-strong hover:bg-surface-hover text-main"
                      }`}
                    >
                      Tùy chỉnh giọng đọc
                    </button>
                  </div>

                  {isTtsOpen && (
                    <TTSSettingsInlinePanel
                      isOpen={isTtsOpen}
                      onClose={() => setIsTtsOpen(false)}
                    />
                  )}
                </div>

                <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GraduationCap className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-main">
                      Lộ trình học AI
                    </h2>
                  </div>

                  <Link
                    href="/onboarding"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline shrink-0"
                  >
                    Làm lại bài kiểm tra đầu vào
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="pt-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Bot className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-main">
                        Trợ lý XP Mentor
                      </h2>
                      <p className="text-xs text-sub">
                        Hiển thị nút trò chuyện AI nhanh trên màn hình học
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAiActive}
                    aria-label="Bật/tắt Trợ lý XP Mentor"
                    onClick={() => useAiChatbotStore.getState().setIsDismissed(!isAiDismissed)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                      isAiActive ? "bg-brand" : "bg-[var(--color-track)]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[var(--color-primary-contrast)] shadow-xs transition-transform ${
                        isAiActive ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN (5/12): Theme, Notifications & Account */}
            <div className="lg:col-span-5 mt-6 lg:mt-0 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-8 divide-y divide-[var(--xp-border)] min-w-0">
              <section aria-label="Giao diện" className="pb-6 space-y-4">
                <h2 className="font-display text-base sm:text-lg font-bold text-main">
                  Giao diện
                </h2>
                <ThemeVisualCardsGrid />
              </section>

              <section aria-label="Thông báo" className="py-5 divide-y divide-[var(--xp-border)]">
                <h2 className="font-display text-base sm:text-lg font-bold text-main pb-2">
                  Thông báo
                </h2>

                {[
                  { key: "notifyXp" as const, label: "Thông báo nhận XP" },
                  { key: "notifyChallenge" as const, label: "Nhiệm vụ hàng ngày" },
                  { key: "notifyStreak" as const, label: "Nhắc nhở chuỗi Streak" },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="py-3 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <span className="text-sm font-medium text-main">{item.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings[item.key]}
                      aria-label={`Bật/tắt ${item.label}`}
                      onClick={() => updateSetting(item.key, !settings[item.key])}
                      className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                        settings[item.key] ? "bg-brand" : "bg-[var(--color-track)]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[var(--color-primary-contrast)] shadow-xs transition-transform ${
                          settings[item.key] ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </section>

              <section aria-label="Quyền riêng tư bảng xếp hạng" className="py-5 space-y-4">
                <h2 className="font-display text-base sm:text-lg font-bold text-main">
                  Bảng xếp hạng
                </h2>

                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="block text-sm font-medium text-main">
                      Ẩn mình khỏi bảng xếp hạng
                    </span>
                    <span className="block text-xs text-sub mt-0.5">
                      Không hiển thị tài khoản của bạn trong danh sách công khai
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.hideFromLeaderboard}
                    aria-label="Bật/tắt Ẩn mình khỏi bảng xếp hạng"
                    onClick={() => updateSetting("hideFromLeaderboard", !settings.hideFromLeaderboard)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                      settings.hideFromLeaderboard ? "bg-brand" : "bg-[var(--color-track)]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[var(--color-primary-contrast)] shadow-xs transition-transform ${
                        settings.hideFromLeaderboard ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="leaderboard-alias-input"
                    className="block text-sm font-medium text-main"
                  >
                    Biệt danh hiển thị trên bảng xếp hạng
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 min-w-0">
                      <input
                        id="leaderboard-alias-input"
                        type="text"
                        maxLength={32}
                        value={
                          aliasDraftState && aliasDraftState.userId === (user?.id || "anon")
                            ? aliasDraftState.value
                            : settings.leaderboardAlias
                        }
                        onChange={(e) =>
                          setAliasDraftState({
                            userId: user?.id || "anon",
                            value: e.target.value.slice(0, 32),
                          })
                        }
                        placeholder="VD: Minh Anh (để trống = dùng tên hồ sơ)"
                        className="w-full h-11 sm:h-10 rounded-full border border-theme bg-surface-input px-4 pr-10 text-base sm:text-sm text-main placeholder:text-sub/70 focus:outline-none focus:bg-surface focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
                      />
                      {(aliasDraftState && aliasDraftState.userId === (user?.id || "anon")
                        ? aliasDraftState.value
                        : settings.leaderboardAlias) && (
                        <button
                          type="button"
                          aria-label="Xóa biệt danh"
                          onClick={() =>
                            setAliasDraftState({
                              userId: user?.id || "anon",
                              value: "",
                            })
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const rawDraft =
                          aliasDraftState && aliasDraftState.userId === (user?.id || "anon")
                            ? aliasDraftState.value
                            : settings.leaderboardAlias;
                        const cleaned = rawDraft.trim().slice(0, 32);
                        setAliasDraftState(null);
                        updateSetting("leaderboardAlias", cleaned);
                      }}
                      className="h-11 sm:h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold cursor-pointer shrink-0 transition-colors"
                    >
                      Lưu biệt danh
                    </button>
                  </div>
                </div>
              </section>

              <section aria-label="Thông tin tài khoản và dữ liệu" className="pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm text-sub min-w-0">
                    <User className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Tài khoản: <strong className="font-semibold text-main">{displayName}</strong>
                    </span>
                  </span>

                  <Link
                    href="/profile"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline shrink-0"
                  >
                    Chỉnh sửa ở Hồ sơ
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {isAuthenticated && (() => {
                  const hasRealEmail = !isSyntheticOAuthEmail(user.email);
                  const isEmailVerified = Boolean(user.emailVerifiedAt);
                  return (
                    <div className="py-2.5 border-y border-theme space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm text-sub min-w-0">
                          <Mail className="w-4 h-4 text-sub shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {hasRealEmail ? (
                              <>
                                Email: <strong className="font-medium text-main">{user.email}</strong>
                              </>
                            ) : (
                              "Tài khoản mạng xã hội chưa gắn email"
                            )}
                          </span>
                        </span>

                        {hasRealEmail && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                              isEmailVerified
                                ? "bg-emerald-tint text-emerald-text"
                                : "bg-amber-tint text-amber-text"
                            }`}
                          >
                            {isEmailVerified && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{isEmailVerified ? "Email đã xác minh" : "Chưa xác minh"}</span>
                          </span>
                        )}
                      </div>

                      {hasRealEmail && !isEmailVerified && (
                        <div className="space-y-1.5 pl-6">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => void handleResendVerifyEmail()}
                              disabled={resendingVerifyEmail || verifyResendCooldown > 0}
                              className="h-9 sm:h-8 px-3.5 rounded-full border border-theme hover:border-brand/50 bg-transparent hover:bg-brand-tint text-brand-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {resendingVerifyEmail
                                ? "Đang gửi..."
                                : verifyResendCooldown > 0
                                  ? `Gửi lại (${verifyResendCooldown}s)`
                                  : "Gửi lại email xác minh"}
                            </button>
                            <Link
                              href="/verify-email"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-sub hover:text-main hover:underline"
                            >
                              Nhập mã xác minh
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>

                          {verifyEmailStatus && (
                            <p role="status" className="text-xs font-medium text-emerald-text">
                              {verifyEmailStatus}
                            </p>
                          )}
                          {verifyEmailError && (
                            <p role="alert" className="text-xs font-medium text-crimson-text">
                              {verifyEmailError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleClearCache}
                    className="h-10 sm:h-9 px-4 rounded-full border border-theme bg-transparent hover:border-theme-strong hover:bg-surface-hover text-main text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                    Dọn bộ nhớ tạm
                  </button>

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleExportPersonalData}
                      disabled={isExportingData}
                      className="h-10 sm:h-9 px-4 rounded-full border border-theme bg-transparent hover:border-theme-strong hover:bg-surface-hover text-main text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                      {isExportingData ? "Đang xuất..." : "Xuất dữ liệu"}
                    </button>
                  )}

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="h-10 sm:h-9 px-4 rounded-full border border-crimson-accent/35 bg-transparent hover:bg-crimson-tint text-crimson-text text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      Đăng xuất
                    </button>
                  )}
                </div>

                {isAuthenticated && (
                  <div className="pt-3 border-t border-theme flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-main">
                        Quyền xóa dữ liệu vĩnh viễn
                      </p>
                      <p className="text-xs text-sub">
                        Xóa tài khoản và toàn bộ dữ liệu học tập cá nhân theo{" "}
                        <Link href="/privacy" className="text-brand-text font-semibold hover:underline">
                          Chính sách quyền riêng tư
                        </Link>
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDeleteDialogOpen(true)}
                      className="h-10 sm:h-9 px-4 rounded-full border border-crimson-accent/45 bg-crimson-tint/60 hover:bg-crimson-tint text-crimson-text text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                      Xóa tài khoản
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </PageEntranceWrapper>

      {isAuthenticated && (
        <DeleteAccountDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          hasPassword={user.hasPassword !== false}
          isPremium={Boolean(user.isPremium)}
          premiumTier={user.premiumTier}
          premiumExpiresAt={user.premiumExpiresAt}
          onConfirmDelete={deleteAccount}
          onDeletedSuccess={() => {
            setIsDeleteDialogOpen(false);
            addToast({
              type: "info",
              title: "Đã xóa tài khoản",
              message: "Tài khoản và dữ liệu cá nhân đã được xóa.",
            });
            router.push("/login?deleted=1");
          }}
        />
      )}
    </div>
  );
}
