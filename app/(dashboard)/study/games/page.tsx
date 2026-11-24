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
  const { basePool, fetchGameVocabPool } = useGameCatalogStore();
  const learned = useVocabularyStore((s) => s.learned);
  const user = useUserStore((s) => s.user);
  const { addToast } = useNotificationStore();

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
    fetchGameVocabPool();
  }, [fetchGameVocabPool]);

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

  return (
    <PageEntranceWrapper
      className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-24 sm:pb-16 font-sans antialiased"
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
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0059bb] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#0059bb]" />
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
              <p className="text-xs text-slate-500 dark:text-slate-400 border-l-2 border-amber-400 pl-3">
                {fallbackMessage}
              </p>
            )}
            <GameCatalogGrid
              onSelectGame={(mode) => setActiveGame(mode)}
              selectedDeck={selectedDeck}
              onSelectDeck={handleSelectDeck}
              activePoolCount={activePool.length}
            />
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
              className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800 lg:pl-7 space-y-6"
            >
              {activeMeta && ActiveIcon && (
                <div className="space-y-2 pb-5 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0059bb]">
                    <ActiveIcon className="w-4 h-4" />
                    <span>Đang chơi</span>
                  </div>
                  <h1 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                    {activeMeta.title}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeMeta.subtitle}
                  </p>
                  <div className="pt-2 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <Keyboard className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{activeMeta.tips}</span>
                  </div>
                </div>
              )}

              {/* Live Session Stats & Deck */}
              <div className="space-y-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Kỷ lục trò này</span>
                    </div>
                    <div className="mt-0.5 text-lg font-bold font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {activeBestScore > 0 ? `${activeBestScore} điểm` : "Chưa có"}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      <span>Vàng / XP hiện có</span>
                    </div>
                    <div className="mt-0.5 text-sm font-bold font-display text-slate-900 dark:text-white tabular-nums">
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
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {activePool.length} từ
                  </span>
                </div>
              </div>

              {/* Quick Game Switcher */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Chuyển nhanh trò chơi khác
                </h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {QUICK_SWITCH_ORDER.filter((m) => m !== activeGame).map((mode) => {
                    const meta = GAME_META_MAP[mode];
                    const Icon = meta.icon;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setActiveGame(mode)}
                        className="w-full py-2.5 px-2 -mx-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800/60 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 text-[#0059bb] shrink-0" />
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {meta.title}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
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
