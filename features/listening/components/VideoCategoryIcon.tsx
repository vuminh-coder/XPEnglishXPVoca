"use client";

import React from "react";
import {
  Heart,
  Flame,
  Tv,
  Sparkles,
  Brain,
  Radio,
  MessagesSquare,
  GraduationCap,
  Target,
  Compass,
  Cpu,
  Globe2,
  Briefcase,
  TrendingUp,
  Music,
  UtensilsCrossed,
  Leaf,
  Coins,
  Film,
  Layers,
  LucideProps,
} from "lucide-react";

interface VideoCategoryIconProps {
  slug?: string | null;
  iconName?: string | null;
  isActive?: boolean;
  className?: string;
}

interface CategoryMeta {
  Icon: React.ComponentType<LucideProps>;
  colorClass: string;
}

const CATEGORY_ICON_MAP: Record<string, CategoryMeta> = {
  // Curated v2 Categories
  "daily-conversations": { Icon: MessagesSquare, colorClass: "text-brand-text" },
  "bbc-6-minute": { Icon: Radio, colorClass: "text-brand-text" },
  "ted-ed": { Icon: Brain, colorClass: "text-emerald-text" },
  "career-tech": { Icon: Briefcase, colorClass: "text-brand-text" },
  "cinema-shorts": { Icon: Film, colorClass: "text-crimson-text" },

  // Legacy Slugs (backward compatibility)
  "romance-cinema": { Icon: Heart, colorClass: "text-crimson-text" },
  "inspirational-life": { Icon: Flame, colorClass: "text-amber-text" },
  "classic-sitcoms": { Icon: Tv, colorClass: "text-brand-text" },
  "animation-pixar-disney": { Icon: Sparkles, colorClass: "text-brand-text" },
  "ielts-listening": { Icon: GraduationCap, colorClass: "text-brand-text" },
  "toeic-listening": { Icon: Target, colorClass: "text-amber-text" },
  kurzgesagt: { Icon: Compass, colorClass: "text-brand-text" },
  "science-tech": { Icon: Cpu, colorClass: "text-brand-text" },
  "stories-culture": { Icon: Globe2, colorClass: "text-amber-text" },
  "career-business": { Icon: Briefcase, colorClass: "text-sub" },
  "business-english": { Icon: TrendingUp, colorClass: "text-brand-text" },
  "music-english": { Icon: Music, colorClass: "text-crimson-text" },
  "food-dining": { Icon: UtensilsCrossed, colorClass: "text-amber-text" },
  "nature-planet": { Icon: Leaf, colorClass: "text-emerald-text" },
  "finance-wealth": { Icon: Coins, colorClass: "text-amber-text" },
  all: { Icon: Layers, colorClass: "text-muted-theme" },
};

const NAME_ICON_MAP: Record<string, CategoryMeta> = {
  Heart: { Icon: Heart, colorClass: "text-crimson-text" },
  Flame: { Icon: Flame, colorClass: "text-amber-text" },
  Tv: { Icon: Tv, colorClass: "text-brand-text" },
  Sparkles: { Icon: Sparkles, colorClass: "text-brand-text" },
  Brain: { Icon: Brain, colorClass: "text-emerald-text" },
  Radio: { Icon: Radio, colorClass: "text-brand-text" },
  MessagesSquare: { Icon: MessagesSquare, colorClass: "text-brand-text" },
  GraduationCap: { Icon: GraduationCap, colorClass: "text-brand-text" },
  Target: { Icon: Target, colorClass: "text-amber-text" },
  Compass: { Icon: Compass, colorClass: "text-brand-text" },
  Cpu: { Icon: Cpu, colorClass: "text-brand-text" },
  Globe2: { Icon: Globe2, colorClass: "text-amber-text" },
  Briefcase: { Icon: Briefcase, colorClass: "text-sub" },
  TrendingUp: { Icon: TrendingUp, colorClass: "text-brand-text" },
  Music: { Icon: Music, colorClass: "text-crimson-text" },
  UtensilsCrossed: { Icon: UtensilsCrossed, colorClass: "text-amber-text" },
  Leaf: { Icon: Leaf, colorClass: "text-emerald-text" },
  Coins: { Icon: Coins, colorClass: "text-amber-text" },
  Film: { Icon: Film, colorClass: "text-brand-text" },
  Layers: { Icon: Layers, colorClass: "text-muted-theme" },
};

export const VideoCategoryIcon: React.FC<VideoCategoryIconProps> = ({
  slug,
  iconName,
  isActive = false,
  className = "w-3.5 h-3.5 shrink-0",
}) => {
  // 1. Resolve by slug first
  let meta = slug ? CATEGORY_ICON_MAP[slug] : undefined;

  // 2. Resolve by iconName if slug not found
  if (!meta && iconName) {
    meta = NAME_ICON_MAP[iconName];
  }

  // 3. Fallback to default
  const { Icon, colorClass } = meta || {
    Icon: Film,
    colorClass: "text-muted-theme",
  };

  const finalColor = isActive ? "text-[var(--color-primary-contrast)]" : colorClass;

  return <Icon className={`${className} ${finalColor} stroke-[2] transition-colors`} />;
};

export default VideoCategoryIcon;
