"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { BookOpen, Headphones, FileText, BookText } from "lucide-react";
import { HeaderPillContainer, HeaderPillItem } from "../AppTopHeader";

export interface StudySuiteNavTabsProps {
  className?: string;
  /** Retained for backward compatibility with existing callers */
  showPracticeTab?: boolean;
}

export function StudySuiteNavTabs({ className, showPracticeTab }: StudySuiteNavTabsProps) {
  void showPracticeTab;
  const pathname = usePathname();

  const isListeningSpeakingActive =
    pathname === "/study/listening-speaking" ||
    pathname?.startsWith("/study/listening-speaking/") ||
    pathname === "/study/dictation" ||
    pathname?.startsWith("/study/dictation/") ||
    pathname === "/study/shadowing" ||
    pathname?.startsWith("/study/shadowing/") ||
    pathname === "/study/listening" ||
    pathname?.startsWith("/study/listening/");
  const isReadingActive =
    pathname === "/study/reading" || pathname?.startsWith("/study/reading/");
  const isPracticeActive =
    pathname === "/vocabulary" ||
    pathname?.startsWith("/vocabulary/") ||
    pathname === "/study/practice" ||
    pathname?.startsWith("/study/practice/") ||
    pathname === "/study/word-link" ||
    pathname?.startsWith("/study/word-link/") ||
    pathname === "/study/sentence-builder" ||
    pathname?.startsWith("/study/sentence-builder/") ||
    pathname === "/study/match" ||
    pathname?.startsWith("/study/match/");
  const isExamActive =
    pathname === "/study/exam-prep" ||
    pathname?.startsWith("/study/exam-prep/") ||
    pathname?.startsWith("/study/exams");

  return (
    <HeaderPillContainer className={className}>
      <HeaderPillItem
        active={isListeningSpeakingActive}
        href="/study/listening-speaking/audio"
        layoutId="studySuiteNavActiveTab"
        icon={<Headphones className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />}
        label="Luyện Nghe – Nói"
      />
      <HeaderPillItem
        active={isReadingActive}
        href="/study/reading"
        layoutId="studySuiteNavActiveTab"
        icon={<BookText className="w-3.5 h-3.5 text-blue-500 dark:text-sky-400" />}
        label="Đọc hiểu"
      />
      <HeaderPillItem
        active={isPracticeActive}
        href="/vocabulary"
        layoutId="studySuiteNavActiveTab"
        icon={<BookOpen className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />}
        label="Luyện Từ & Câu"
      />
      <HeaderPillItem
        active={isExamActive}
        href="/study/exam-prep"
        layoutId="studySuiteNavActiveTab"
        icon={<FileText className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />}
        label="Thi thử đề"
      />
    </HeaderPillContainer>
  );
}

export default StudySuiteNavTabs;

