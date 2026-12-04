"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { useUiStore, isDarkTheme, getOppositeModeTheme } from "@/stores/uiStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { SettingsPageSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { ThemeVisualCardsGrid } from "@/shared/components/feedback/ThemeSelector";
import {
  AlertCircle,
  Bell,
  Clock,
  GraduationCap,
  Loader2,
  LogOut,
  Moon,
  Palette,
  Save,
  Shield,
  Sun,
  Target,
  Trash2,
  User,
} from "lucide-react";
import { useNotificationStore } from "@/stores/notificationStore";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs";

export interface UserSettings {
  dailyGoal: number;
  dailyMinutes: number;
  notifyXp: boolean;
  notifyChallenge: boolean;
  notifyStreak: boolean;
  darkMode: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  dailyGoal: 10,
  dailyMinutes: 15,
  notifyXp: true,
  notifyChallenge: true,
  notifyStreak: true,
  darkMode: false,
};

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
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {}
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: UserSettings, userId?: string | null) {
  if (typeof window === "undefined") return;
  localStorage.setItem(getSettingsStorageKey(userId), JSON.stringify(settings));
}

export default function SettingsPage() {
  const { user, isAuthenticated, updateProfile, updateUserStats, logout, checkSession } = useAuthStore();
  const { addToast } = useNotificationStore();
  const { theme, setTheme } = useUiStore();
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const localSettings = getSettings(user?.id);
    const remotePrefs =
      user?.preferences && typeof user.preferences === "object" ? user.preferences : {};
    const merged: UserSettings = {
      ...localSettings,
      ...remotePrefs,
      darkMode: isDarkTheme(theme),
    };
    setSettings(merged);
    if (user?.id) {
      saveSettings(merged, user.id);
    }
  }, [user?.id, user?.preferences, theme]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
    }
  }, [user?.id, user?.fullName, user?.bio]);

  if (!isMounted || !user) {
    return <SettingsPageSkeleton />;
  }

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated, user?.id);
    updateUserStats({ preferences: updated });
    if (isAuthenticated && user?.id && !user.id.startsWith("local_user") && !user.id.startsWith("guest")) {
      void fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: updated }),
      }).catch(() => {});
    }
    if (key === "darkMode") {
      const targetDark = Boolean(value);
      if (targetDark !== isDarkTheme(theme)) {
        setTheme(getOppositeModeTheme(theme));
      }
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSavingProfile) return;

    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setProfileError("Tên hiển thị cần ít nhất 2 ký tự.");
      return;
    }

    setProfileError(null);
    setIsSavingProfile(true);
    try {
      const res = await updateProfile(cleanName, bio.trim());
      if (!res.success) {
        setProfileError(res.error || "Không thể cập nhật hồ sơ.");
        addToast({
          type: "error",
          title: "Lưu hồ sơ thất bại",
          message: res.error || "Vui lòng kiểm tra lại thông tin.",
        });
        return;
      }

      addToast({
        type: "success",
        title: "Đã lưu hồ sơ!",
        message: "Thông tin tài khoản đã được cập nhật.",
      });
      setProfileError(null);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleClearCache = () => {
    const uid = user?.id?.trim() || "local_user";
    localStorage.removeItem(`xp_daily_challenges_${uid}`);
    localStorage.removeItem(`xp_user_settings_${uid}`);
    if (uid === "local_user") {
      localStorage.removeItem("xp_daily_challenges");
      localStorage.removeItem("xp_user_settings");
    }
    addToast({
      type: "info",
      title: "Đã xóa cache!",
      message: "Dữ liệu tạm cục bộ đã được dọn dẹp.",
    });
  };

  const handleLogout = () => {
    logout();
    addToast({ type: "info", title: "Đã đăng xuất!" });
  };

  const inputClass =
    "w-full h-11 px-3.5 text-base sm:text-sm font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-3 focus:ring-[var(--color-primary-ring)] transition-all";

  return (
    <div
      className="min-h-screen bg-canvas pb-24 md:pb-20 font-sans antialiased text-main"
      suppressHydrationWarning
    >
      <AppTopHeader
        hideMobileSearch={true}
        mobileSubNav={
          <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto scrollbar-none">
            <Link
              href="/profile"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Hồ sơ
            </Link>
            <Link
              href="/profile/achievements"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Thành tích
            </Link>
            <span className="h-9 px-3 rounded-lg bg-brand-tint text-brand-text border border-brand-subtle text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap">
              Cài đặt
            </span>
          </div>
        }
        rightDesktopContent={
          <Link
            href="/profile"
            className="h-8 px-3 rounded-lg text-xs font-semibold text-sub hover:text-brand-text hover:bg-surface-hover inline-flex items-center gap-1.5 transition-colors"
          >
            Xem hồ sơ →
          </Link>
        }
      >
        <ProfileSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper>
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
          <div className="pb-5 border-b border-theme">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-main">
              Cài đặt Tài khoản & Học tập
            </h1>
            <p className="text-sm text-sub mt-1">
              Tùy chỉnh hồ sơ hiển thị, mục tiêu học mỗi ngày, thông báo và giao diện sáng/tối.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Profile & Study Goals */}
            <div className="lg:col-span-7 space-y-8">
              <section
                aria-label="Hồ sơ cá nhân"
                className="pb-8 border-b border-theme space-y-4"
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-text" />
                  <h2 className="text-base font-bold text-main">
                    Thông tin hiển thị
                  </h2>
                </div>

                {profileError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{profileError}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-fullname"
                      className="block text-xs font-semibold text-sub"
                    >
                      Họ và tên
                    </label>
                    <input
                      id="settings-fullname"
                      type="text"
                      className={inputClass}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-bio"
                      className="block text-xs font-semibold text-sub"
                    >
                      Khẩu hiệu học tập (lưu trên trình duyệt hiện tại)
                    </label>
                    <textarea
                      id="settings-bio"
                      className="w-full p-3.5 text-sm font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-3 focus:ring-[var(--color-primary-ring)] transition-all resize-none min-h-[5.5rem]"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Viết vài dòng giới thiệu về bản thân và mục tiêu học tiếng Anh..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="h-10 px-5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {isSavingProfile ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Lưu hồ sơ cá nhân
                      </>
                    )}
                  </button>
                </form>
              </section>

              <section aria-label="Mục tiêu học tập" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-brand-text" />
                  <h2 className="text-base font-bold text-main">
                    Mục tiêu học tập hàng ngày
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-daily-goal"
                      className="block text-xs font-semibold text-sub"
                    >
                      Số từ vựng mục tiêu
                    </label>
                    <select
                      id="settings-daily-goal"
                      className={`${inputClass} cursor-pointer`}
                      value={settings.dailyGoal}
                      onChange={(e) => updateSetting("dailyGoal", Number(e.target.value))}
                    >
                      <option value={5}>Dễ dàng (5 từ / ngày)</option>
                      <option value={10}>Trung bình (10 từ / ngày)</option>
                      <option value={15}>Chăm chỉ (15 từ / ngày)</option>
                      <option value={20}>Thử thách (20 từ / ngày)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-daily-minutes"
                      className="flex items-center gap-1.5 text-xs font-semibold text-sub"
                    >
                      <Clock className="w-3.5 h-3.5 text-muted-theme" />
                      Thời gian luyện tập
                    </label>
                    <select
                      id="settings-daily-minutes"
                      className={`${inputClass} cursor-pointer`}
                      value={settings.dailyMinutes}
                      onChange={(e) => updateSetting("dailyMinutes", Number(e.target.value))}
                    >
                      <option value={5}>5 phút / ngày</option>
                      <option value={10}>10 phút / ngày</option>
                      <option value={15}>15 phút / ngày</option>
                      <option value={30}>30 phút / ngày</option>
                      <option value={60}>60 phút / ngày</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Link
                    href="/onboarding"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-brand-text hover:underline"
                  >
                    <GraduationCap className="w-4 h-4" />
                    Làm lại bài kiểm tra đầu vào & thiết lập lộ trình AI →
                  </Link>
                </div>
              </section>
            </div>

            {/* Right Column: Notifications, Theme & Account */}
            <div className="lg:col-span-5 space-y-8">
              <section
                aria-label="Cài đặt thông báo"
                className="pb-6 border-b border-theme space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-brand-text" />
                  <h2 className="text-base font-bold text-main">
                    Thông báo & Nhắc nhở
                  </h2>
                </div>

                <div className="divide-y divide-[var(--xp-border)]">
                  {[
                    {
                      key: "notifyXp" as const,
                      label: "Thông báo nhận XP",
                      desc: "Hiển thị điểm thưởng khi hoàn thành bài học",
                    },
                    {
                      key: "notifyChallenge" as const,
                      label: "Nhiệm vụ hàng ngày",
                      desc: "Cập nhật khi đạt cột mốc nhiệm vụ mới",
                    },
                    {
                      key: "notifyStreak" as const,
                      label: "Nhắc nhở chuỗi Streak",
                      desc: "Cảnh báo trước khi chuỗi ngày học bị gián đoạn",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-main">
                          {item.label}
                        </div>
                        <div className="text-xs text-sub mt-0.5">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings[item.key]}
                        aria-label={`Bật/tắt ${item.label}`}
                        onClick={() => updateSetting(item.key, !settings[item.key])}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                          settings[item.key] ? "bg-brand" : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            settings[item.key] ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section
                aria-label="Chế độ hiển thị"
                className="pb-6 border-b border-theme space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-brand-text" />
                  <h2 className="text-base font-bold text-main">
                    Chế độ hiển thị
                  </h2>
                </div>

                <div className="py-2 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {settings.darkMode ? (
                      <Moon className="w-4 h-4 text-brand-text shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-sub shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-main">
                        {settings.darkMode ? "Giao diện tối (Dark Mode)" : "Giao diện sáng (Light Mode)"}
                      </div>
                      <div className="text-xs text-sub">
                        Đồng bộ màu nền dễ đọc ban đêm hoặc ban ngày
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.darkMode}
                    aria-label="Chuyển đổi giao diện sáng/tối"
                    onClick={() => updateSetting("darkMode", !settings.darkMode)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                      settings.darkMode ? "bg-brand" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        settings.darkMode ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-2.5 pt-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-sub">
                      Bảng màu & Giao diện (8 kiểu hiển thị)
                    </h3>
                    <p className="text-xs text-sub mt-0.5">
                      Chọn bảng màu yêu thích — tự động đồng bộ trên toàn bộ ứng dụng.
                    </p>
                  </div>
                  <ThemeVisualCardsGrid />
                </div>
              </section>

              <section aria-label="Tài khoản và dữ liệu" className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-sub" />
                  <h2 className="text-base font-bold text-main">
                    Tài khoản & Bộ nhớ tạm
                  </h2>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleClearCache}
                    className="h-10 px-4 rounded-xl border border-theme bg-surface hover:bg-surface-hover text-main text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-muted-theme" />
                    Xóa bộ nhớ tạm
                  </button>

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="h-10 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Đăng xuất
                    </button>
                  )}
                </div>
              </section>
            </div>
          </div>
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
