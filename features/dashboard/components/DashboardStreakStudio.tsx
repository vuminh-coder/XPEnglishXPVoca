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
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import { DashboardStreakStudioSkeleton } from "./skeletons/DashboardStreakStudioSkeleton";
import { useNotificationStore } from "@/stores/notificationStore";

export type StreakWeekDayStatus =
  | "checked_in"
  | "learned"
  | "current"
  | "missed"
  | "pending"
  | "unlearned";

interface DashboardStreakStudioProps {
  user: any;
  weekDays: {
    day: string;
    status: StreakWeekDayStatus;
    dateStr?: string;
  }[];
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
          // Safe fallback when browser permission prompt is blocked
        }
      }
      addToast({
        type: "success",
        title: "Đã bật thông báo",
        message: "Sẽ nhắc điểm danh & ôn tập hằng ngày.",
        duration: 2800,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Calm Header & Lightweight Streak Count */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-main">
            Điểm danh hằng ngày
          </h3>
          <p className="text-xs text-sub">
            Giữ nhịp học đều mỗi ngày trong tuần
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-amber-text shrink-0 tabular-nums">
          <Flame className="w-4 h-4 self-center shrink-0" aria-hidden="true" />
          {isLoadingCheckin ? (
            <ShimmerText className="h-6 w-7" />
          ) : (
            <span className="text-xl font-bold font-display">
              {user?.currentStreak ?? 0}
            </span>
          )}
          <span className="text-xs font-medium text-sub">ngày liên tiếp</span>
        </div>
      </div>

      {/* 7-Day Stepper + Check-in Action Row */}
      {isLoadingCheckin ? (
        <DashboardStreakStudioSkeleton withFrameChrome={false} />
      ) : (
        <div className="animate-section-reveal space-y-4">
          <div className="space-y-2.5 pt-0.5">
            <ul
              aria-label="Lịch điểm danh 7 ngày trong tuần"
              className="flex items-start justify-between gap-1 sm:gap-2 text-center"
            >
              {weekDays.map((wd, i) => {
                const isCheckedIn = wd.status === "checked_in";
                const isLearnedOnly = wd.status === "learned";
                const isTodayUnchecked = wd.status === "current";
                const isFuture = wd.status === "pending";
                const isMilestoneDay = i === 6 || wd.day === "CN";
                const stateText = isCheckedIn
                  ? "Đã điểm danh"
                  : isLearnedOnly
                  ? "Đã học"
                  : isTodayUnchecked
                  ? "Hôm nay"
                  : isFuture
                  ? "Sắp tới"
                  : "Chưa học";

                return (
                  <li
                    key={wd.dateStr || i}
                    className="flex flex-col items-center gap-1.5 relative cursor-default shrink-0"
                    title={
                      isMilestoneDay
                        ? "Mốc tuần: Học đủ 7 ngày nhận thêm 100 Vàng"
                        : `${wd.day}: ${stateText}`
                    }
                  >
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        isTodayUnchecked
                          ? "text-amber-text font-semibold"
                          : isCheckedIn
                          ? "text-emerald-text font-semibold"
                          : isLearnedOnly
                          ? "text-main"
                          : "text-sub"
                      }`}
                    >
                      {wd.day}
                    </span>

                    <div
                      role="img"
                      aria-label={`${wd.day}: ${stateText}`}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition-colors ${
                        isCheckedIn
                          ? "bg-emerald-tint border-[var(--color-success)] text-emerald-text"
                          : isLearnedOnly
                          ? "bg-amber-tint border-amber-accent text-amber-text"
                          : isTodayUnchecked
                          ? "bg-amber-tint border-amber-accent text-amber-text ring-2 ring-amber-tint"
                          : isFuture
                          ? "bg-canvas-subtle/50 border-dashed border-theme text-muted-theme"
                          : "bg-surface border-theme text-muted-theme"
                      }`}
                    >
                      {isCheckedIn ? (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                      ) : isLearnedOnly ? (
                        <span
                          data-testid={`streak-dot-${wd.day}`}
                          className="w-2.5 h-2.5 rounded-full bg-amber-accent"
                          aria-hidden="true"
                        />
                      ) : isTodayUnchecked ? (
                        isMilestoneDay ? (
                          <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        )
                      ) : isMilestoneDay ? (
                        <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Legend separating shape: Checkmark = Checked in, Dot = Learned */}
            <div className="space-y-1 text-center">
              <div className="flex items-center justify-center gap-4 text-[0.75rem] text-sub">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-text stroke-[2.5]" aria-hidden="true" />
                  <span>Đã điểm danh</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-accent inline-block" aria-hidden="true" />
                  <span>Đã học</span>
                </span>
              </div>
              <p className="text-xs text-sub">
                Mốc tuần Chủ nhật: học đủ 7 ngày nhận thêm{" "}
                <strong className="font-semibold text-amber-text">100 Vàng</strong>
              </p>
            </div>
          </div>

          {/* Pill Check-in Action + Direct Notification Switch */}
          <div className="pt-0.5">
            <div className="flex items-center gap-2">
              {isCheckedInToday ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="flex-1 min-w-0 h-10 px-4 rounded-full bg-emerald-tint border border-theme text-emerald-text font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 select-none cursor-default disabled:opacity-100"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Đã điểm danh</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={isCheckingIn}
                  className="flex-1 min-w-0 h-10 px-4 rounded-full bg-emerald-accent hover:bg-[var(--color-success-hover)] text-[var(--color-primary-contrast)] font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isCheckingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--color-primary-contrast)] shrink-0" aria-hidden="true" />
                  ) : (
                    <CalendarCheck className="w-4 h-4 text-[var(--color-primary-contrast)] shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {isCheckingIn ? "Đang điểm danh..." : "Điểm danh hôm nay"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleNotificationState}
                aria-pressed={notificationsEnabled}
                aria-label={notificationsEnabled ? "Tắt nhắc học" : "Bật nhắc học"}
                title={
                  notificationsEnabled
                    ? "Đang bật nhắc học. Bấm để tắt"
                    : "Bật nhắc học hằng ngày"
                }
                className="shrink-0 w-10 h-10 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong flex items-center justify-center transition-colors cursor-pointer"
              >
                {notificationsEnabled ? (
                  <Bell className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                ) : (
                  <BellOff className="w-4 h-4 text-muted-theme shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
