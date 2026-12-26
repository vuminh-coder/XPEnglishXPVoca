"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Video, Headphones, ListOrdered } from "lucide-react";
import { HeaderPillContainer, HeaderPillItem } from "../AppTopHeader";

export interface VideoSuiteNavTabsProps {
  className?: string;
}

export function VideoSuiteNavTabs({ className }: VideoSuiteNavTabsProps) {
  const pathname = usePathname();

  const isMyVideoActive =
    pathname === "/myvideo" || pathname?.startsWith("/myvideo/");
  const isListeningSpeakingVideoActive =
    pathname === "/study/listening-speaking/video" ||
    pathname?.startsWith("/study/listening-speaking/video") ||
    pathname === "/study/dictation/video" ||
    pathname?.startsWith("/study/dictation/video") ||
    pathname === "/study/shadowing/video" ||
    pathname?.startsWith("/study/shadowing/video");
  const isVocabActive =
    pathname === "/vocabulary" ||
    pathname?.startsWith("/vocabulary/") ||
    pathname === "/study/practice" ||
    pathname?.startsWith("/study/practice/");

  return (
    <HeaderPillContainer className={className}>
      <HeaderPillItem
        active={isMyVideoActive}
        href="/myvideo"
        layoutId="videoSuiteNavActiveTab"
        icon={<Video className="w-3.5 h-3.5 text-brand-text" />}
        label="Video của tôi"
      />
      <HeaderPillItem
        active={isListeningSpeakingVideoActive}
        href="/study/listening-speaking/video"
        layoutId="videoSuiteNavActiveTab"
        icon={<Headphones className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />}
        label="Luyện Nghe – Nói"
      />
      <HeaderPillItem
        active={isVocabActive}
        href="/vocabulary"
        layoutId="videoSuiteNavActiveTab"
        icon={<ListOrdered className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />}
        label="Luyện Từ & Câu"
      />
    </HeaderPillContainer>
  );
}

export default VideoSuiteNavTabs;
