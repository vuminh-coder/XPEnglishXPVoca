"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderOpen,
  Heart,
  RefreshCw,
  Crown,
  Volume2,
  Inbox,
  ArrowRight,
  Search,
  Sparkles,
  X,
  BookMarked,
  Layers,
  AlertTriangle,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { VocabSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { MyVocabCardsSkeleton } from "@/features/vocabulary/components/MyVocabSkeletons";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUserStore } from "@/stores/userStore";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";
import { hasVocabXpRewardClaimed, markVocabXpRewardClaimed } from "@/shared/utils/vocabXpGuards";
import { useNotificationStore } from "@/stores/notificationStore";
import {
  useVocabularyCatalogStore,
  MyVocabTabFilter,
} from "@/stores/vocabularyCatalogStore";
import { getBasicVocabularyById } from "@/features/vocabulary/data/basicVocabularies";
import { getAdvancedVocabularyById } from "@/features/vocabulary/data/advancedVocabularies";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { isVocabDueForReview, getOverdueDaysCount } from "@/shared/utils/sm2";
import { safeSpeakText, stopTTS } from "@/shared/utils/mobileAudio";
import { playSyntheticAudioFeedback } from "@/features/listening/utils/dictationEngine";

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
  return { label: pos, color: "bg-canvas-subtle text-sub border-theme" };
}

const SRS_QUICK_ACTIONS = [
  { quality: 0, label: "Quên", style: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25 hover:bg-rose-600 hover:text-white" },
  { quality: 2, label: "Khó", style: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25 hover:bg-amber-600 hover:text-white" },
  { quality: 4, label: "Tốt", style: "bg-brand-tint text-brand-text border-brand-subtle hover:bg-brand hover:text-white" },
  { quality: 5, label: "Dễ", style: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-600 hover:text-white" },
] as const;

export default function MyVocabularyPage() {
  const [filter, setFilterState] = useState<MyVocabTabFilter>(() => {
    return useVocabularyCatalogStore.getState().myVocabFilters.filterTab || "all";
  });
  const [search, setSearchState] = useState<string>(() => {
    return useVocabularyCatalogStore.getState().myVocabFilters.searchQuery || "";
  });
  const [playingAudioText, setPlayingAudioText] = useState<string | null>(null);
  const [submittingVocabId, setSubmittingVocabId] = useState<string | null>(null);
  const [srsLiveStatus, setSrsLiveStatus] = useState<string>("");
  const [renderNowMs, setRenderNowMs] = useState<number>(() => Date.now());
  const sessionQuickRewardedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = setInterval(() => setRenderNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const setFilter = (next: MyVocabTabFilter) => {
    setFilterState(next);
    useVocabularyCatalogStore.getState().setMyVocabFilter({ filterTab: next });
  };

  const setSearch = (query: string) => {
    setSearchState(query);
    useVocabularyCatalogStore.getState().setMyVocabFilter({ searchQuery: query });
  };

  const {
    learned,
    isVocabLoading,
    hasClientHydrated,
    vocabOwnerUserId,
    vocabSyncError,
    clearVocabSyncError,
    toggleFavorite,
    submitReview,
    loadLearnedWords,
    markClientHydrated,
    hydrateVocabSessionCache,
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
  const awardXp = useUserStore((s) => s.awardXp);
  const { addToast } = useNotificationStore();

  // Telemetry: Track vocabulary study/review time in personal vocabulary notebook
  useStudyTimeTracker("vocab");

  // Load learned words consistently for both authenticated users and Guest ("local_user") (VR-03)
  useEffect(() => {
    markClientHydrated();
    if (isAuthPending) return;
    if (user?.id) {
      hydrateVocabSessionCache(user.id);
    }
    loadLearnedWords(user?.id || "local_user");
  }, [isAuthPending, user?.id, markClientHydrated, hydrateVocabSessionCache, loadLearnedWords]);

  // Clear in-memory XP guard when switching user accounts
  useEffect(() => {
    sessionQuickRewardedRef.current.clear();
  }, [user?.id]);

  // Clean audio on unmount
  useEffect(() => {
    return () => {
      stopTTS();
    };
  }, []);

  const enrichedLearned = useMemo(() => {
    return learned.map((item) => {
      const normalizedProf =
        typeof item.proficiency === "number" && item.proficiency > 5
          ? Math.min(5, Math.max(1, Math.round(item.proficiency / 20)))
          : Math.min(5, Math.max(0, Number(item.proficiency) || 0));
      const baseItem = normalizedProf !== item.proficiency ? { ...item, proficiency: normalizedProf } : item;
      if (baseItem.word) return baseItem;
      const fallback = getBasicVocabularyById(baseItem.vocabId) || getAdvancedVocabularyById(baseItem.vocabId);
      if (fallback) {
        return {
          ...baseItem,
          word: fallback.word,
          phonetic: fallback.phonetic,
          definition: fallback.definition,
          definitionVn: fallback.definitionVn,
          pos: fallback.pos,
          difficulty: fallback.difficulty,
          frequency: fallback.frequency,
          examples: fallback.examples,
        };
      }
      return baseItem;
    });
  }, [learned]);

  const nowDate = useMemo(() => new Date(renderNowMs), [renderNowMs]);

  const { favoriteWords, masteredWords, learningWords, dueWords } = useMemo(() => {
    return {
      favoriteWords: enrichedLearned.filter((l) => l.isFavorite),
      masteredWords: enrichedLearned.filter((l) => l.proficiency === 5),
      learningWords: enrichedLearned.filter((l) => (l.proficiency || 0) > 0 && (l.proficiency || 0) < 5),
      // Unified +07:00 SM-2 due check: overdue + today only (never leaks tomorrow +24h cards) (VR-04)
      dueWords: enrichedLearned.filter((l) => isVocabDueForReview(l, nowDate)),
    };
  }, [enrichedLearned, nowDate]);

  const filteredByTab = useMemo(() => {
    if (filter === "all") return enrichedLearned;
    if (filter === "due") return dueWords;
    if (filter === "learning") return learningWords;
    if (filter === "mastered") return masteredWords;
    if (filter === "favorite") return favoriteWords;
    return enrichedLearned;
  }, [filter, enrichedLearned, dueWords, learningWords, masteredWords, favoriteWords]);

  const filteredList = useMemo(() => {
    if (!search.trim()) return filteredByTab;
    const q = search.trim().toLowerCase();
    return filteredByTab.filter(
      (v) =>
        (v.word && v.word.toLowerCase().includes(q)) ||
        (v.definitionVn && v.definitionVn.toLowerCase().includes(q)) ||
        (v.definition && v.definition.toLowerCase().includes(q))
    );
  }, [filteredByTab, search]);

  const masteryPercent = enrichedLearned.length > 0
    ? Math.round((masteredWords.length / enrichedLearned.length) * 100)
    : 0;

  const handleSpeak = (text: string, identifier: string) => {
    if (!text) return;
    setPlayingAudioText(identifier);
    safeSpeakText(text, {
      rate: 0.95,
      onEnd: () => setPlayingAudioText(null),
      onError: () => setPlayingAudioText(null),
    });
  };

  // Authoritative SM-2 SRS quick rating with persistent F5-safe anti-farm XP guard (VR-01 / VR-02 / VR2-02)
  const handleQuickSrsReview = async (vocabId: string, quality: number) => {
    if (submittingVocabId === vocabId) return;
    setSubmittingVocabId(vocabId);
    const uid = user?.id || "local_user";
    const todayVn = getLocalDateString(new Date());
    const prevEntry = learned.find(
      (l) =>
        l.vocabId === vocabId &&
        (l.userId === uid ||
          ((!user?.id || uid === "local_user") && (!l.userId || l.userId === "local_user")))
    );
    const wordLabel =
      enrichedLearned.find((w) => w.vocabId === vocabId)?.word || vocabId;
    const wasMastered = (prevEntry?.proficiency ?? 0) >= 5;
    const wasPracticedToday = Boolean(
      prevEntry?.lastPracticed &&
        getLocalDateString(new Date(prevEntry.lastPracticed)) === todayVn
    );

    try {
      const ok = await submitReview(vocabId, quality);
      if (!ok) {
        setSrsLiveStatus(`Chưa thể lưu lượt ôn tập cho từ ${wordLabel}.`);
        addToast({
          type: "error",
          title: "Chưa thể lưu lượt ôn tập",
          message: "Máy chủ gián đoạn, vui lòng thử lại.",
        });
        return;
      }

      if (quality >= 3) {
        const guardKey = `${uid}:${vocabId}:${todayVn}`;
        const scopeToken = `srs:${vocabId}`;
        const canAwardQuickXp =
          !wasMastered &&
          !wasPracticedToday &&
          !sessionQuickRewardedRef.current.has(guardKey) &&
          !hasVocabXpRewardClaimed(uid, scopeToken);

        if (canAwardQuickXp) {
          sessionQuickRewardedRef.current.add(guardKey);
          markVocabXpRewardClaimed(uid, scopeToken);
          awardXp(5, "vocab");
          setSrsLiveStatus(`Đã cập nhật SM-2 cho từ ${wordLabel} (+5 XP).`);
        } else {
          setSrsLiveStatus(`Đã cập nhật lịch ôn SM-2 cho từ ${wordLabel}.`);
        }
        playSyntheticAudioFeedback("correct");
      } else {
        setSrsLiveStatus(`Đã đặt lại lịch ôn sớm cho từ ${wordLabel}.`);
        playSyntheticAudioFeedback("incorrect");
      }
    } finally {
      setSubmittingVocabId(null);
    }
  };

  const tabItems: Array<{
    id: MyVocabTabFilter;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      id: "all",
      label: "Tất Cả",
      count: enrichedLearned.length,
      icon: <FolderOpen className="w-3.5 h-3.5" />,
    },
    {
      id: "due",
      label: "Cần Ôn",
      count: dueWords.length,
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />,
    },
    {
      id: "learning",
      label: "Đang Học",
      count: learningWords.length,
      icon: <RefreshCw className="w-3.5 h-3.5 text-sky-500" />,
    },
    {
      id: "mastered",
      label: "Đã Thuộc",
      count: masteredWords.length,
      icon: <Crown className="w-3.5 h-3.5 text-emerald-500" />,
    },
    {
      id: "favorite",
      label: "Yêu Thích",
      count: favoriteWords.length,
      icon: <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />,
    },
  ];

  return (
    <PageEntranceWrapper
      className="min-h-screen bg-canvas space-y-4 pb-24 md:pb-12 font-sans antialiased text-main select-none"
      suppressHydrationWarning
    >
      {/* ─── APP TOP HEADER (56px Baseline with VocabSuiteNavTabs) ─── */}
      <AppTopHeader
        showGamificationStats={false}
        hideMobileSearch={true}
        rightDesktopContent={
          <Link
            href="/vocabulary"
            className="h-9 px-3.5 rounded-xl bg-brand hover:bg-brand-hover border border-transparent border-b-2 border-b-[var(--color-primary-lip)] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer active:translate-y-[1px] shrink-0 font-display"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 stroke-[2] fill-amber-300" />
            <span>Luyện Tập Ngay</span>
          </Link>
        }
      >
        <VocabSuiteNavTabs />
      </AppTopHeader>

      {/* ─── MAIN CONTENT CONTAINER ─── */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-2">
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
                  loadLearnedWords(user?.id || "local_user");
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

        {/* 1. SLIM TITLE & MASTERY PROGRESS ROW */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
              <BookMarked className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-main font-display">
                Sổ Tay Từ Vựng • My Vocab Studio
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-tint text-brand-text border border-brand-subtle hidden sm:inline-flex">
                {enrichedLearned.length} Từ Đã Lưu
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto text-xs bg-canvas-subtle border border-theme px-3 py-1.5 rounded-xl max-w-full">
            <span className="text-sub font-medium">Đã làm chủ:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {masteredWords.length}/{enrichedLearned.length} từ
            </span>
            <div className="w-20 sm:w-28 h-2 bg-surface-hover rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-[var(--color-primary)] to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${masteryPercent}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-main">
              {masteryPercent}%
            </span>
          </div>
        </div>

        {/* ─── DÒNG 2: 5 TAB FILTER PILLS ROW ─── */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex items-center justify-between gap-3 overflow-hidden">
          <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-canvas-subtle rounded-xl border border-theme scrollbar-none w-full sm:w-auto">
            {tabItems.map((item) => {
              const isActive = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`relative px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isActive
                      ? "text-brand-text font-display shadow-2xs"
                      : "text-sub hover:text-main"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="myVocabToolbarPill"
                      className="absolute inset-0 bg-surface rounded-lg shadow-2xs border border-theme"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.icon}
                    <span>{item.label}</span>
                    <span
                      className={`text-[0.625rem] px-1.5 py-0.2 rounded-md font-bold ${
                        isActive
                          ? "bg-brand-tint text-brand-text"
                          : "bg-surface-hover text-muted-theme"
                      }`}
                    >
                      {item.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-2 pr-2 text-xs text-sub font-medium shrink-0">
            <span>Danh mục:</span>
            <span className="font-bold text-main font-display">
              {tabItems.find((t) => t.id === filter)?.label} ({filteredByTab.length})
            </span>
          </div>
        </div>

        {/* ─── DÒNG 3: TÌM KIẾM VÀ CÁC KHỐI BÊN CẠNH ─── */}
        <div className="p-2 sm:p-2.5 rounded-2xl bg-surface border border-theme shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Bên Trái: Ô Tìm Kiếm Rộng Rãi Cân Đối */}
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="myvocab-search-input" className="sr-only">
              Tìm kiếm theo từ vựng hoặc nghĩa tiếng Việt
            </label>
            <Search className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="myvocab-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Tìm kiếm theo từ vựng hoặc nghĩa tiếng Việt"
              placeholder="Tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt..."
              className="w-full pl-10 pr-8 py-2 rounded-xl bg-surface-input border border-theme text-base sm:text-sm font-medium text-main placeholder:text-muted-theme focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-0.5 sm:right-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-1 inline-flex items-center justify-center text-muted-theme hover:text-main cursor-pointer rounded-md hover:bg-surface-hover transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Bên Phải: Bộ Đếm Kết Quả + Luyện Thẻ + Làm Mới */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            {search.trim() && (
              <span className="text-xs text-sub font-medium px-2.5 py-1 rounded-xl bg-canvas-subtle border border-theme">
                Kết quả:{" "}
                <strong className="text-brand-text font-mono">
                  {filteredList.length}
                </strong>
              </span>
            )}

            <Link
              href="/vocabulary"
              className="h-9 px-3.5 rounded-xl border border-theme bg-surface hover:bg-surface-hover text-main text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs shrink-0 select-none"
              title="Luyện tập Flashcard"
            >
              <Layers className="w-3.5 h-3.5 text-brand-text" />
              <span>Luyện Thẻ</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                useVocabularyStore.getState().invalidateVocabCache();
                loadLearnedWords(user?.id || "local_user", { forceRefresh: true });
              }}
              aria-label="Làm mới danh sách từ vựng"
              className="h-9 w-9 rounded-xl border border-theme bg-surface text-sub hover:text-main hover:bg-surface-hover text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors shadow-2xs shrink-0 select-none"
              title="Làm mới danh sách từ vựng"
            >
              <RefreshCw className="w-3.5 h-3.5 text-brand-text" />
            </button>
          </div>
        </div>

        {/* ─── 3. VOCABULARY CARDS GRID ─── */}
        {!vocabSyncError &&
        enrichedLearned.length === 0 &&
        (isAuthPending ||
          !hasClientHydrated ||
          isVocabLoading ||
          (isAuthenticatedUser && vocabOwnerUserId !== user?.id)) ? (
          <MyVocabCardsSkeleton />
        ) : !isAuthPending &&
          !isVocabLoading &&
          Boolean(vocabSyncError) &&
          enrichedLearned.length === 0 ? (
          <div
            data-testid="myvocab-error-retry"
            className="p-10 sm:p-14 rounded-3xl bg-surface border border-rose-200 dark:border-rose-900/60 text-center space-y-4 shadow-2xs"
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/40 flex items-center justify-center mx-auto text-rose-500">
              <AlertTriangle className="w-7 h-7 stroke-[1.75]" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-lg font-extrabold text-main font-display">
                Chưa thể tải kho từ vựng cá nhân
              </h3>
              <p className="text-xs sm:text-sm text-sub leading-relaxed">
                {vocabSyncError}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearVocabSyncError();
                loadLearnedWords(user?.id || "local_user", { forceRefresh: true });
              }}
              className="h-10 px-5 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer font-display"
            >
              <RefreshCw className="w-4 h-4 stroke-[2]" />
              <span>Tải lại ngay</span>
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="p-12 sm:p-16 rounded-3xl bg-surface border border-theme text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-brand-tint border border-brand-subtle text-brand-text flex items-center justify-center mx-auto shadow-2xs">
              <Inbox className="w-7 h-7 stroke-[1.8]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-main font-display">
                Chưa có từ vựng nào trong danh mục này
              </h3>
              <p className="text-xs text-muted-theme max-w-sm mx-auto leading-relaxed">
                {search.trim()
                  ? "Không tìm thấy từ vựng nào khớp với từ khóa tìm kiếm của bạn."
                  : "Hãy khám phá và lưu các từ vựng mới để bắt đầu quy trình ôn luyện thông minh!"}
              </p>
            </div>
            <Link
              href="/vocabulary"
              className="inline-flex items-center gap-1.5 h-10 px-5 bg-brand hover:bg-brand-hover text-white text-xs font-bold rounded-xl shadow-xs active:scale-95 transition-all font-display"
            >
              <span>Khám phá từ mới</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredList.map((item) => {
              const v = item;
              if (!v || !v.word) return null;

              const posInfo = getPosBadge(v.pos);
              const isWordPlaying = playingAudioText === `word_${v.vocabId}`;
              const isExamplePlaying = playingAudioText === `ex_${v.vocabId}`;
              const proficiency = v.proficiency || 0;
              const overdueDays = proficiency < 5 ? getOverdueDaysCount(v.nextReview, nowDate) : 0;

              const hasDistinctEnDef =
                v.definition &&
                v.definition.trim().toLowerCase() !== v.word.trim().toLowerCase();

              const firstExample = v.examples?.[0];
              const isExampleMeaningful =
                firstExample &&
                firstExample.trim().toLowerCase() !== v.word.trim().toLowerCase() &&
                firstExample.trim() !== "";

              return (
                <div
                  key={item.vocabId}
                  className="p-4 rounded-2xl bg-surface border border-theme shadow-2xs hover:shadow-md hover:border-brand transition-all flex flex-col justify-between space-y-3 group relative overflow-hidden"
                >
                  {/* Top Ambient Brand Accent Line */}
                  <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--color-primary)]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="space-y-2.5">
                    {/* 1. Top Meta Bar: POS Badge + Overdue/Mastery + Favorite Heart */}
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        {posInfo && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[0.625rem] font-black uppercase tracking-wider border ${posInfo.color}`}
                          >
                            {posInfo.label}
                          </span>
                        )}

                        {proficiency === 5 && (
                          <span className="px-1.5 py-0.5 rounded-md text-[0.625rem] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                            <Crown className="w-3 h-3 text-emerald-500" />
                            <span>Làm chủ</span>
                          </span>
                        )}

                        {overdueDays > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md text-[0.625rem] font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                            Quá hạn {overdueDays} ngày
                          </span>
                        )}
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={() => toggleFavorite(v.vocabId)}
                        aria-label={item.isFavorite ? "Bỏ yêu thích" : "Lưu vào yêu thích"}
                        className={`w-9 h-9 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center border transition-all cursor-pointer shrink-0 active:scale-90 ${
                          item.isFavorite
                            ? "border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-500"
                            : "border-theme bg-transparent text-muted-theme hover:text-main hover:bg-surface-hover"
                        }`}
                        title={item.isFavorite ? "Bỏ yêu thích" : "Lưu vào yêu thích"}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-transform ${
                            item.isFavorite
                              ? "fill-rose-500 text-rose-500 scale-110"
                              : "text-muted-theme"
                          }`}
                        />
                      </button>
                    </div>

                    {/* 2. Word Line with Inline Audio Speaker */}
                    <div>
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <h3 className="text-base sm:text-lg font-black text-main group-hover:text-brand-text transition-colors font-display tracking-tight leading-snug line-clamp-2 min-w-0 break-words">
                          {v.word}
                        </h3>

                        <button
                          type="button"
                          onClick={() => handleSpeak(v.word || "", `word_${v.vocabId}`)}
                          aria-label={`Phát âm ${v.word}`}
                          className={`w-9 h-9 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            isWordPlaying
                              ? "bg-brand text-white border-brand animate-pulse"
                              : "border-theme bg-canvas-subtle text-sub hover:text-brand-text hover:border-brand-subtle"
                          }`}
                          title="Phát âm từ vựng"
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
                      <div className="text-sm font-bold text-main leading-snug">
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
                          <span className="text-brand-text opacity-70 font-bold not-italic mr-1">
                            &ldquo;
                          </span>
                          {firstExample}
                          <span className="text-brand-text opacity-70 font-bold not-italic ml-0.5">
                            &rdquo;
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => handleSpeak(firstExample, `ex_${v.vocabId}`)}
                          aria-label="Nghe câu ví dụ mẫu"
                          className={`w-9 h-9 sm:w-auto sm:h-auto sm:p-1 inline-flex items-center justify-center rounded-md transition-all cursor-pointer shrink-0 ${
                            isExamplePlaying
                              ? "text-brand-text bg-brand-tint animate-pulse"
                              : "text-muted-theme hover:text-main"
                          }`}
                          title="Nghe câu ví dụ mẫu"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 5. Footer Row: SRS 5 Dots + Quick SM-2 Rating Controls (VR-01) */}
                  <div className="pt-2.5 border-t border-theme space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-1.5"
                        title={`Độ thuần thục: ${proficiency}/5`}
                      >
                        <div className="flex items-center gap-0.5">
                          {Array(5)
                            .fill(0)
                            .map((_, i) => (
                              <div
                                key={i}
                                className={`w-2 h-1.5 rounded-sm transition-all ${
                                  i < proficiency
                                    ? "bg-emerald-500"
                                    : "bg-surface-hover"
                                }`}
                              />
                            ))}
                        </div>
                        <span className="text-[0.625rem] font-mono font-bold text-muted-theme">
                          {proficiency}/5
                        </span>
                      </div>
                      <span className="text-[0.625rem] font-semibold text-muted-theme">
                        Chấm nhanh SRS
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {SRS_QUICK_ACTIONS.map((action) => (
                        <button
                          key={action.quality}
                          type="button"
                          disabled={submittingVocabId === v.vocabId}
                          onClick={() => handleQuickSrsReview(v.vocabId, action.quality)}
                          className={`min-h-[2.25rem] sm:min-h-0 h-8 sm:h-7 px-1.5 rounded-lg border text-[0.6875rem] font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50 ${action.style}`}
                          title={`Đánh giá SM-2 mức ${action.label} (quality=${action.quality})`}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageEntranceWrapper>
  );
}
