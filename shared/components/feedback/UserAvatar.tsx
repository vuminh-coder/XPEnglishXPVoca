'use client';

import React, { useEffect, useRef, useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import { formatCleanName } from "@/shared/utils/formatName";
export { formatCleanName };

export interface UserAvatarProps {
  avatar?: string | null;
  avatarUrl?: string | null;
  imageUrl?: string | null;
  emoji?: string | null;
  name?: string | null;
  size?: string;
  className?: string;
  loading?: boolean;
}

const AVATAR_BG_COLORS = [
  '#0059bb', // Royal Blue
  '#059669', // Emerald
  '#d97706', // Amber
  '#7c3aed', // Purple
  '#0284c7', // Sky Blue
  '#4f46e5', // Indigo
];

const GENERIC_PLACEHOLDER_NAMES = new Set([
  'Học viên XP Voca',
  'Learner',
  'Guest',
  'Khách',
  'Bạn',
  'XP',
]);

const isLegacyDefaultCharacterAsset = (src: string): boolean => {
  const normalized = src.trim().toLowerCase();
  return normalized.startsWith('/images/characters/');
};

const getAvatarBg = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_BG_COLORS.length;
  return AVATAR_BG_COLORS[index];
};

const getInitials = (name: string) => {
  if (!name) return 'XP';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const SIZE_MAP: Record<string, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
  xl: "w-14 h-14",
  "w-8.5 h-8.5": "w-[2.125rem] h-[2.125rem]",
  "w-8.5": "w-[2.125rem]",
  "h-8.5": "h-[2.125rem]",
};

/**
 * Universal Resilient User Avatar Component (Option 1 — Unboxed Editorial):
 * 1. Skeleton Shimmer while auth session or remote photo image is loading (`loading` or `!isLoaded`).
 * 2. Real photo image (`referrerPolicy="no-referrer"`, rejecting legacy cropped `minh.png` asset).
 * 3. Custom user-selected Emoji.
 * 4. Monogram Initials for personalized profiles, or minimal neutral User icon for unconfigured guests.
 */
export const UserAvatar = ({
  avatar,
  avatarUrl,
  imageUrl,
  emoji,
  name,
  size = "w-8 h-8",
  className = "",
  loading = false,
}: UserAvatarProps) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const candidate = avatar || avatarUrl || imageUrl;
  const rawSrc = typeof candidate === 'string' ? candidate.trim() : '';
  const isValidSrc =
    rawSrc.length > 0 &&
    rawSrc !== 'null' &&
    rawSrc !== 'undefined' &&
    !isLegacyDefaultCharacterAsset(rawSrc) &&
    (rawSrc.startsWith('http://') ||
      rawSrc.startsWith('https://') ||
      rawSrc.startsWith('/') ||
      rawSrc.startsWith('data:image/'));

  const isLoaded = isValidSrc && loadedSrc === rawSrc;
  const hasError = isValidSrc && erroredSrc === rawSrc;

  useEffect(() => {
    if (isValidSrc && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoadedSrc(rawSrc);
    }
  }, [isValidSrc, rawSrc]);

  const cleanName = formatCleanName(name || undefined);
  const sizeClass =
    SIZE_MAP[size] ||
    (size.includes("w-") || size.includes("h-") ? size : `w-8 h-8 ${size}`);

  // Tier 0: Session Loading Skeleton (before /api/auth/me completes)
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Đang tải ảnh đại diện"
        className={`${sizeClass} rounded-full bg-canvas-subtle animate-pulse shrink-0 aspect-square border border-theme ${className}`}
      />
    );
  }

  // Tier 1: Real Photo with Circular Skeleton Shimmer while downloading
  if (isValidSrc && !hasError) {
    return (
      <div
        className={`relative ${sizeClass} rounded-full shrink-0 aspect-square overflow-hidden border border-theme bg-canvas-subtle ${className}`}
      >
        {!isLoaded && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-canvas-subtle animate-pulse"
          />
        )}
        <img
          ref={imgRef}
          src={rawSrc}
          alt={cleanName}
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedSrc(rawSrc)}
          onError={() => setErroredSrc(rawSrc)}
          className={`w-full h-full object-cover object-center transition-opacity duration-200 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  const isGenericGuestName = !name || GENERIC_PLACEHOLDER_NAMES.has(cleanName);
  const normalizedEmoji = typeof emoji === 'string' ? emoji.trim() : '';
  const isLegacyGuestMascotEmoji =
    isGenericGuestName && (normalizedEmoji === '🦉' || normalizedEmoji === '🎓');

  // Tier 2: Explicitly selected Emoji (never render legacy guest mascot emoji for unauthenticated guests)
  if (normalizedEmoji.length > 0 && !isLegacyGuestMascotEmoji) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center font-bold text-xs select-none shrink-0 border border-slate-200/80 dark:border-white/10 aspect-square ${className}`}
        title={cleanName}
      >
        <span className="text-[1.05em] leading-none select-none">{normalizedEmoji}</span>
      </div>
    );
  }

  // Tier 3A: Generic Guest / Unpersonalized Profile -> Minimal Neutral User Silhouette
  if (isGenericGuestName) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center select-none shrink-0 aspect-square border border-slate-200/90 dark:border-slate-700 ${className}`}
        title={cleanName}
        aria-label={cleanName}
      >
        <UserIcon className="w-[52%] h-[52%] stroke-[1.9]" aria-hidden="true" />
      </div>
    );
  }

  // Tier 3B: Personalized Learner -> Crisp 60-30-10 Monogram Initials Badge
  const bgHex = getAvatarBg(cleanName);
  const initials = getInitials(cleanName);

  return (
    <div
      className={`${sizeClass} rounded-full flex items-center justify-center font-bold text-white uppercase select-none shrink-0 aspect-square border border-white/20 ${className}`}
      style={{ backgroundColor: bgHex }}
      title={cleanName}
    >
      <span className="text-[0.72em] font-sans font-black tracking-wider leading-none">
        {initials}
      </span>
    </div>
  );
};

export default UserAvatar;
