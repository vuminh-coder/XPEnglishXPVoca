"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Headphones,
  Image as ImageIcon,
  Shuffle,
  Flame,
  Layers,
  Grid3X3,
  Puzzle,
  Keyboard,
  Award,
  Coins,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { GameSuiteNavTabs } from "@/shared/components/layout/nav-tabs/GameSuiteNavTabs";
import { useNotificationStore } from "@/stores/notificationStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUserStore } from "@/stores/userStore";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { useGameCatalogStore } from "@/stores/gameCatalogStore";
import { GameCatalogCardsSkeleton } from "@/features/games/components/catalog/GameCatalogSkeleton";
import { topDown } from "@/shared/lib/topDown";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";

import { GameMode, VocabDeckType } from "@/features/games/types";
import { GameHeroBanner } from "@/features/games/components/hero/GameHeroBanner";
import { GameCatalogGrid } from "@/features/games/components/catalog/GameCatalogGrid";
import { GameDeckSelector } from "@/features/games/components/shared/GameDeckSelector";
import {
  GAME_RECORD_UPDATED_EVENT,
  getBestRecord,
} from "@/features/games/utils/gameRecords";

import { PictureWordGame } from "@/features/games/components/picture/PictureWordGame";
import { AudioEarGame } from "@/features/games/components/audio/AudioEarGame";
import { WordScrambleGame } from "@/features/games/components/scramble/WordScrambleGame";
import { SpeedBlitzGame } from "@/features/games/components/blitz/SpeedBlitzGame";
import { MemoryMatchGame } from "@/features/games/components/memory/MemoryMatchGame";
import { WordleEnglishGame } from "@/features/games/components/wordle/WordleEnglishGame";
import { SentenceBuilderGame } from "@/features/games/components/sentence/SentenceBuilderGame";

const GAME_META_MAP: Record<
  GameMode,
  {
    title: string;
    subtitle: string;
    tips: string;
    icon: React.ElementType;
  }
> = {
  scramble: {
    title: "Word Scramble",
    subtitle: "Giải mã từ vựng theo ký tự xáo trộn",
    tips: "Gõ trực tiếp chữ cái A–Z trên bàn phím, Backspace để xóa và Enter để kiểm tra đáp án.",
    icon: Shuffle,
  },
  blitz: {
    title: "Speed Blitz",
    subtitle: "Phản xạ nghĩa tiếng Việt trong 60 giây",
    tips: "Nhấn nhanh phím 1, 2, 3, 4 tương ứng từng phương án để giữ chuỗi Combo x2.",
    icon: Flame,
  },
  memory: {
    title: "Memory Match",
    subtitle: "Lật cặp thẻ Từ tiếng Anh – Nghĩa",
    tips: "Chọn độ khó 4, 6 hoặc 8 cặp thẻ. Lật ít lượt và nhanh tay để tối đa điểm thưởng.",
    icon: Layers,
  },
  wordle: {
    title: "Wordle English",
    subtitle: "Đoán từ 5 chữ cái trong 6 lượt",
    tips: "Gõ 5 chữ cái rồi nhấn Enter. Xanh lá = đúng vị trí; Vàng = có trong từ nhưng sai vị trí.",
    icon: Grid3X3,
  },
  sentence: {
    title: "Sentence Builder",
    subtitle: "Sắp xếp cụm từ thành câu hoàn chỉnh",
    tips: "Nhấn các thẻ từ theo trật tự ngữ pháp chuẩn và nghe phát âm cả câu sau khi hoàn tất.",
    icon: Puzzle,
  },
  picture: {
    title: "PictoWord Match",
    subtitle: "Nhận diện từ vựng qua ảnh minh họa",
    tips: "Quan sát bối cảnh bức ảnh, bật Gợi ý khi cần và chọn nhanh bằng phím 1–4.",
    icon: ImageIcon,
  },
  audio: {
    title: "Audio Ear Challenge",
    subtitle: "Nghe phát âm bản xứ và chọn từ đúng",
    tips: "Lắng nghe âm đọc chuẩn hoặc tốc độ chậm 0.7x, sau đó chọn từ khớp với phát âm.",
    icon: Headphones,
  },
};

const QUICK_SWITCH_ORDER: GameMode[] = [
  "scramble",
  "blitz",
  "memory",
  "wordle",
  "sentence",
  "picture",
  "audio",
];

export default function GamesPage() {
  const basePool = useGameCatalogStore((s) => s.basePool);
  const isLoadingPool = useGameCatalogStore((s) => Boolean(s.isLoadingPool));
  const poolError = useGameCatalogStore((s) => s.poolError ?? null);
  const hasClientHydrated = useGameCatalogStore((s) => Boolean(s.hasClientHydrated));
  const fetchGameVocabPool = useGameCatalogStore((s) => s.fetchGameVocabPool);
  const markClientHydrated = useGameCatalogStore((s) => s.markClientHydrated);
  const hydrateGamesSessionCache = useGameCatalogStore((s) => s.hydrateGamesSessionCache);
  const clearPoolError = useGameCatalogStore((s) => s.clearPoolError);

  const learned = useVocabularyStore((s) => s.learned);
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

  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const [activeGame, setActiveGameState] = useState<GameMode | null>(() => {
    return useGameCatalogStore.getState().session.activeGame;
  });

  const [selectedDeck, setSelectedDeckState] = useState<VocabDeckType>(() => {
    return useGameCatalogStore.getState().session.selectedDeck;
  });

  const [activeBestScore, setActiveBestScore] = useState(0);

  const setActiveGame = (game: GameMode | null) => {
    setActiveGameState(game);
    useGameCatalogStore.getState().setActiveGame(game);
  };

  useStudyTimeTracker("vocab", { activeCondition: activeGame !== null });

  useEffect(() => {
    markClientHydrated?.();
    if (isAuthPending) return;
    hydrateGamesSessionCache?.(user?.id ?? null);
    const controller = new AbortController();
    void fetchGameVocabPool?.({
      userId: user?.id ?? null,
      signal: controller.signal,
    });
    return () => {
      controller.abort();
    };
  }, [
    isAuthPending,
    user?.id,
    markClientHydrated,
    hydrateGamesSessionCache,
    fetchGameVocabPool,
  ]);

  const handleRetryPool = async () => {
    clearPoolError?.();
    setIsManualRefreshing(true);
    try {
      await fetchGameVocabPool?.({
        forceRefresh: true,
        userId: user?.id ?? null,
      });
    } finally {
      setIsManualRefreshing(false);
    }
  };

  useEffect(() => {
    if (!activeGame) {
      setActiveBestScore(0);
      return;
    }
    const syncActiveRecord = () => {
      setActiveBestScore(getBestRecord(activeGame).bestScore);
    };
    syncActiveRecord();
    window.addEventListener(GAME_RECORD_UPDATED_EVENT, syncActiveRecord);
    return () => {
      window.removeEventListener(GAME_RECORD_UPDATED_EVENT, syncActiveRecord);
    };
  }, [activeGame]);

  const computeDeckPool = useMemo(() => {
    return (deck: VocabDeckType): { pool: any[]; fallbackMessage: string | null } => {
      if (deck === "toeic") {
        const filtered = basePool.filter((w) => (w.difficulty || 1) <= 2);
        return filtered.length >= 8
          ? { pool: filtered, fallbackMessage: null }
          : {
              pool: basePool,
              fallbackMessage: "Bộ TOEIC chưa đủ từ riêng biệt, đang dùng kho tổng hợp.",
            };
      }
      if (deck === "ielts") {
        const filtered = basePool.filter((w) => (w.difficulty || 1) >= 2);
        return filtered.length >= 8
          ? { pool: filtered, fallbackMessage: null }
          : {
              pool: basePool,
              fallbackMessage: "Bộ IELTS chưa đủ từ riêng biệt, đang dùng kho tổng hợp.",
            };
      }
      if (deck === "bookmarks") {
        const favoriteKeys = new Set<string>();
        learned
          .filter((l) => l.isFavorite)
          .forEach((l) => {
            if (l.vocabId) favoriteKeys.add(l.vocabId);
            if (l.word) favoriteKeys.add(l.word.toLowerCase());
          });
        const filtered = basePool.filter(
          (w) => favoriteKeys.has(w.id) || favoriteKeys.has(w.word?.toLowerCase())
        );
        return filtered.length >= 6
          ? { pool: filtered, fallbackMessage: null }
          : {
              pool: basePool,
              fallbackMessage: `Sổ tay yêu thích hiện có ${filtered.length} từ khả dụng (cần tối thiểu 6), đang dùng kho tổng hợp.`,
            };
      }
      if (deck === "weak") {
        const weakKeys = new Set<string>();
        learned
          .filter((l) => (l.proficiency || 0) <= 2 || ((l as any).masteryLevel || 0) <= 2)
          .forEach((l) => {
            if (l.vocabId) weakKeys.add(l.vocabId);
            if (l.word) weakKeys.add(l.word.toLowerCase());
          });
        const filtered = basePool.filter(
          (w) => weakKeys.has(w.id) || weakKeys.has(w.word?.toLowerCase())
        );
        return filtered.length >= 6
          ? { pool: filtered, fallbackMessage: null }
          : {
              pool: basePool,
              fallbackMessage: `Danh sách từ hay quên hiện có ${filtered.length} từ (cần tối thiểu 6), đang dùng kho tổng hợp.`,
            };
      }
      return { pool: basePool, fallbackMessage: null };
    };
  }, [basePool, learned]);

  const { pool: activePool, fallbackMessage } = useMemo(
    () => computeDeckPool(selectedDeck),
    [computeDeckPool, selectedDeck]
  );

  const handleSelectDeck = (deck: VocabDeckType) => {
    setSelectedDeckState(deck);
    useGameCatalogStore.getState().setSelectedDeck(deck);
    const result = computeDeckPool(deck);
    if (result.fallbackMessage) {
      addToast({
        type: "info",
        title: "Kho từ vựng",
        message: result.fallbackMessage,
      });
    }
  };

  const activeMeta = activeGame ? GAME_META_MAP[activeGame] : null;
  const ActiveIcon = activeMeta?.icon;
  const isColdEmptyLoading =
    basePool.length === 0 && (!hasClientHydrated || isAuthPending || isLoadingPool);
  const gameStageReady = topDown([
    false,
    !poolError && (isManualRefreshing || isColdEmptyLoading),
  ]);
  const showGamesSkeleton = !gameStageReady(1);
  const showColdPoolError =
    basePool.length === 0 && !isLoadingPool && Boolean(poolError);

  return (
    <PageEntranceWrapper
      className="min-h-screen bg-canvas pb-24 sm:pb-16 font-sans antialiased"
      suppressHydrationWarning
    >
      <AppTopHeader
        onBack={activeGame ? () => setActiveGame(null) : undefined}
        showGamificationStats={false}
        hideMobileSearch={true}
        rightDesktopContent={
          activeGame ? (
            <button
              type="button"
              onClick={() => setActiveGame(null)}
              className="h-9 px-3 rounded-xl border border-theme bg-surface hover:border-brand text-xs font-semibold text-main inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-brand-text" />
              <span>Về danh mục game</span>
            </button>
          ) : undefined
        }
      >
        <GameSuiteNavTabs />
      </AppTopHeader>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {activeGame === null ? (
          <motion.div
            key="catalog-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <GameHeroBanner
              selectedDeck={selectedDeck}
              onSelectDeck={handleSelectDeck}
              activePoolCount={activePool.length}
            />
            {fallbackMessage && (
              <p className="text-xs text-sub border-l-2 border-amber-400 pl-3">
                {fallbackMessage}
              </p>
            )}
            {poolError && basePool.length > 0 && (
              <div
                role="alert"
                data-testid="games-error-retry"
                className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="truncate">{poolError}</span>
                </div>
                <button
                  type="button"
                  onClick={handleRetryPool}
                  className="px-2.5 py-1 rounded-lg bg-surface border border-theme text-main hover:bg-surface-hover cursor-pointer shrink-0 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Thử lại</span>
                </button>
              </div>
            )}
            {showGamesSkeleton ? (
              <GameCatalogCardsSkeleton />
            ) : showColdPoolError ? (
              <div
                role="alert"
                data-testid="games-error-retry"
                className="p-10 rounded-2xl bg-surface border border-rose-200 dark:border-rose-900/60 text-center space-y-3"
              >
                <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                <p className="text-sm font-semibold text-main">{poolError}</p>
                <button
                  type="button"
                  onClick={handleRetryPool}
                  className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thử lại ngay</span>
                </button>
              </div>
            ) : (
              <GameCatalogGrid
                onSelectGame={(mode) => setActiveGame(mode)}
                selectedDeck={selectedDeck}
                onSelectDeck={handleSelectDeck}
                activePoolCount={activePool.length}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`active-workspace-${activeGame}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
          >
            {/* Left / Primary Interactive Stage (8 cols on Desktop = Zero blank center card) */}
            <div className="lg:col-span-8 min-w-0">
              {activeGame === "picture" && (
                <PictureWordGame onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "audio" && (
                <AudioEarGame pool={activePool} onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "scramble" && (
                <WordScrambleGame pool={activePool} onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "blitz" && (
                <SpeedBlitzGame pool={activePool} onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "memory" && (
                <MemoryMatchGame pool={activePool} onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "wordle" && (
                <WordleEnglishGame pool={activePool} onBack={() => setActiveGame(null)} />
              )}
              {activeGame === "sentence" && (
                <SentenceBuilderGame
                  pool={activePool}
                  onBack={() => setActiveGame(null)}
                  fullWidth={true}
                />
              )}
            </div>

            {/* Right Companion & Session Context Rail (4 cols on Desktop) */}
            <aside
              aria-label="Thông tin ván chơi hiện tại"
              className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-6"
            >
              {activeMeta && ActiveIcon && (
                <div className="space-y-2 pb-5 border-b border-theme">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-text">
                    <ActiveIcon className="w-4 h-4" />
                    <span>Đang chơi</span>
                  </div>
                  <h1 className="text-xl font-bold font-display text-main">
                    {activeMeta.title}
                  </h1>
                  <p className="text-xs text-sub">
                    {activeMeta.subtitle}
                  </p>
                  <div className="pt-2 flex items-start gap-2 text-xs text-sub leading-relaxed">
                    <Keyboard className="w-4 h-4 text-muted-theme shrink-0 mt-0.5" />
                    <span>{activeMeta.tips}</span>
                  </div>
                </div>
              )}

              {/* Live Session Stats & Deck */}
              <div className="space-y-4 pb-5 border-b border-theme">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-theme bg-surface">
                    <div className="text-[0.6875rem] font-medium text-sub flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Kỷ lục trò này</span>
                    </div>
                    <div className="mt-0.5 text-lg font-bold font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {activeBestScore > 0 ? `${activeBestScore} điểm` : "Chưa có"}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-theme bg-surface">
                    <div className="text-[0.6875rem] font-medium text-sub flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      <span>Vàng / XP hiện có</span>
                    </div>
                    <div className="mt-0.5 text-sm font-bold font-display text-main tabular-nums">
                      {(user?.totalXp || 0).toLocaleString()} XP · {user?.coins ?? 100} Vàng
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <GameDeckSelector
                    currentDeck={selectedDeck}
                    onSelectDeck={handleSelectDeck}
                    poolCount={activePool.length}
                  />
                  <span className="text-xs font-medium text-sub tabular-nums">
                    {activePool.length} từ
                  </span>
                </div>
              </div>

              {/* Quick Game Switcher */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-theme">
                  Chuyển nhanh trò chơi khác
                </h2>
                <div className="divide-y divide-[var(--xp-border)]">
                  {QUICK_SWITCH_ORDER.filter((m) => m !== activeGame).map((mode) => {
                    const meta = GAME_META_MAP[mode];
                    const Icon = meta.icon;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setActiveGame(mode)}
                        className="w-full py-2.5 px-2 -mx-2 rounded-xl hover:bg-surface-hover flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 text-brand-text shrink-0" />
                          <span className="text-xs font-semibold text-main truncate">
                            {meta.title}
                          </span>
                        </div>
                        <span className="text-[0.6875rem] text-muted-theme truncate max-w-[8.75rem]">
                          {meta.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </motion.div>
        )}
      </div>
    </PageEntranceWrapper>
  );
}
