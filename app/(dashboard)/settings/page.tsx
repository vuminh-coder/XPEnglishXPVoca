"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { useUiStore } from "@/stores/uiStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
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

function getSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const saved = localStorage.getItem("xp_user_settings");
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {}
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: UserSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem("xp_user_settings", JSON.stringify(settings));
}

export default function SettingsPage() {
  const { user, isAuthenticated, updateProfile, logout, checkSession } = useAuthStore();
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
    const s = getSettings();
    setSettings({
      ...s,
      darkMode: theme === "dark",
    });
  }, [checkSession, theme]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
    }
  }, [user?.id, user?.fullName, user?.bio]);

  if (!isMounted || !user) {
    return (
      <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-20 animate-pulse">
        <div className="h-14 border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
          </div>
          <div className="h-8 w-28 rounded-xl bg-slate-200/70 dark:bg-slate-800 hidden sm:block" />
        </div>
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
          <div className="h-16 border-b border-slate-200/80 dark:border-slate-800" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="h-56 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
              <div className="h-44 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
            </div>
            <div className="lg:col-span-5 space-y-6">
              <div className="h-52 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
              <div className="h-40 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
    if (key === "darkMode") {
      setTheme(value ? "dark" : "light");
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
    localStorage.removeItem("xp_daily_challenges");
    localStorage.removeItem("xp_user_settings");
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
    "w-full h-11 px-3.5 text-sm font-medium rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-3 focus:ring-[#0059bb]/15 transition-all";

  return (
    <div
      className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-20 font-sans antialiased text-slate-800 dark:text-slate-200"
      suppressHydrationWarning
    >
      <AppTopHeader
        hideMobileSearch={true}
        rightDesktopContent={
          <Link
            href="/profile"
            className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 inline-flex items-center gap-1.5 transition-colors"
          >
            Xem hồ sơ →
          </Link>
        }
      >
        <ProfileSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper>
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
          <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Cài đặt Tài khoản & Học tập
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Tùy chỉnh hồ sơ hiển thị, mục tiêu học mỗi ngày, thông báo và giao diện sáng/tối.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Profile & Study Goals */}
            <div className="lg:col-span-7 space-y-8">
              <section
                aria-label="Hồ sơ cá nhân"
                className="pb-8 border-b border-slate-200/80 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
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
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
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
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Khẩu hiệu học tập (lưu trên trình duyệt hiện tại)
                    </label>
                    <textarea
                      id="settings-bio"
                      className="w-full p-3.5 text-sm font-medium rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-3 focus:ring-[#0059bb]/15 transition-all resize-none min-h-[88px]"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Viết vài dòng giới thiệu về bản thân và mục tiêu học tiếng Anh..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="h-10 px-5 rounded-xl bg-[#0059bb] hover:bg-[#004a9f] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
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
                  <Target className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Mục tiêu học tập hàng ngày
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-daily-goal"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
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
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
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
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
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
                className="pb-6 border-b border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Thông báo & Nhắc nhở
                  </h2>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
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
                        <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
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
                          settings[item.key] ? "bg-[#0059bb]" : "bg-slate-300 dark:bg-slate-700"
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
                className="pb-6 border-b border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Chế độ hiển thị
                  </h2>
                </div>

                <div className="py-2 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {settings.darkMode ? (
                      <Moon className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {settings.darkMode ? "Giao diện tối (Dark Mode)" : "Giao diện sáng (Light Mode)"}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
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
                      settings.darkMode ? "bg-[#0059bb]" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        settings.darkMode ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </section>

              <section aria-label="Tài khoản và dữ liệu" className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Tài khoản & Bộ nhớ tạm
                  </h2>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleClearCache}
                    className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-400" />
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
