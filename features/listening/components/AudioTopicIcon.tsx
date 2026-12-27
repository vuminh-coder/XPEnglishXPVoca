"use client";

import React from "react";
import {
  MessagesSquare,
  ShoppingBag,
  Compass,
  Briefcase,
  TrendingUp,
  Cpu,
  HeartPulse,
  PackageCheck,
} from "lucide-react";
import {
  normalizeAudioSectionSlug,
  type AudioSectionSlug,
} from "@/features/listening/data/audioCatalogTaxonomy";

const AUDIO_TOPIC_ICON_MAP: Record<
  AudioSectionSlug,
  React.ComponentType<{ className?: string }>
> = {
  "daily-life-conversations": MessagesSquare,
  "shopping-home-services": ShoppingBag,
  "travel-hospitality": Compass,
  "workplace-hr-leadership": Briefcase,
  "finance-marketing-legal": TrendingUp,
  "tech-ai-software": Cpu,
  "health-energy-sustainability": HeartPulse,
  "toeic-logistics-supply-chain": PackageCheck,
};

export function AudioTopicIcon({
  slug,
  className = "w-4 h-4",
}: {
  slug: string;
  className?: string;
}) {
  const normalized = normalizeAudioSectionSlug(slug);
  const Icon = normalized ? AUDIO_TOPIC_ICON_MAP[normalized] : MessagesSquare;
  return <Icon className={className} aria-hidden="true" />;
}
