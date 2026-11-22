"use client";

import React, { useEffect } from "react";
import {
  Flame,
  Check,
  Gift,
  CheckCircle2,
  Loader2,
  CalendarCheck,
  Bell,
  BellOff,
} from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { StreakFlame3D } from "@/shared/components/feedback/StreakFlame3D";
import { useNotificationStore } from "@/stores/notificationStore";

interface DashboardStreakStudioProps {
  user: any;
  weekDays: { day: string; status: "learned" | "current" | "missed" | "pending" | "unlearned"; dateStr?: string }[];
  isLoadingCheckin: boolean;
  isCheckedInToday: boolean;
  isCheckingIn: boolean;
  handleCheckIn: () => void;
}

export const DashboardStreakStudio = React.memo(function DashboardStreakStudio({
  user,
  weekDays,
  isLoadingCheckin,
  isCheckedInToday,
  isCheckingIn,
  handleCheckIn,
}: DashboardStreakStudioProps) {
  const notificationsEnabled = useNotificationStore((s) => s.notificationsEnabled);
  const initNotificationPref = useNotificationStore((s) => s.initNotificationPref);
  const toggleNotifications = useNotificationStore((s) => s.toggleNotifications);
  const addToast = useNotificationStore((s) => s.addToast);

  useEffect(() => {
    initNotificationPref();
  }, [initNotificationPref]);

  const handleToggleNotificationState = async () => {
    const nextEnabled = toggleNotifications();
    if (nextEnabled) {
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
        try {
          await Notification.requestPermission();
        } catch {
          // Safe fallback when browser permission prompt is blocked or unavailable
        }
      }
      addToast({
        type: "success",
        title: "Đã bật thông báo",
        message: "Bạn sẽ nhận được thông báo điểm danh, XP và nhiệm vụ.",
        duration: 2800,
      });
    }
  };

  return (
    <div className="space-y-3 relative">
      {/* 1. Open Tagline */}
      <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="font-bold text-amber-600 dark:text-amber-400">Chuỗi streak rực lửa!</span>{" "}
        Học mỗi ngày để nối dài streak.
      </p>

      {/* 2. Hero Mascot 3D Flame & Streak Counter */}
      <div className="flex flex-col items-center justify-center text-center">
        <StreakFlame3D size="lg" />

        <div className="mt-0.5">
          <div className="text-3xl sm:text-4xl font-black font-display bg-gradient-to-b from-amber-500 via-amber-600 to-orange-600 dark:from-amber-400 dark:via-amber-500 dark:to-orange-400 bg-clip-text text-transparent tracking-tight leading-tight tabular-nums">
            {user?.currentStreak || 1}
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-display">
            ngày streak
          </div>
        </div>
      </div>

      {/* 3. 7-Day Circle Stepper */}
      {isLoadingCheckin ? (
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-1">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((label, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-slate-400/70 dark:text-slate-500/70">
                {label}
              </span>
              <ShimmerCircle size="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-1">
          {weekDays.map((wd, i) => {
            const isToday = wd.status === "current";
            const isLearned = wd.status === "learned";
            const isMilestoneDay = i === 6 || wd.day === "CN";

            return (
              <div
                key={i}
                className="flex flex-col items-center gap-1.5 relative cursor-default"
                title={
                  isMilestoneDay
                    ? "Mốc tuần: Học đủ 7 ngày nhận ngay +100 Vàng!"
                    : `${wd.day}: ${isLearned ? "Đã học" : isToday ? "Hôm nay" : "Chưa học"}`
                }
              >
                <span
                  className={`text-[11px] font-mono font-bold transition-colors ${
                    isToday
                      ? "text-amber-600 dark:text-amber-400 font-black"
                      : isLearned
                      ? "text-slate-800 dark:text-slate-200"
                      : isMilestoneDay
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-slate-500 dark:text-slate-400 font-semibold"
                  }`}
                >
                  {wd.day}
                </span>

                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors ${
                    isLearned
                      ? "bg-amber-500 text-white"
                      : isToday
                      ? "bg-amber-500 text-white ring-2 ring-amber-400/40"
                      : isMilestoneDay
                      ? "bg-amber-100/80 dark:bg-amber-950/45 border border-dashed border-amber-400/75 dark:border-amber-700"
                      : "bg-white/90 dark:bg-slate-800/80"
                  }`}
                >
                  {isLearned ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : isToday ? (
                    isMilestoneDay ? (
                      <Gift className="w-3.5 h-3.5 text-white" />
                    ) : (
                      <Flame className="w-3.5 h-3.5 fill-white stroke-none" />
                    )
                  ) : isMilestoneDay ? (
                    <Gift className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Checkin CTA + Direct 2-State Notification Toggle (Bật / Tắt thông báo) */}
      <div className="pt-1">
        {isLoadingCheckin ? (
          <div role="status" aria-label="Đang tải trạng thái điểm danh" className="flex items-center gap-2">
            <ShimmerBox className="h-9.5 sm:h-10.5 flex-1 rounded-xl bg-emerald-600/20 dark:bg-emerald-500/20" />
            <ShimmerBox className="h-9.5 sm:h-10.5 w-28 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70" />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {isCheckedInToday ? (
              <div className="flex-1 min-w-0 py-2 sm:py-2.5 px-3 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-default select-none">
                <CheckCircle2 className="w-4 h-4 stroke-[2.5] shrink-0" />
                <span className="truncate">Đã điểm danh hôm nay</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={isCheckingIn}
                className="flex-1 min-w-0 py-2 sm:py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer group/checkin disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                {isCheckingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white shrink-0" />
                ) : (
                  <CalendarCheck className="w-4 h-4 stroke-[2.2] text-white shrink-0 transition-transform group-hover/checkin:scale-105" />
                )}
                <span className="truncate">
                  {isCheckingIn ? "Đang điểm danh..." : "Điểm danh ngay"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleNotificationState}
              aria-pressed={notificationsEnabled}
              aria-label={notificationsEnabled ? "Tắt thông báo" : "Bật thông báo"}
              title={notificationsEnabled ? "Đang bật thông báo — bấm để tắt" : "Đang tắt thông báo — bấm để bật"}
              className={`shrink-0 py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                notificationsEnabled
                  ? "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  : "bg-slate-100/75 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500"
              }`}
            >
              {notificationsEnabled ? (
                <Bell className="w-4 h-4 stroke-[2.2] text-[#0059bb] dark:text-sky-400 shrink-0" />
              ) : (
                <BellOff className="w-4 h-4 stroke-[2.2] text-slate-400 dark:text-slate-500 shrink-0" />
              )}
              <span>{notificationsEnabled ? "Thông báo" : "Bật thông báo"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
