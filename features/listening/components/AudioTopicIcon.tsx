"use client";

import React from "react";
import {
  MessagesSquare,
  Compass,
  Briefcase,
  Cpu,
  Target,
} from "lucide-react";
import type { AudioSectionSlug } from "@/features/listening/data/audioCatalogTaxonomy";

const AUDIO_TOPIC_ICON_MAP: Record<
  AudioSectionSlug,
  React.ComponentType<{ className?: string }>
> = {
  "daily-life": MessagesSquare,
  "travel-culture": Compass,
  "business-career": Briefcase,
  "tech-academic": Cpu,
  toeic: Target,
};

export function AudioTopicIcon({
  slug,
  className = "w-4 h-4",
}: {
  slug: string;
  className?: string;
}) {
  const Icon =
    AUDIO_TOPIC_ICON_MAP[slug as AudioSectionSlug] ?? MessagesSquare;
  return <Icon className={className} aria-hidden="true" />;
}
