"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, Pencil, Sparkles, Target } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import type { User } from "@/shared/types";
import type { ProfileStudyGoalSummary } from "../../types";
import { AvatarEmblemIcon, getAvatarEmblemMeta } from "../shared/AvatarEmblemIcon";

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
  isEditing?: boolean;
  onEditClick: () => void;
}

const FRAME_BORDER_STYLES: Record<string, string> = {
  gold_frame: "ring-2 ring-amber-accent border-amber-accent/60",
  cyber_frame: "ring-2 ring-brand border-brand-subtle",
  royal_frame: "ring-2 ring-brand border-brand-subtle",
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
  isEditing = false,
  onEditClick,
}: ProfileHeroCardProps) {
  const displayName = getDisplayName(user?.fullName, user?.username);
  const rawPhotoUrl = (user?.avatarUrl || user?.imageUrl || user?.avatar || "").trim();
  const avatarPhotoUrl =
    rawPhotoUrl && !rawPhotoUrl.toLowerCase().startsWith("/images/characters/") ? rawPhotoUrl : "";
  const rawEmoji = (selectedEmoji || user?.avatarEmoji || "").trim();
  const activeEmoji = rawEmoji === "🔥" || rawEmoji === "👤" ? "" : rawEmoji;
  const frameClass = user?.activeAvatarFrame
    ? FRAME_BORDER_STYLES[user.activeAvatarFrame] || "ring-2 ring-[var(--color-primary-ring)] border-brand-subtle"
    : "border-theme";

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isPhotoReady = Boolean(avatarPhotoUrl) && loadedUrl === avatarPhotoUrl;
  const hasPhotoError = Boolean(avatarPhotoUrl) && erroredUrl === avatarPhotoUrl;

  useEffect(() => {
    const img = imgRef.current;
    if (!avatarPhotoUrl || !img || !img.complete) return;
    if (img.naturalWidth > 0) {
      setLoadedUrl(avatarPhotoUrl);
    } else {
      setErroredUrl(avatarPhotoUrl);
    }
  }, [avatarPhotoUrl]);

  const activeCosmeticLabel = equippedCosmeticName || (equippedHat ? "Mũ Cử Nhân Cú Vàng" : null);

  return (
    <section aria-label="Tổng quan hồ sơ cá nhân" className="py-1">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
        {/* Left Block (Inside Vertical Divider |): Avatar, Identity (no @handle), and Right-Corner Edit CTA */}
        <div className="flex items-start justify-between gap-4 min-w-0 flex-1">
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
          <div
            className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand-tint border flex items-center justify-center overflow-hidden shrink-0 ${frameClass}`}
          >
            {avatarPhotoUrl && !hasPhotoError ? (
              <>
                {!isPhotoReady && (
                  <ShimmerBox aria-hidden="true" className="absolute inset-0 rounded-full" />
                )}
                <img
                  ref={imgRef}
                  src={avatarPhotoUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onLoad={() => setLoadedUrl(avatarPhotoUrl)}
                  onError={() => setErroredUrl(avatarPhotoUrl)}
                  className={`w-full h-full object-cover rounded-full transition-opacity duration-200 ${
                    isPhotoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              </>
            ) : activeEmoji ? (
              getAvatarEmblemMeta(activeEmoji) ? (
                <AvatarEmblemIcon
                  emoji={activeEmoji}
                  className="w-7 h-7 sm:w-8 sm:h-8 text-brand-text"
                />
              ) : (
                <span className="text-2xl sm:text-3xl select-none" aria-hidden="true">
                  {activeEmoji}
                </span>
              )
            ) : (
              <UserAvatar
                name={displayName}
                size="w-full h-full"
                className="border-0 text-xl sm:text-2xl"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-main break-words leading-snug">
                {displayName}
              </h2>
              {user?.isPremium && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-tint text-amber-text shrink-0">
                  <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                  PRO
                </span>
              )}
              {activeCosmeticLabel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-tint text-brand-text shrink-0">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {activeCosmeticLabel}
                </span>
              )}
            </div>

            {user?.bio && (
              <p className="text-sm text-sub line-clamp-1 max-w-2xl">{user.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {studyGoal ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-sub font-medium">
                    <Target className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
                    <span>
                      Lộ trình: <strong className="text-main">{studyGoal.targetExam}</strong>
                      {studyGoal.targetScore ? ` (${studyGoal.targetScore})` : ""}
                      {` · ${studyGoal.dailyMinutesTarget} phút/ngày`}
                    </span>
                  </span>
                  <Link
                    href="/onboarding"
                    className="inline-flex items-center gap-0.5 font-semibold text-brand-text hover:underline"
                  >
                    Điều chỉnh
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline"
                >
                  <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Thiết lập mục tiêu học tập
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
          </div>

          <button
            type="button"
            onClick={onEditClick}
            aria-label="Chỉnh sửa hồ sơ"
            aria-expanded={isEditing}
            className={`h-10 sm:h-9 px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              isEditing
                ? "border-brand bg-brand-tint text-brand-text"
                : "border-theme bg-transparent text-main hover:border-theme-strong hover:bg-surface-hover"
            }`}
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chỉnh sửa</span>
          </button>
        </div>

        {/* Right Block (After Vertical Divider |): Flat Hairline-Separated XP Progress */}
        <div className="lg:w-72 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-6 space-y-1.5 shrink-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-main">
              Cấp {level} · {userTitle}
            </span>
            <span className="text-sm font-bold text-brand-text tabular-nums">
              {totalXp.toLocaleString()} XP
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Tiến độ kinh nghiệm lên cấp"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(xpProgress.percent)}
            className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden"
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
