"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, Flame, Pencil, Sparkles, Target } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import type { User } from "@/shared/types";
import type { ProfileStudyGoalSummary } from "../../types";

interface ProfileHeroCardProps {
  user: User | null;
  level: number;
  totalXp: number;
  xpProgress: { current: number; total: number; percent: number };
  userTitle: string;
  selectedEmoji: string;
  equippedHat?: boolean;
  equippedCosmeticName?: string | null;
  equippedCosmeticEmoji?: string | null;
  studyGoal?: ProfileStudyGoalSummary | null;
  onEditClick: () => void;
}

const FRAME_BORDER_STYLES: Record<string, string> = {
  gold_frame: "ring-2 ring-amber-400 border-amber-300",
  cyber_frame: "ring-2 ring-cyan-400 border-cyan-300",
  royal_frame: "ring-2 ring-[var(--color-primary)] border-brand-subtle",
};

function getDisplayName(rawName?: string, fallbackUsername?: string): string {
  const source = rawName?.trim() || fallbackUsername?.trim() || "Học viên XP Voca";
  if (!source.includes("@")) return source;
  const prefix = source.split("@")[0];
  return prefix
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function ProfileHeroCard({
  user,
  level,
  totalXp,
  xpProgress,
  userTitle,
  selectedEmoji,
  equippedHat,
  equippedCosmeticName,
  studyGoal,
  onEditClick,
}: ProfileHeroCardProps) {
  const displayName = getDisplayName(user?.fullName, user?.username);
  const rawPhotoUrl = (user?.avatarUrl || user?.imageUrl || user?.avatar || "").trim();
  const avatarPhotoUrl =
    rawPhotoUrl && !rawPhotoUrl.toLowerCase().startsWith("/images/characters/") ? rawPhotoUrl : "";
  const activeEmoji = selectedEmoji || user?.avatarEmoji || "";
  const frameClass = user?.activeAvatarFrame
    ? FRAME_BORDER_STYLES[user.activeAvatarFrame] || "ring-2 ring-[var(--color-primary-ring)] border-brand-subtle"
    : "border-brand-subtle";

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isPhotoReady = Boolean(avatarPhotoUrl) && loadedUrl === avatarPhotoUrl;
  const hasPhotoError = Boolean(avatarPhotoUrl) && erroredUrl === avatarPhotoUrl;

  useEffect(() => {
    if (avatarPhotoUrl && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoadedUrl(avatarPhotoUrl);
    }
  }, [avatarPhotoUrl]);

  return (
    <section
      aria-label="Tổng quan hồ sơ cá nhân"
      className="pb-6 border-b border-theme"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Avatar & Identity */}
        <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
          <div
            className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-brand-tint border flex items-center justify-center overflow-hidden shrink-0 ${frameClass}`}
          >
            {avatarPhotoUrl && !hasPhotoError ? (
              <>
                {!isPhotoReady && (
                  <ShimmerBox
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[14px]"
                  />
                )}
                <img
                  ref={imgRef}
                  src={avatarPhotoUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onLoad={() => setLoadedUrl(avatarPhotoUrl)}
                  onError={() => setErroredUrl(avatarPhotoUrl)}
                  className={`w-full h-full object-cover rounded-[14px] transition-opacity duration-200 ${
                    isPhotoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              </>
            ) : activeEmoji ? (
              <span className="text-4xl select-none" aria-hidden="true">
                {activeEmoji}
              </span>
            ) : (
              <UserAvatar
                name={displayName}
                size="w-full h-full"
                className="rounded-2xl border-0 text-3xl"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h1 className="text-xl min-[375px]:text-2xl sm:text-3xl font-bold tracking-tight text-main break-words">
                {displayName}
              </h1>
              {user?.isPremium && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.6875rem] font-semibold bg-amber-100/90 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 shrink-0">
                  <Crown className="w-3 h-3" />
                  PRO
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
              {user?.username && (
                <span className="font-medium text-sub">
                  @{user.username}
                </span>
              )}
              <span className="text-muted-theme">·</span>
              <span className="font-semibold text-brand-text">
                Cấp {level} · {userTitle}
              </span>
              <span className="text-muted-theme">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5" />
                {user?.currentStreak ?? 0} ngày streak
              </span>
              {(equippedCosmeticName || equippedHat) && (
                <>
                  <span className="text-muted-theme">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-sub">
                    <Sparkles className="w-3.5 h-3.5 text-brand-text" />
                    {equippedCosmeticName || "Mũ Cử Nhân Cú Vàng"}
                  </span>
                </>
              )}
            </div>

            {/* Mobile-only uncrushed edit action */}
            <div className="sm:hidden pt-1">
              <button
                type="button"
                onClick={onEditClick}
                aria-label="Chỉnh sửa hồ sơ"
                className="min-h-[2.25rem] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-theme bg-surface text-xs font-semibold text-sub hover:border-brand hover:text-brand-text transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Chỉnh sửa hồ sơ
              </button>
            </div>

            <p className="text-sm text-sub line-clamp-2">
              {user?.bio || "Học tiếng Anh đều đặn mỗi ngày cùng XP English."}
            </p>

            {/* Study Goal & Onboarding Sync */}
            <div className="pt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {studyGoal ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-sub font-medium">
                    <Target className="w-3.5 h-3.5 text-brand-text" />
                    Lộ trình: <strong className="text-main">{studyGoal.targetExam}</strong>
                    {studyGoal.targetScore ? ` (Mục tiêu ${studyGoal.targetScore})` : ""}
                    {` · ${studyGoal.dailyMinutesTarget} phút/ngày`}
                  </span>
                  <Link
                    href="/onboarding"
                    className="inline-flex items-center gap-0.5 font-semibold text-brand-text hover:underline"
                  >
                    Điều chỉnh
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline"
                >
                  <Target className="w-3.5 h-3.5" />
                  Thiết lập mục tiêu học tập cá nhân
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Right: Clean Linear XP Level Progress */}
        <div className="lg:w-72 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-6 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-sub">
              Tiến độ Cấp {level + 1}
            </span>
            <span className="text-sm font-bold text-main tabular-nums">
              {totalXp.toLocaleString()} XP
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Tiến độ kinh nghiệm lên cấp"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(xpProgress.percent)}
            className="w-full h-2 rounded-full bg-canvas-subtle overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-300"
              style={{ width: `${Math.min(100, Math.max(0, xpProgress.percent))}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-sub tabular-nums">
            <span>
              {xpProgress.current.toLocaleString()} / {xpProgress.total.toLocaleString()} XP
            </span>
            <span className="font-semibold text-brand-text">
              {Math.round(xpProgress.percent)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
