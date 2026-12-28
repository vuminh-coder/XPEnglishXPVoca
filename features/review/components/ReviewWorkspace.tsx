"use client";

import React, { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  CalendarDays,
  CalendarClock,
  ArrowRight,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Volume2,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Crown,
  Sparkles,
  CheckCircle2,
  Check,
  Target,
  Flame,
  BookOpen,
  RotateCcw,
  X,
  Lightbulb,
  BarChart3,
  AlertTriangle,
} from "lucide-react";

import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { safeSpeakText, stopTTS } from "@/shared/utils/mobileAudio";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { VocabSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper, MotionItem } from "@/shared/components/feedback/PageEntranceAnimation";
import { ReviewSkeleton, ReviewWordCardsSkeleton } from "@/features/review";
import { topDown } from "@/shared/lib/topDown";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { getBasicVocabularyById } from "@/features/vocabulary/data/basicVocabularies";
import { getAdvancedVocabularyById } from "@/features/vocabulary/data/advancedVocabularies";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import {
  getOverdueDaysCount,
  getVocabDueDateVn,
  isVocabDueForReview,
  isVocabScheduledForDate,
} from "@/shared/utils/sm2";

const VIETNAMESE_LONG_WEEKDAYS = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];

const SRS_REVIEW_BUTTONS = [
  {
    quality: 0,
    label: "Quên",
    style:
      "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25 hover:bg-rose-600 hover:text-white",
  },
  {
    quality: 2,
    label: "Khó",
    style:
      "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25 hover:bg-amber-600 hover:text-white",
  },
  {
    quality: 4,
    label: "Tốt",
    style:
      "bg-brand-tint text-brand-text border-brand-subtle hover:bg-brand hover:text-white",
  },
  {
    quality: 5,
    label: "Dễ",
    style:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-600 hover:text-white",
  },
] as const;

// POS Semantic Color-Coding Helper (Quy tắc phối màu 60-30-10 & Semantic Accents)
function getPosBadge(pos?: string) {
  if (!pos) return null;
  const p = pos.toLowerCase().trim();
  if (p.includes("noun") || p === "n" || p === "n.") {
    return { label: "n.", color: "bg-brand-tint text-brand-text border-brand-subtle" };
  }
  if (p.includes("verb") || p === "v" || p === "v.") {
    return { label: "v.", color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20" };
  }
  if (p.includes("adj") || p === "a" || p === "a.") {
    return { label: "adj.", color: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20" };
  }
  if (p.includes("adv")) {
    return { label: "adv.", color: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20" };
  }
  if (p.includes("phrase") || p.includes("phr") || p.includes("idiom")) {
    return { label: "phr.", color: "bg-brand-tint text-brand-text border-brand-subtle" };
  }
  if (p.includes("interjection") || p.includes("interj") || p.includes("exclamation")) {
    return { label: "interj.", color: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20" };
  }
  if (p.includes("prep") || p.includes("conj") || p.includes("pron")) {
    return {
      label: p.includes("prep") ? "prep." : p.includes("conj") ? "conj." : "pron.",
      color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
    };
  }
  return {
    label: p.length > 7 ? `${p.slice(0, 6)}.` : p,
    color: "bg-canvas-subtle text-sub border-theme",
  };
}

export function ReviewWorkspace() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [playingAudioText, setPlayingAudioText] = useState<string | null>(null);
  const [submittingWordId, setSubmittingWordId] = useState<string | null>(null);
  const [srsLiveStatus, setSrsLiveStatus] = useState<string>("");
  const {
    learned,
    isVocabLoading,
    hasClientHydrated,
    vocabOwnerUserId,
    vocabSyncError,
    clearVocabSyncError,
    loadLearnedWords,
    markClientHydrated,
    hydrateVocabSessionCache,
    toggleFavorite,
    submitReview,
  } = useVocabularyStore();
  const user = useUserStore((s) => s.user);
  const isCheckingSession = useUserStore((s) =>
    Boolean((s as { isCheckingSession?: boolean })?.isCheckingSession)
  );
  const hasCheckedSessionFlag = useUserStore(
    (s) => (s as { hasCheckedSession?: boolean })?.hasCheckedSession
  );
  const hasCheckedSession = Boolean(hasCheckedSessionFlag);
  const isAuthenticatedUser = isAuthenticatedStorageUser(user?.id);
  const isAuthPending =
    !isAuthenticatedUser &&
    user == null &&
    (hasCheckedSessionFlag === false || (isCheckingSession && !hasCheckedSession));
  const { addToast } = useNotificationStore();

  const setReviewFilter = useVocabularyCatalogStore((s) => s.setReviewFilter);

  // Frame 0 Synchronous Cache Probes for Calendar Months and Selected Date
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const saved = useVocabularyCatalogStore.getState().reviewFilters.currentMonthYear;
    if (saved && typeof saved.year === "number" && typeof saved.month === "number") {
      return new Date(saved.year, saved.month, 1);
    }
    return new Date();
  });

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const savedStr = useVocabularyCatalogStore.getState().reviewFilters.selectedDateStr;
    if (savedStr) {
      const parsed = new Date(`${savedStr}T12:00:00+07:00`);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  });

  // Frame 0 Synchronous Search & Filter state retention
  const [searchTerm, setSearchTerm] = useState<string>(
    () => useVocabularyCatalogStore.getState().reviewFilters.searchTerm || ""
  );
  const [selectedPos, setSelectedPos] = useState<string>(
    () => useVocabularyCatalogStore.getState().reviewFilters.selectedPos || "all"
  );
  const [selectedProficiency, setSelectedProficiency] = useState<string>(
    () => useVocabularyCatalogStore.getState().reviewFilters.selectedProficiency || "all"
  );
  const [selectedBookmark, setSelectedBookmark] = useState<string>(
    () => useVocabularyCatalogStore.getState().reviewFilters.selectedBookmark || "all"
  );
  const [expandedWordId, setExpandedWordId] = useState<string | null>(
    () => useVocabularyCatalogStore.getState().reviewFilters.expandedWordId || null
  );

  // Telemetry: Track vocabulary study time while on review page
  useStudyTimeTracker("vocab", { activeCondition: isMounted });

  // Load learned words consistently with 7-rule SWR & auth pending gate (VR-03)
  useEffect(() => {
    markClientHydrated();
    if (isAuthPending) return;
    if (user?.id) {
      hydrateVocabSessionCache(user.id);
    }
    loadLearnedWords(user?.id || "local_user");
  }, [isAuthPending, user?.id, markClientHydrated, hydrateVocabSessionCache, loadLearnedWords]);

  // Clean TTS on unmount
  useEffect(() => {
    return () => {
      stopTTS();
    };
  }, []);

  const formatVnDate = (d: Date) => getLocalDateString(d);

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      setReviewFilter({ currentMonthYear: { year: next.getFullYear(), month: next.getMonth() } });
      return next;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      setReviewFilter({ currentMonthYear: { year: next.getFullYear(), month: next.getMonth() } });
      return next;
    });
  };

  const handleJumpToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
    setReviewFilter({
      currentMonthYear: { year: today.getFullYear(), month: today.getMonth() },
      selectedDateStr: formatVnDate(today),
    });
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setReviewFilter({ selectedDateStr: formatVnDate(date) });
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setReviewFilter({ searchTerm: term });
  };

  const handlePosChange = (pos: string) => {
    setSelectedPos(pos);
    setReviewFilter({ selectedPos: pos });
  };

  const handleProficiencyChange = (prof: string) => {
    setSelectedProficiency(prof);
    setReviewFilter({ selectedProficiency: prof });
  };

  const handleBookmarkChange = (bookmark: string) => {
    setSelectedBookmark(bookmark);
    setReviewFilter({ selectedBookmark: bookmark });
  };

  const monthYearTitle = `Tháng ${currentMonth.getMonth() + 1}, ${currentMonth.getFullYear()}`;

  // Generate calendar grid dates
  const calendarCells = useMemo(() => {
    const cells: Date[] = [];
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);

    // Convert getDay() [0:Sun, 1:Mon... 6:Sat] to Monday-start index [0:Mon, 1:Tue... 6:Sun]
    let startDayIdx = firstDayOfMonth.getDay() - 1;
    if (startDayIdx === -1) startDayIdx = 6;

    const totalDaysInMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0
    ).getDate();

    const prevMonthYear =
      currentMonth.getMonth() === 0 ? currentMonth.getFullYear() - 1 : currentMonth.getFullYear();
    const prevMonth = currentMonth.getMonth() === 0 ? 11 : currentMonth.getMonth() - 1;
    const totalDaysInPrevMonth = new Date(prevMonthYear, prevMonth + 1, 0).getDate();

    for (let i = startDayIdx - 1; i >= 0; i--) {
      cells.push(new Date(prevMonthYear, prevMonth, totalDaysInPrevMonth - i));
    }

    for (let i = 1; i <= totalDaysInMonth; i++) {
      cells.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
    }

    const neededCells = Math.ceil(cells.length / 7) * 7;
    const targetTotal = Math.max(35, neededCells);
    const remainingCells = targetTotal - cells.length;
    const nextMonthYear =
      currentMonth.getMonth() === 11 ? currentMonth.getFullYear() + 1 : currentMonth.getFullYear();
    const nextMonth = currentMonth.getMonth() === 11 ? 0 : currentMonth.getMonth() + 1;
    for (let i = 1; i <= remainingCells; i++) {
      cells.push(new Date(nextMonthYear, nextMonth, i));
    }

    return cells;
  }, [currentMonth]);

  const nowDate = useMemo(() => new Date(), []);
  const todayVnStr = formatVnDate(nowDate);

  // Unified +07:00 due count per calendar cell (Today cell includes overdue cards!) (VR-04)
  const getDueCountForDate = (date: Date) => {
    return learned.filter((l) => isVocabScheduledForDate(l, date, nowDate)).length;
  };

  // Check if a date has completed reviews
  const isDateCompleted = (date: Date) => {
    const dateStr = formatVnDate(date);
    const hasPracticed = learned.some(
      (l) => l.lastPracticed && getVocabDueDateVn(l.lastPracticed) === dateStr
    );
    const dueCount = getDueCountForDate(date);
    return hasPracticed && dueCount === 0;
  };

  // Words due today INCLUDING overdue words (consistent 100% with /myvocab) (VR-04)
  const { todayDueCount, overdueDueCount } = useMemo(() => {
    let totalDue = 0;
    let overdue = 0;
    for (const l of learned) {
      if (isVocabDueForReview(l, nowDate)) {
        totalDue++;
        if (getOverdueDaysCount(l.nextReview, nowDate) > 0) {
          overdue++;
        }
      }
    }
    return { todayDueCount: totalDue, overdueDueCount: overdue };
  }, [learned, nowDate]);

  // Unified favorite / bookmark set directly from UserVocabulary.isFavorite (VR-04)
  const bookmarkedIds = useMemo(() => {
    return new Set(learned.filter((l) => Boolean(l.isFavorite)).map((l) => l.vocabId));
  }, [learned]);

  // Get full vocab list scheduled on selectedDate (Today merges overdue + today due) (VR-04)
  const rawSelectedDateVocabs = useMemo(() => {
    const dueItemsForSelected = learned.filter((l) =>
      isVocabScheduledForDate(l, selectedDate, nowDate)
    );

    return dueItemsForSelected.map((v) => {
      const fallback = !v.word
        ? getBasicVocabularyById(v.vocabId) || getAdvancedVocabularyById(v.vocabId)
        : null;
      const rawProf = v.proficiency ?? 0;
      const normalizedProf =
        rawProf > 5 ? Math.min(5, Math.max(1, Math.round(rawProf / 20))) : Math.max(0, rawProf);
      return {
        id: v.vocabId,
        word: v.word || fallback?.word || "",
        phonetic: v.phonetic || fallback?.phonetic || "",
        definition: v.definition || fallback?.definition || "",
        definitionVn: v.definitionVn || fallback?.definitionVn || "",
        pos: v.pos || fallback?.pos || "",
        difficulty: v.difficulty || fallback?.difficulty || 1,
        frequency: v.frequency || fallback?.frequency || 1,
        themeId: v.themeId || fallback?.themeId || "",
        examples: v.examples || fallback?.examples || [],
        synonyms: v.synonyms || fallback?.synonyms || [],
        antonyms: v.antonyms || fallback?.antonyms || [],
        proficiency: normalizedProf,
        nextReview: v.nextReview,
        overdueDays: normalizedProf < 5 ? getOverdueDaysCount(v.nextReview, nowDate) : 0,
      };
    });
  }, [selectedDate, learned, nowDate]);

  // Apply search and filter criteria to vocabulary list
  const selectedDateVocabs = useMemo(() => {
    return rawSelectedDateVocabs.filter((v) => {
      const matchesSearch =
        !searchTerm.trim() ||
        v.word.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        v.definitionVn.toLowerCase().includes(searchTerm.trim().toLowerCase());

      const matchesPos = selectedPos === "all" || v.pos.toLowerCase() === selectedPos.toLowerCase();

      let matchesProficiency = true;
      if (selectedProficiency === "due_group") {
        matchesProficiency = (v.proficiency ?? 0) <= 3;
      } else if (selectedProficiency === "mastered_group") {
        matchesProficiency = v.proficiency >= 4 && v.proficiency <= 5;
      } else if (selectedProficiency !== "all") {
        const targetLvl = parseInt(selectedProficiency, 10);
        if (targetLvl === 1) {
          matchesProficiency = (v.proficiency ?? 0) <= 1;
        } else {
          matchesProficiency = v.proficiency === targetLvl;
        }
      }

      const matchesBookmark = selectedBookmark === "all" || bookmarkedIds.has(v.id);
      return matchesSearch && matchesPos && matchesProficiency && matchesBookmark;
    });
  }, [
    rawSelectedDateVocabs,
    searchTerm,
    selectedPos,
    selectedProficiency,
    selectedBookmark,
    bookmarkedIds,
  ]);

  const selectedDateDueCount = useMemo(() => {
    return rawSelectedDateVocabs.filter((v) => (v.proficiency ?? 0) <= 3).length;
  }, [rawSelectedDateVocabs]);

  const selectedDateMasteredCount = useMemo(() => {
    return rawSelectedDateVocabs.filter((v) => (v.proficiency ?? 0) >= 4).length;
  }, [rawSelectedDateVocabs]);

  const selectedDateBookmarkedCount = useMemo(() => {
    return rawSelectedDateVocabs.filter((v) => bookmarkedIds.has(v.id)).length;
  }, [rawSelectedDateVocabs, bookmarkedIds]);

  // Spaced Repetition Analytics calculations
  const retentionRate = useMemo(() => {
    if (learned.length === 0) return 100;
    const goodWords = learned.filter((l) => (l.proficiency || 0) >= 3).length;
    return Math.round((goodWords / learned.length) * 100);
  }, [learned]);

  const masteredCount = useMemo(() => {
    return learned.filter((l) => l.proficiency === 5).length;
  }, [learned]);

  const strongRetentionCount = useMemo(() => {
    return learned.filter((l) => (l.proficiency || 0) >= 4).length;
  }, [learned]);

  const needsReinforceCount = useMemo(() => {
    return learned.filter((l) => (l.proficiency || 0) < 4).length;
  }, [learned]);

  const proficiencyDistribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    learned.forEach((l) => {
      const p = Math.max(1, Math.min(5, l.proficiency || 0));
      dist[p - 1]++;
    });
    return dist;
  }, [learned]);

  // Find the next upcoming date that has due words (+07:00)
  const nextUpcomingDue = useMemo(() => {
    const sorted = [...learned]
      .filter((l) => {
        const dueVn = getVocabDueDateVn(l.nextReview);
        return Boolean(dueVn && dueVn >= todayVnStr);
      })
      .sort((a, b) => new Date(a.nextReview!).getTime() - new Date(b.nextReview!).getTime());
    if (sorted.length > 0 && sorted[0].nextReview) {
      const dueVn = getVocabDueDateVn(sorted[0].nextReview);
      if (dueVn) {
        const [, mm, dd] = dueVn.split("-");
        return `${Number(dd)} tháng ${Number(mm)}`;
      }
    }
    return null;
  }, [learned, todayVnStr]);

  const handleSpeak = (text: string, identifier: string) => {
    if (!text) return;
    setPlayingAudioText(identifier);
    safeSpeakText(text, {
      rate: 0.95,
      onEnd: () => setPlayingAudioText(null),
      onError: () => setPlayingAudioText(null),
    });
  };

  // Unified Bookmark -> syncs directly to UserVocabulary.isFavorite via useVocabularyStore (VR-04)
  const handleToggleBookmark = (wordId: string) => {
    const wasFavorite = bookmarkedIds.has(wordId);
    toggleFavorite(wordId);
    setSrsLiveStatus(
      !wasFavorite
        ? "Đã lưu từ vựng vào mục Yêu thích / Ghi nhớ."
        : "Đã bỏ từ vựng khỏi danh sách ghi nhớ."
    );
    addToast({
      type: !wasFavorite ? "success" : "info",
      title: !wasFavorite ? "Đã lưu ghi nhớ" : "Đã bỏ ghi nhớ",
      message: !wasFavorite
        ? "Đã thêm vào mục Ghi nhớ."
        : "Đã gỡ khỏi mục Ghi nhớ.",
    });
  };

  // Direct SM-2 SRS review rating from /review card (VR-01)
  const handleQuickSrsGrade = async (wordId: string, wordLabel: string, quality: number) => {
    if (submittingWordId === wordId) return;
    setSubmittingWordId(wordId);
    try {
      const ok = await submitReview(wordId, quality);
      if (!ok) {
        setSrsLiveStatus(`Chưa lưu được đánh giá SRS cho từ ${wordLabel || wordId}.`);
        addToast({
          type: "error",
          title: "Chưa lưu được đánh giá SRS",
          message: "Máy chủ tạm bận, vui lòng thử lại.",
        });
        return;
      }
      setSrsLiveStatus(
        quality >= 3
          ? `Đã cập nhật lịch SM-2 cho từ ${wordLabel || wordId}.`
          : `Đã đặt lại chu kỳ ôn cho từ ${wordLabel || wordId}.`
      );
      addToast({
        type: quality >= 3 ? "success" : "info",
        title: quality >= 3 ? "Đã cập nhật lịch SM-2" : "Đã đặt lại chu kỳ ôn",
        message:
          quality >= 3
            ? `"${wordLabel || wordId}" đã lên lịch ôn mới.`
            : `"${wordLabel || wordId}" sẽ ôn lại ngày mai.`,
      });
    } finally {
      setSubmittingWordId(null);
    }
  };

  // Selected date formatted text
  const selectedDateFormatted = `${VIETNAMESE_LONG_WEEKDAYS[selectedDate.getDay()]}, ${selectedDate.getDate()} tháng ${selectedDate.getMonth() + 1}, ${selectedDate.getFullYear()}`;
  const selectedDateQueryStr = formatVnDate(selectedDate);

  const toggleExpandWord = (wordId: string) => {
    setExpandedWordId((prev) => {
      const nextId = prev === wordId ? null : wordId;
      setReviewFilter({ expandedWordId: nextId });
      return nextId;
    });
  };

  // Distinct POS values in the selected list
  const uniquePosList = useMemo(() => {
    const set = new Set<string>();
    rawSelectedDateVocabs.forEach((v) => {
      if (v.pos) set.add(v.pos.trim().toLowerCase());
    });
    return Array.from(set);
  }, [rawSelectedDateVocabs]);

  const hasLearnedData = learned && learned.length > 0;
  const showReviewInlinePending =
    !vocabSyncError &&
    !hasLearnedData &&
    (isAuthPending ||
      !hasClientHydrated ||
      isVocabLoading ||
      (isAuthenticatedUser && vocabOwnerUserId !== user?.id));
  const reviewStageLoading = topDown([showReviewInlinePending, showReviewInlinePending]);
  const showWordSectionSkeleton = reviewStageLoading(1);
  const showWordSectionColdError =
    !isAuthPending && !isVocabLoading && Boolean(vocabSyncError) && !hasLearnedData;

  if (!isMounted && !hasLearnedData) {
    return <ReviewSkeleton />;
  }

  const isFilterActive =
    searchTerm.trim() !== "" ||
    selectedPos !== "all" ||
    selectedProficiency !== "all" ||
    selectedBookmark !== "all";

  const resetAllFilters = () => {
    setSearchTerm("");
    setSelectedPos("all");
    setSelectedProficiency("all");
    setSelectedBookmark("all");
    setReviewFilter({
      searchTerm: "",
      selectedPos: "all",
      selectedProficiency: "all",
      selectedBookmark: "all",
    });
  };

  return (
    <div
      className="w-full min-h-screen overflow-x-clip bg-canvas flex flex-col font-sans select-none pb-28 md:pb-12 text-main antialiased"
      suppressHydrationWarning
    >
      {/* ─── 0. UNIVERSAL APP TOP HEADER (56px Baseline) ─── */}
      <AppTopHeader
        rightDesktopContent={
          <div className="flex items-center gap-2">
            <Link
              href="/vocabulary?mode=review"
              className="h-9 px-3.5 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 font-display"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 stroke-[2] fill-amber-300" />
              <span>Bắt Đầu Ôn Tập</span>
            </Link>
          </div>
        }
      >
        <VocabSuiteNavTabs />
      </AppTopHeader>

      {/* ─── MAIN CANVAS CONTAINER WITH PAGE ENTRANCE WRAPPER ─── */}
      <PageEntranceWrapper className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-3 sm:py-4 space-y-4">
        <div className="sr-only" aria-live="polite" role="status">
          {srsLiveStatus}
        </div>
        {/* Sync Error Alert Banner (VR-05 / VR2-06) */}
        {vocabSyncError && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate">{vocabSyncError}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearVocabSyncError();
                  useVocabularyStore.getState().invalidateVocabCache();
                  loadLearnedWords(user?.id || "local_user", { forceRefresh: true });
                }}
                className="px-2.5 py-1 rounded-lg bg-surface border border-theme text-main hover:bg-surface-hover cursor-pointer"
              >
                Thử lại
              </button>
              <button
                type="button"
                onClick={clearVocabSyncError}
                aria-label="Đóng thông báo lỗi đồng bộ"
                className="p-1 rounded-lg hover:bg-surface-hover cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ─── 1. SLIM SUMMARY & STATUS ROW ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-tint text-brand-text border border-brand-subtle flex items-center justify-center shrink-0 shadow-2xs">
              <CalendarClock className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-main font-display">
                Phòng Ôn Tập Ngắt Quãng • Spaced Repetition SRS
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border hidden sm:inline-flex lg:hidden ${
                  todayDueCount > 0
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20"
                    : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                }`}
              >
                {todayDueCount > 0
                  ? overdueDueCount > 0
                    ? `Hôm nay: ${todayDueCount} từ (${overdueDueCount} quá hạn)`
                    : `Hôm nay: ${todayDueCount} từ cần ôn`
                  : "Hôm nay: Đã hoàn tất 100%"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto text-xs bg-surface border-[1.5px] border-theme px-3 py-1.5 rounded-xl shadow-2xs">
            <span className="text-sub font-medium">Tỷ lệ nhớ:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {retentionRate}%
            </span>
            <div className="w-16 sm:w-20 h-2 bg-canvas-subtle rounded-full overflow-hidden border border-theme">
              <div
                className="h-full bg-gradient-to-r from-[var(--xp-brand)] to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${retentionRate}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-sub hidden sm:inline">
              ({masteredCount}/{learned.length} từ làm chủ)
            </span>
          </div>
        </div>

        {/* ─── 2. MAIN BENTO GRID: CALENDAR (7) & PROFICIENCY DISTRIBUTION (5) ─── */}
        <MotionItem className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {/* Left: Interactive SM-2 Calendar (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border-[1.5px] border-theme shadow-2xs space-y-3 h-full flex flex-col justify-between">
              <div>
                {/* Calendar Header with Quick Jump */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-theme">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center border border-brand-subtle shadow-2xs shrink-0">
                      <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base lg:text-lg font-bold text-main tracking-tight capitalize font-display">
                        {monthYearTitle}
                      </h2>
                      <p className="text-xs text-sub font-medium">
                        Chu kỳ lặp lại ngắt quãng SuperMemo SM-2
                      </p>
                    </div>
                  </div>

                  {/* Controls: "Hôm nay" & Prev/Next chevrons */}
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
                    <button
                      type="button"
                      onClick={handleJumpToToday}
                      className="h-8 px-2.5 sm:px-3 text-xs font-bold text-main hover:text-brand-text bg-canvas-subtle hover:bg-brand-tint border border-theme rounded-xl cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-2xs shrink-0"
                    >
                      <CalendarDays className="w-3.5 h-3.5 stroke-[2]" /> Hôm nay
                    </button>

                    <div className="flex items-center gap-1 border border-theme rounded-xl p-0.5 bg-canvas-subtle shadow-2xs shrink-0">
                      <button
                        type="button"
                        className="h-7 w-7 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-all active:scale-95"
                        onClick={handlePrevMonth}
                        aria-label="Tháng trước"
                      >
                        <ChevronLeft className="w-4 h-4 stroke-[2]" />
                      </button>
                      <button
                        type="button"
                        className="h-7 w-7 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-all active:scale-95"
                        onClick={handleNextMonth}
                        aria-label="Tháng sau"
                      >
                        <ChevronRight className="w-4 h-4 stroke-[2]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Days of week Header */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center shrink-0 pt-2 pb-1">
                  {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
                    <div
                      key={d}
                      className="text-[0.65625rem] sm:text-[0.6875rem] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-display"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid Cells (Accessible native <button> elements — VR-07) */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
                  {calendarCells.map((cellDate, idx) => {
                    const isCurrentMonth = cellDate.getMonth() === currentMonth.getMonth();
                    const cellVnStr = formatVnDate(cellDate);
                    const isToday = cellVnStr === todayVnStr;
                    const isSelected = cellVnStr === selectedDateQueryStr;
                    const dueCount = getDueCountForDate(cellDate);
                    const isCompleted = isDateCompleted(cellDate);

                    let cellClass =
                      "h-11 sm:h-12 w-full rounded-xl flex flex-col items-center justify-between py-1.5 px-0.5 text-xs font-bold relative select-none cursor-pointer transition-all duration-150 border focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-primary)] ";

                    if (isSelected) {
                      cellClass +=
                        "bg-brand text-white border-brand shadow-md scale-[1.03] z-10 font-black";
                    } else if (isToday) {
                      cellClass +=
                        "bg-brand-tint text-brand-text border-2 border-brand ring-2 ring-[var(--color-primary-ring)] font-black";
                    } else if (isCompleted) {
                      cellClass +=
                        "border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/50";
                    } else if (isCurrentMonth) {
                      cellClass +=
                        "border-theme text-main hover:bg-surface-hover shadow-2xs";
                    } else {
                      cellClass +=
                        "border-theme/50 text-muted-theme opacity-40 hover:bg-surface-hover";
                    }

                    return (
                      <button
                        key={`${cellVnStr}-${idx}`}
                        type="button"
                        onClick={() => handleSelectDate(cellDate)}
                        aria-pressed={isSelected}
                        aria-label={`Ngày ${cellDate.getDate()} tháng ${cellDate.getMonth() + 1}${dueCount > 0 ? `, có ${dueCount} từ cần ôn` : ""}`}
                        className={cellClass}
                      >
                        {/* Zone 1: Fixed Baseline Date Number */}
                        <span className="font-mono text-xs sm:text-[0.8125rem] tabular-nums leading-none font-bold">
                          {cellDate.getDate()}
                        </span>

                        {/* Zone 2: Status Indicator Slot */}
                        <span className="h-3.5 flex items-center justify-center w-full">
                          {dueCount > 0 ? (
                            <span
                              className={`px-1.5 h-3.5 min-w-3.5 rounded-full flex items-center justify-center text-[0.5rem] sm:text-[0.5625rem] font-black leading-none shadow-2xs font-mono ${
                                isSelected
                                  ? "bg-white/20 dark:bg-white/20 text-white border border-white/40 backdrop-blur-xs"
                                  : "bg-amber-500 text-white"
                              }`}
                            >
                              {dueCount}
                            </span>
                          ) : isCompleted ? (
                            <span
                              className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                                isSelected ? "text-white" : "text-emerald-500"
                              }`}
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full opacity-0" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calendar Legend */}
              <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2 pt-3 border-t border-theme text-[0.65625rem] sm:text-[0.6875rem] font-medium text-sub">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-md bg-brand" />
                  <span>Đang chọn</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-md border-2 border-brand bg-brand-tint" />
                  <span>Hôm nay</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Có từ cần ôn</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Đã hoàn thành</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Spaced Repetition Analytics (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border-[1.5px] border-theme shadow-2xs h-full flex flex-col justify-between gap-2.5 sm:gap-3">
              <div className="space-y-2 sm:space-y-2.5">
                {/* Header */}
                <div className="flex items-center justify-between pb-2 border-b border-theme">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center border border-brand-subtle shadow-2xs shrink-0">
                      <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-[0.8125rem] font-bold text-main uppercase tracking-wider font-display">
                        Phân Bố Cấp Độ Ghi Nhớ
                      </h3>
                      <span className="text-xs text-sub font-medium">
                        5 cấp độ thành thạo SM-2
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-canvas-subtle text-sub font-mono text-xs font-bold border border-theme">
                    {learned.length} từ
                  </span>
                </div>

                {/* Dual-Segment Retention Balance Strip */}
                {(() => {
                  const strongPct =
                    learned.length > 0
                      ? Math.round((strongRetentionCount / learned.length) * 100)
                      : 0;
                  const needsPct =
                    learned.length > 0
                      ? Math.round((needsReinforceCount / learned.length) * 100)
                      : 0;
                  const isMasteredSelected = selectedProficiency === "mastered_group";
                  const isDueSelected = selectedProficiency === "due_group";

                  return (
                    <div className="p-2.5 sm:p-3 rounded-xl bg-canvas-subtle space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {/* Left Metric: Đã Vững (4-5) */}
                        <button
                          type="button"
                          onClick={() =>
                            handleProficiencyChange(isMasteredSelected ? "all" : "mastered_group")
                          }
                          className={`p-2 rounded-lg text-left transition-all cursor-pointer border ${
                            isMasteredSelected
                              ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-500/30 shadow-2xs"
                              : "bg-surface border-theme hover:border-emerald-300 dark:hover:border-emerald-800/60"
                          }`}
                          title="Bấm để lọc từ Đã Vững (Cấp 4-5)"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[0.6875rem] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-normal sm:tracking-wider flex items-center gap-1 whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              Đã Vững
                            </span>
                            <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                              {strongPct}%
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-baseline gap-1">
                            <span className="text-sm sm:text-base font-black font-mono tabular-nums text-main">
                              {strongRetentionCount}
                            </span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">từ</span>
                            {isMasteredSelected && (
                              <span className="ml-auto text-[0.6875rem] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono whitespace-nowrap">
                                Đang lọc
                              </span>
                            )}
                          </div>
                        </button>

                        {/* Right Metric: Cần Ôn (1-3) */}
                        <button
                          type="button"
                          onClick={() =>
                            handleProficiencyChange(isDueSelected ? "all" : "due_group")
                          }
                          className={`p-2 rounded-lg text-left transition-all cursor-pointer border ${
                            isDueSelected
                              ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 ring-1 ring-amber-500/30 shadow-2xs"
                              : "bg-white dark:bg-slate-900 border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-800/60"
                          }`}
                          title="Bấm để lọc từ Cần Ôn (Cấp 1-3)"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[0.6875rem] sm:text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-normal sm:tracking-wider flex items-center gap-1 whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                              Cần Ôn
                            </span>
                            <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 shrink-0">
                              {needsPct}%
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-baseline gap-1">
                            <span className="text-sm sm:text-base font-black font-mono tabular-nums text-slate-900 dark:text-white">
                              {needsReinforceCount}
                            </span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">từ</span>
                            {isDueSelected && (
                              <span className="ml-auto text-[0.6875rem] sm:text-xs font-bold text-amber-600 dark:text-amber-400 font-mono whitespace-nowrap">
                                Đang lọc
                              </span>
                            )}
                          </div>
                        </button>
                      </div>

                      {/* Continuous Segmented Bar */}
                      <div className="h-1.5 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden flex p-0.5 gap-0.5">
                        {strongPct > 0 && (
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${strongPct}%` }}
                          />
                        )}
                        {needsPct > 0 && (
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${needsPct}%` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* 5 Compact Level Rows (Accessible native <button> elements — VR-07) */}
                <div className="space-y-0.5 pt-0.5">
                  {[
                    { level: 5, label: "Làm chủ (Cấp 5)", color: "bg-emerald-500", barBg: "bg-emerald-500" },
                    { level: 4, label: "Thành thạo (Cấp 4)", color: "bg-brand", barBg: "bg-brand" },
                    { level: 3, label: "Nhớ tốt (Cấp 3)", color: "bg-purple-500", barBg: "bg-purple-500" },
                    { level: 2, label: "Nhận biết (Cấp 2)", color: "bg-amber-500", barBg: "bg-amber-500" },
                    { level: 1, label: "Bắt đầu (Cấp 1)", color: "bg-rose-500", barBg: "bg-rose-500" },
                  ].map((item) => {
                    const count = proficiencyDistribution[item.level - 1];
                    const total = Math.max(1, learned.length);
                    const pct = Math.round((count / total) * 100);
                    const isSelectedLevel = selectedProficiency === String(item.level);

                    return (
                      <button
                        key={item.level}
                        type="button"
                        aria-pressed={isSelectedLevel}
                        onClick={() =>
                          handleProficiencyChange(isSelectedLevel ? "all" : String(item.level))
                        }
                        className={`w-full text-left px-2 py-1 -mx-1 rounded-lg transition-all cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-primary)] ${
                          isSelectedLevel
                            ? "bg-surface-hover ring-1 ring-[var(--color-primary-ring)] shadow-2xs"
                            : count === 0
                            ? "opacity-45 hover:opacity-90 hover:bg-surface-hover"
                            : "hover:bg-surface-hover"
                        }`}
                        title={
                          count > 0
                            ? `Bấm để lọc ${count} từ ${item.label}`
                            : `${item.label}: Chưa có từ`
                        }
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-sub">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${item.color} ${
                                count === 0 ? "opacity-60" : ""
                              }`}
                            />
                            <span className={isSelectedLevel ? "text-brand-text font-black" : ""}>
                              {item.label}
                            </span>
                            {isSelectedLevel && (
                              <span className="text-xs px-1.5 py-0.2 rounded-md bg-brand-tint text-brand-text font-mono font-bold">
                                Đang lọc
                              </span>
                            )}
                          </span>
                          <span className="font-mono tabular-nums text-sub text-xs">
                            <span className={`font-bold ${count > 0 ? "text-main" : ""}`}>
                              {count}
                            </span>{" "}
                            từ ({pct}%)
                          </span>
                        </div>
                        <div className="h-1 mt-0.5 bg-canvas-subtle rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.barBg}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Educational SRS Tip */}
              <div className="p-2.5 sm:p-3 rounded-xl bg-canvas-subtle flex items-start gap-2 text-xs text-sub">
                <Lightbulb className="w-3.5 h-3.5 text-brand-text shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong className="text-main font-bold">Mẹo SM-2:</strong> Ôn tập từ ở Cấp 1-2
                  trong vòng 24h giúp tăng 80% khả năng lưu giữ vào trí nhớ dài hạn.
                </p>
              </div>
            </div>
          </div>
        </MotionItem>

        {/* ─── 3. SELECTED DATE VOCABULARY LIST & ACTION HUB ─── */}
        <MotionItem className="p-4 sm:p-5 rounded-2xl bg-surface border-[1.5px] border-theme shadow-2xs space-y-4">
          {/* Header Panel inside card section */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center pb-3.5 border-b border-theme">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="px-2 py-0.5 rounded-lg text-xs font-black uppercase tracking-wider bg-brand-tint text-brand-text border border-brand-subtle">
                  Lịch Ngày
                </span>
                <h3 className="text-sm sm:text-base font-bold text-main tracking-tight font-display">
                  {selectedDateFormatted}
                </h3>
              </div>
              <p className="text-xs text-sub font-medium">
                {rawSelectedDateVocabs.length > 0
                  ? selectedDateQueryStr === todayVnStr && overdueDueCount > 0
                    ? `Có ${rawSelectedDateVocabs.length} từ cần ôn hôm nay (bao gồm ${overdueDueCount} từ quá hạn).`
                    : `Có ${rawSelectedDateVocabs.length} từ vựng đã lên lịch ôn tập cho ngày này.`
                  : "Lịch ôn tập ngày này hoàn toàn thông thoáng."}
              </p>
            </div>

            {/* Quick CTAs */}
            <div className="flex items-center gap-2 flex-wrap">
              {rawSelectedDateVocabs.length > 0 ? (
                <Link
                  href={`/vocabulary?mode=review&date=${selectedDateQueryStr}`}
                  className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer font-display"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 stroke-[2] fill-amber-300" />
                  <span>Ôn Tập Ngày Này (+10 XP/từ)</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200/80 dark:border-emerald-800/40 flex items-center gap-1.5 shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 stroke-[2]" />
                    <span>Không có từ tồn đọng</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Filtering Toolbar */}
          {rawSelectedDateVocabs.length > 0 && (
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              {/* Search Box on Left (text-base on mobile to prevent iOS auto-zoom — VR-07) */}
              <div className="relative flex-1 max-w-md">
                <label htmlFor="review-search-input" className="sr-only">
                  Tìm theo từ vựng hoặc nghĩa tiếng Việt
                </label>
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="review-search-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  aria-label="Tìm theo từ vựng hoặc nghĩa tiếng Việt"
                  placeholder="Tìm theo từ vựng hoặc nghĩa tiếng Việt..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-surface-input border border-theme text-base sm:text-xs font-medium text-main placeholder:text-muted-theme focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-theme hover:text-main cursor-pointer p-0.5 rounded-md transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter Chips on Right (Rule 14 Wadhah Aloui) */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 w-full sm:w-auto min-w-0">
                <button
                  type="button"
                  onClick={() => handleProficiencyChange("all")}
                  className={`min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    selectedProficiency === "all"
                      ? "bg-brand text-white shadow-2xs"
                      : "bg-surface text-sub border border-theme hover:text-main"
                  }`}
                >
                  Tất cả ({rawSelectedDateVocabs.length})
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleProficiencyChange(
                      selectedProficiency === "due_group" ? "all" : "due_group"
                    )
                  }
                  className={`min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    selectedProficiency === "due_group"
                      ? "bg-amber-500 text-white shadow-2xs"
                      : "bg-surface text-sub border border-theme hover:text-main"
                  }`}
                >
                  Cần ôn ({selectedDateDueCount})
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleProficiencyChange(
                      selectedProficiency === "mastered_group" ? "all" : "mastered_group"
                    )
                  }
                  className={`min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    selectedProficiency === "mastered_group"
                      ? "bg-emerald-500 text-white shadow-2xs"
                      : "bg-surface text-sub border border-theme hover:text-main"
                  }`}
                >
                  Đã vững ({selectedDateMasteredCount})
                </button>

                {["1", "2", "3", "4", "5"].includes(selectedProficiency) && (
                  <button
                    type="button"
                    onClick={() => handleProficiencyChange("all")}
                    className="min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer bg-brand text-white shadow-2xs flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                    title="Bấm để hủy lọc cấp độ này"
                  >
                    <span>Cấp {selectedProficiency}</span>
                    <X className="w-3 h-3 stroke-[2.5]" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    handleBookmarkChange(selectedBookmark === "bookmark" ? "all" : "bookmark")
                  }
                  className={`min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap ${
                    selectedBookmark === "bookmark"
                      ? "bg-rose-500 text-white shadow-2xs"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                  title="Lọc các từ đã ghi nhớ"
                >
                  <Bookmark className="w-3 h-3" />
                  <span>Đã lưu ({selectedDateBookmarkedCount})</span>
                </button>

                {/* POS Filter: Direct pills for <= 3 options (Rule #14), accessible select for > 3 */}
                {uniquePosList.length > 1 && uniquePosList.length <= 3 ? (
                  <div className="flex items-center gap-1 shrink-0">
                    {uniquePosList.map((pos) => {
                      const active = selectedPos === pos;
                      return (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => handlePosChange(active ? "all" : pos)}
                          className={`px-2 py-1 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer shrink-0 ${
                            active
                              ? "bg-brand-tint text-brand-text border border-brand-subtle"
                              : "bg-surface text-sub border border-theme hover:text-main"
                          }`}
                        >
                          {pos}
                        </button>
                      );
                    })}
                  </div>
                ) : uniquePosList.length > 3 ? (
                  <select
                    aria-label="Lọc theo từ loại"
                    value={selectedPos}
                    onChange={(e) => handlePosChange(e.target.value)}
                    className="h-7 px-2 text-xs font-bold rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-hidden"
                  >
                    <option value="all">Mọi từ loại</option>
                    {uniquePosList.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos.toUpperCase()}
                      </option>
                    ))}
                  </select>
                ) : null}

                {isFilterActive && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    aria-label="Đặt lại bộ lọc"
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer transition-colors shrink-0"
                    title="Đặt lại bộ lọc"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Word Cards Grid OR Content-Rich Multi-Column Action Hub */}
          {showWordSectionSkeleton ? (
            <ReviewWordCardsSkeleton />
          ) : showWordSectionColdError ? (
            <div
              data-testid="review-error-retry"
              className="p-8 sm:p-10 rounded-2xl bg-surface border border-rose-200 dark:border-rose-900/60 text-center space-y-3 shadow-2xs"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/40 flex items-center justify-center mx-auto text-rose-500">
                <AlertTriangle className="w-6 h-6 stroke-[1.75]" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h4 className="text-base font-extrabold text-main font-display">
                  Chưa thể tải lịch ôn tập từ máy chủ
                </h4>
                <p className="text-xs sm:text-sm text-sub leading-relaxed">
                  {vocabSyncError}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearVocabSyncError();
                  useVocabularyStore.getState().invalidateVocabCache();
                  loadLearnedWords(user?.id || "local_user", { forceRefresh: true });
                }}
                className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer font-display"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
                <span>Tải lại ngay</span>
              </button>
            </div>
          ) : selectedDateVocabs.length === 0 ? (
            rawSelectedDateVocabs.length === 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch pt-1">
                <div className="lg:col-span-5 p-4 rounded-xl bg-canvas-subtle flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-xs font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                        ĐÃ HOÀN TẤT
                      </span>
                      <span className="text-xs font-semibold text-sub">Tiến độ SM-2 tối ưu</span>
                    </div>

                    <h4 className="text-base font-bold text-main font-display">
                      Không có từ vựng tồn đọng!
                    </h4>

                    <p className="text-xs text-sub leading-relaxed">
                      Lịch ôn tập ngày này hoàn toàn thông thoáng. Hãy tiếp tục duy trì đà học bằng
                      các chế độ bổ trợ bên cạnh.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-surface border border-theme space-y-2 text-xs">
                    <div className="flex items-center justify-between text-sub">
                      <span>Từ cần ôn ngày này:</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">0 từ</span>
                    </div>
                    <div className="flex items-center justify-between text-sub">
                      <span>Lịch ôn tiếp theo:</span>
                      <span className="font-mono font-bold text-brand-text">
                        {nextUpcomingDue || "Đang cập nhật"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sub pt-1.5 border-t border-theme">
                      <span>Trạng thái chuỗi học:</span>
                      <span className="font-bold text-amber-500 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 stroke-[2]" /> Sẵn sàng
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <Link
                    href="/vocabulary?mode=early-review"
                    className="p-3.5 rounded-xl bg-canvas-subtle hover:bg-surface border-[1.5px] border-theme hover:border-brand/50 transition-all flex flex-col justify-between space-y-2.5 group shadow-2xs hover:shadow-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center border border-brand-subtle">
                          <Clock className="w-4 h-4 stroke-[2]" />
                        </div>
                        <span className="px-2 py-0.5 rounded text-xs font-black uppercase tracking-wider bg-brand-tint text-brand-text">
                          +10 XP
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-main group-hover:text-brand-text transition-colors">
                          Ôn tập trước hạn
                        </h5>
                        <p className="text-xs text-sub leading-relaxed mt-1">
                          Ôn trước các từ sắp đến hạn trong 2-3 ngày tới để giảm tải áp lực.
                        </p>
                      </div>
                      <div className="px-2 py-1 rounded-md bg-brand-tint text-xs font-semibold text-brand-text flex items-center gap-1">
                        <Clock className="w-3 h-3 stroke-[2]" /> Giảm tải ngày mai
                      </div>
                    </div>

                    <div className="pt-2 border-t border-theme flex items-center justify-between text-xs font-bold text-brand-text">
                      <span>Bắt đầu ngay</span>
                      <ArrowRight className="w-3 h-3 stroke-[2] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>

                  <Link
                    href="/vocabulary?mode=focus-review"
                    className="p-3.5 rounded-xl bg-canvas-subtle hover:bg-surface border-[1.5px] border-theme hover:border-amber-400/50 transition-all flex flex-col justify-between space-y-2.5 group shadow-2xs hover:shadow-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center border border-amber-200/80 dark:border-amber-800/40">
                          <Target className="w-4 h-4 stroke-[2]" />
                        </div>
                        <span className="px-2 py-0.5 rounded text-xs font-black uppercase tracking-wider bg-amber-100/80 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          +10 XP
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-main group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          Luyện từ khó
                        </h5>
                        <p className="text-xs text-sub leading-relaxed mt-1">
                          Củng cố phản xạ các từ ở Cấp 1-2 hoặc từ có tỷ lệ sai cao.
                        </p>
                      </div>
                      <div className="px-2 py-1 rounded-md bg-amber-50/60 dark:bg-amber-950/30 text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                        <Target className="w-3 h-3 stroke-[2]" /> Củng cố phản xạ
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                      <span>Rèn luyện ngay</span>
                      <ArrowRight className="w-3 h-3 stroke-[2] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>

                  <Link
                    href="/vocabulary"
                    className="p-3.5 rounded-xl bg-canvas-subtle hover:bg-surface border-[1.5px] border-theme hover:border-emerald-400/50 transition-all flex flex-col justify-between space-y-2.5 group shadow-2xs hover:shadow-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center border border-emerald-200/80 dark:border-emerald-800/40">
                          <BookOpen className="w-4 h-4 stroke-[2]" />
                        </div>
                        <span className="px-2 py-0.5 rounded text-xs font-black uppercase tracking-wider bg-emerald-100/80 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          +15 XP
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-main group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          Khám phá từ mới
                        </h5>
                        <p className="text-xs text-sub leading-relaxed mt-1">
                          Mở rộng vốn từ với 215+ chủ đề chuyên biệt đa dạng.
                        </p>
                      </div>
                      <div className="px-2 py-1 rounded-md bg-emerald-50/60 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <BookOpen className="w-3 h-3 stroke-[2]" /> 215+ chủ đề
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span>Khám phá ngay</span>
                      <ArrowRight className="w-3 h-3 stroke-[2] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center max-w-md mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center text-slate-400 mb-3 shadow-2xs">
                  <Search className="w-5 h-5 stroke-[2]" />
                </div>
                <h4 className="text-sm font-bold text-main mb-1">
                  Không tìm thấy từ vựng phù hợp
                </h4>
                <p className="text-xs text-sub mb-3">
                  Không có từ vựng nào khớp với bộ lọc hoặc từ khóa tìm kiếm của bạn.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex items-center gap-1.5 text-xs font-bold text-brand-text hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[2]" /> Đặt lại tất cả bộ lọc
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
              {selectedDateVocabs.map((v) => {
                const isBookmarked = bookmarkedIds.has(v.id);
                const isExpanded = expandedWordId === v.id;
                const posInfo = getPosBadge(v.pos);
                const isWordPlaying = playingAudioText === `word_${v.id}`;
                const isExamplePlaying = playingAudioText === `ex_${v.id}`;
                const firstExample = v.examples?.[0];
                const isExampleMeaningful =
                  firstExample &&
                  firstExample.trim().toLowerCase() !== v.word.trim().toLowerCase() &&
                  firstExample.trim() !== "";

                const hasDistinctEnDef =
                  v.definition &&
                  v.definition.trim().toLowerCase() !== v.word.trim().toLowerCase();

                return (
                  <div
                    key={v.id}
                    className="p-4 rounded-2xl bg-surface border border-theme shadow-2xs hover:shadow-md hover:border-brand/50 transition-all flex flex-col justify-between space-y-3 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--xp-brand)]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="space-y-2.5">
                      {/* 1. Meta Row */}
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          {posInfo && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[0.625rem] font-black uppercase tracking-wider border ${posInfo.color}`}
                            >
                              {posInfo.label}
                            </span>
                          )}

                          {v.proficiency === 5 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[0.625rem] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                              <Crown className="w-3 h-3 text-emerald-500" />
                              <span>Làm chủ</span>
                            </span>
                          )}

                          {v.overdueDays > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[0.625rem] font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                              Quá hạn {v.overdueDays} ngày
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(v.id)}
                          aria-label={isBookmarked ? "Bỏ lưu ghi nhớ" : "Lưu ghi nhớ"}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all cursor-pointer shrink-0 active:scale-90 ${
                            isBookmarked
                              ? "border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 text-amber-500"
                              : "border-theme bg-transparent text-muted-theme hover:text-amber-500 hover:bg-surface-hover"
                          }`}
                          title={isBookmarked ? "Bỏ lưu ghi nhớ" : "Lưu ghi nhớ"}
                        >
                          {isBookmarked ? (
                            <BookmarkCheck className="w-3.5 h-3.5 fill-amber-500 text-amber-500 scale-110" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5 text-muted-theme" />
                          )}
                        </button>
                      </div>

                      {/* 2. Word Line */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-base sm:text-lg font-black text-main group-hover:text-brand-text transition-colors font-display tracking-tight leading-snug line-clamp-2 select-all">
                            {v.word}
                          </h4>

                          <button
                            type="button"
                            onClick={() => handleSpeak(v.word, `word_${v.id}`)}
                            aria-label={`Nghe phát âm ${v.word}`}
                            className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                              isWordPlaying
                                ? "bg-brand text-white border-brand animate-pulse shadow-xs"
                                : "border-theme bg-canvas-subtle text-sub hover:text-brand-text hover:border-brand/40 hover:bg-brand-tint"
                            }`}
                            title="Nghe phát âm"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {v.phonetic && (
                          <div className="text-xs text-muted-theme font-mono mt-0.5">
                            {v.phonetic}
                          </div>
                        )}
                      </div>

                      {/* 3. Meaning / Definition */}
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-main leading-snug select-all">
                          {v.definitionVn}
                        </div>
                        {hasDistinctEnDef && (
                          <div className="text-xs text-sub leading-relaxed font-medium">
                            {v.definition}
                          </div>
                        )}
                      </div>

                      {/* 4. Subtle Example Quote */}
                      {isExampleMeaningful && (
                        <div className="pt-2 border-t border-dashed border-theme flex items-start justify-between gap-2 text-xs">
                          <p className="text-sub italic leading-relaxed line-clamp-2 flex-1">
                            <span className="text-brand-text/60 font-bold not-italic mr-1">
                              &ldquo;
                            </span>
                            {firstExample}
                            <span className="text-brand-text/60 font-bold not-italic ml-0.5">
                              &rdquo;
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => handleSpeak(firstExample, `ex_${v.id}`)}
                            aria-label="Nghe câu ví dụ"
                            className={`p-1 rounded-md transition-all cursor-pointer shrink-0 ${
                              isExamplePlaying
                                ? "text-brand-text bg-brand-tint animate-pulse"
                                : "text-muted-theme hover:text-main"
                            }`}
                            title="Nghe câu ví dụ"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Expandable Synonyms/Antonyms (zero height:'auto' layout thrash — VR-07) */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="pt-2 border-t border-theme space-y-1.5 text-xs leading-relaxed font-sans"
                          >
                            {v.synonyms && v.synonyms.length > 0 && (
                              <div>
                                <span className="font-bold text-muted-theme block text-[0.65625rem]">
                                  Đồng nghĩa:
                                </span>
                                <span className="text-brand-text font-bold">
                                  {v.synonyms.join(", ")}
                                </span>
                              </div>
                            )}
                            {v.antonyms && v.antonyms.length > 0 && (
                              <div>
                                <span className="font-bold text-muted-theme block text-[0.65625rem]">
                                  Trái nghĩa:
                                </span>
                                <span className="text-rose-500 font-bold">
                                  {v.antonyms.join(", ")}
                                </span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* 5. Footer: SRS Dots + Quick SM-2 Rating Controls + Practice CTA */}
                    <div className="pt-2.5 border-t border-theme space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="flex items-center gap-1"
                            title={`Độ thuần thục: ${v.proficiency}/5`}
                          >
                            <div className="flex items-center gap-0.5">
                              {Array(5)
                                .fill(0)
                                .map((_, i) => (
                                  <div
                                    key={i}
                                    className={`w-2 h-1.5 rounded-sm transition-all ${
                                      i < v.proficiency
                                        ? "bg-emerald-500"
                                        : "bg-surface-hover"
                                    }`}
                                  />
                                ))}
                            </div>
                            <span className="text-xs font-mono font-bold text-sub">
                              {v.proficiency}/5
                            </span>
                          </div>

                          {!!(v.synonyms?.length || v.antonyms?.length) && (
                            <button
                              type="button"
                              onClick={() => toggleExpandWord(v.id)}
                              className="text-xs font-bold text-sub hover:text-brand-text px-2 py-0.5 rounded-md bg-canvas-subtle hover:bg-brand-tint border border-theme flex items-center gap-0.5 cursor-pointer transition-colors shrink-0"
                              title="Xem từ đồng nghĩa & trái nghĩa"
                            >
                              <span>{isExpanded ? "Thu gọn" : "Chi tiết"}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3 h-3 stroke-[2.5]" />
                              ) : (
                                <ChevronDown className="w-3 h-3 stroke-[2.5]" />
                              )}
                            </button>
                          )}
                        </div>

                        <Link
                          href={`/vocabulary?mode=review&date=${selectedDateQueryStr}&wordId=${v.id}`}
                          className="text-xs font-bold text-brand-text hover:opacity-80 flex items-center gap-1 font-display group/link shrink-0 transition-colors"
                          title="Luyện tập từ này"
                        >
                          <span>Luyện từ</span>
                          <ArrowRight className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {SRS_REVIEW_BUTTONS.map((btn) => (
                          <button
                            key={btn.quality}
                            type="button"
                            disabled={submittingWordId === v.id}
                            onClick={() => handleQuickSrsGrade(v.id, v.word, btn.quality)}
                            className={`min-h-[2.25rem] sm:min-h-0 h-8 sm:h-7 px-1.5 rounded-lg border text-[0.6875rem] font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50 ${btn.style}`}
                            title={`Chấm SM-2 mức ${btn.label} (quality=${btn.quality})`}
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </MotionItem>
      </PageEntranceWrapper>

      {/* ─── 4. MOBILE FLOATING THUMB-FRIENDLY ACTION BAR (Rule 13, >= 44px) ─── */}
      <div className="fixed bottom-[calc(58px+env(safe-area-inset-bottom,0px))] left-3 right-16 sm:right-3 z-[290] sm:hidden">
        {rawSelectedDateVocabs.length > 0 ? (
          <Link
            href={`/vocabulary?mode=review&date=${selectedDateQueryStr}`}
            className="w-full h-11 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold shadow-lg flex items-center justify-between transition-all font-display"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-white/20 dark:bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 stroke-[2] fill-amber-300" />
              </div>
              <span className="truncate">
                Ôn Tập Ngày Này ({rawSelectedDateVocabs.length} từ)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-white/20 dark:bg-white/20 text-xs font-black flex items-center gap-1 shrink-0 font-mono">
              +10 XP <ArrowRight className="w-3 h-3 stroke-[2]" />
            </span>
          </Link>
        ) : todayDueCount > 0 ? (
          <Link
            href="/vocabulary?mode=review"
            className="w-full h-11 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold shadow-lg flex items-center justify-between transition-all font-display"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-amber-400/30 flex items-center justify-center shrink-0">
                <CalendarClock className="w-3.5 h-3.5 text-amber-300 stroke-[2]" />
              </div>
              <span className="truncate">Ôn Tập Hôm Nay ({todayDueCount} từ)</span>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-white/20 dark:bg-white/20 text-xs font-black flex items-center gap-1 shrink-0">
              Bắt đầu <ArrowRight className="w-3 h-3 stroke-[2]" />
            </span>
          </Link>
        ) : (
          <Link
            href="/vocabulary?mode=early-review"
            className="w-full h-10 px-4 rounded-xl bg-surface/95 border-[1.5px] border-theme text-main text-xs font-bold shadow-lg shadow-black/5 flex items-center justify-between transition-all active:scale-[0.98] backdrop-blur-md font-display"
          >
            <div className="flex items-center gap-2 text-brand-text min-w-0">
              <Clock className="w-4 h-4 shrink-0 stroke-[2]" />
              <span className="truncate">Ôn trước hạn giảm tải</span>
            </div>
            <span className="text-xs font-bold text-brand-text flex items-center gap-1 shrink-0 font-mono">
              +10 XP <ArrowRight className="w-3 h-3 stroke-[2]" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
