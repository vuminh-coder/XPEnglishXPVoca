"use client";

import React from "react";
import {
  BookOpen,
  Compass,
  Crown,
  GraduationCap,
  Rocket,
  Shield,
  Target,
  User as UserIcon,
  Zap,
} from "lucide-react";
import type { AVAILABLE_EMOJIS } from "../../services/achievementCatalog";

export type PresetAvatarKey = (typeof AVAILABLE_EMOJIS)[number];

export interface AvatarEmblemMeta {
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

export const AVATAR_EMBLEM_META: Record<PresetAvatarKey, AvatarEmblemMeta> = {
  "🦉": { label: "Tri thức", Icon: BookOpen },
  "🎓": { label: "Học giả", Icon: GraduationCap },
  "🦊": { label: "Nhanh nhạy", Icon: Compass },
  "🦁": { label: "Bản lĩnh", Icon: Shield },
  "🚀": { label: "Tăng tốc", Icon: Rocket },
  "👑": { label: "Quán quân", Icon: Crown },
  "⚡": { label: "Bứt phá", Icon: Zap },
  "🎯": { label: "Mục tiêu", Icon: Target },
};

export function getAvatarEmblemMeta(key: string): AvatarEmblemMeta | null {
  return (AVATAR_EMBLEM_META as Record<string, AvatarEmblemMeta | undefined>)[key] ?? null;
}

interface AvatarEmblemIconProps {
  emoji: string;
  className?: string;
}

export function AvatarEmblemIcon({
  emoji,
  className = "w-4 h-4",
}: AvatarEmblemIconProps) {
  const meta = getAvatarEmblemMeta(emoji);
  const Icon = meta?.Icon ?? UserIcon;
  return <Icon className={className} aria-hidden />;
}
