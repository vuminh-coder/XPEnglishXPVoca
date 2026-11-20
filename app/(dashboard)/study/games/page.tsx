"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Gamepad2,
  Shuffle,
  Layers,
  Flame,
  Image as ImageIcon,
  Headphones,
  Swords,
  KeyRound,
  AlignLeft,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { GameSuiteNavTabs } from "@/shared/components/layout/nav-tabs/GameSuiteNavTabs";
import {
  GameMode,
  VocabDeckType,
  GameHeroBanner,
  GameCatalogGrid,
  WordScrambleGame,
  MemoryMatchGame,
  WordleEnglishGame,
  SpeedBlitzGame,
  SentenceBuilderGame,
  PictureWordGame,
  AudioEarGame,
} from "@/features/games";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { PageEntranceWrapper, MotionItem } from "@/shared/components/feedback/PageEntranceAnimation";

import { useGameCatalogStore } from "@/stores/gameCatalogStore";

const pageTransitionVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 90,
      damping: 16,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.15 },
  },
} as const;

const GAME_TITLE_MAP: Record<GameMode, { title: string; icon: React.ReactNode }> = {
  picture: { title: "PictoWord", icon: <ImageIcon className="w-3.5 h-3.5 text-cyan-500" /> },
  audio: { title: "Audio Ear", icon: <Headphones className="w-3.5 h-3.5 text-emerald-500" /> },
  scramble: { title: "Word Scramble", icon: <Shuffle className="w-3.5 h-3.5 text-[#0059bb]" /> },
  blitz: { title: "Speed Blitz", icon: <Flame className="w-3.5 h-3.5 text-amber-500" /> },
  memory: { title: "Memory Match", icon: <Layers className="w-3.5 h-3.5 text-emerald-500" /> },
  wordle: { title: "Wordle", icon: <KeyRound className="w-3.5 h-3.5 text-purple-500" /> },
  sentence: { title: "Sentence Builder", icon: <AlignLeft className="w-3.5 h-3.5 text-indigo-500" /> },
};

export default function GamesPage() {
  const { basePool, fetchGameVocabPool } = useGameCatalogStore();

  const [activeGame, setActiveGameState] = useState<GameMode | null>(() => {
    return useGameCatalogStore.getState().session.activeGame;
  });

  const setActiveGame = (game: GameMode | null) => {
    setActiveGameState(game);
    useGameCatalogStore.getState().setActiveGame(game);
  };

  const [selectedDeck, setSelectedDeckState] = useState<VocabDeckType>(() => {
    return useGameCatalogStore.getState().session.selectedDeck;
  });

  const setSelectedDeck = (deck: VocabDeckType) => {
    setSelectedDeckState(deck);
    useGameCatalogStore.getState().setSelectedDeck(deck);
  };

  const [activePool, setActivePool] = useState<any[]>(() => {
    return useGameCatalogStore.getState().basePool;
  });
  const { addToast } = useNotificationStore();

  // Track study time when playing mini-games
  useStudyTimeTracker("vocab", { activeCondition: activeGame !== null });

  // Background SWR fetch to revalidate vocabulary pool if needed
  useEffect(() => {
    fetchGameVocabPool();
  }, [fetchGameVocabPool]);

  // Update active pool whenever selected deck or base pool changes
  useEffect(() => {
    if (basePool.length === 0) return;

    if (selectedDeck === "all") {
      setActivePool(basePool);
    } else if (selectedDeck === "toeic") {
      const filtered = basePool.filter((w) => (w.difficulty || 1) <= 2);
      if (filtered.length >= 8) {
        setActivePool(filtered);
      } else {
        setActivePool(basePool);
        addToast({ type: "info", title: "Kho từ", message: "Bộ TOEIC chưa đủ từ, đang dùng kho tổng hợp." });
      }
    } else if (selectedDeck === "ielts") {
      const filtered = basePool.filter((w) => (w.difficulty || 1) >= 2);
      if (filtered.length >= 8) {
        setActivePool(filtered);
      } else {
        setActivePool(basePool);
        addToast({ type: "info", title: "Kho từ", message: "Bộ IELTS chưa đủ từ, đang dùng kho tổng hợp." });
      }
    } else if (selectedDeck === "bookmarks") {
      const learned = useVocabularyStore.getState().learned;
      const favSet = new Set(
        learned
          .filter((l) => l.isFavorite)
          .map((l) => l.vocabId || l.word?.toLowerCase())
      );
      const filtered = basePool.filter(
        (w) => favSet.has(w.id) || favSet.has(w.word?.toLowerCase())
      );
      if (filtered.length >= 6) {
        setActivePool(filtered);
      } else {
        setActivePool(basePool);
        addToast({ type: "info", title: "Sổ tay", message: `Sổ tay yêu thích chỉ có ${filtered.length} từ. Hãy gắn sao thêm từ vựng, hiện đang dùng kho tổng hợp.` });
      }
    } else if (selectedDeck === "weak") {
      const learned = useVocabularyStore.getState().learned;
      const weakSet = new Set(
        learned
          .filter((l) => (l.proficiency || 0) <= 2 || ((l as any).masteryLevel || 0) <= 2)
          .map((l) => l.vocabId || l.word?.toLowerCase())
      );
      const filtered = basePool.filter(
        (w) => weakSet.has(w.id) || weakSet.has(w.word?.toLowerCase())
      );
      if (filtered.length >= 6) {
        setActivePool(filtered);
      } else {
        setActivePool(basePool);
        addToast({ type: "info", title: "Ôn tập", message: `Chỉ có ${filtered.length} từ hay quên. Hãy ôn tập thêm, hiện đang dùng kho tổng hợp.` });
      }
    }
  }, [selectedDeck, basePool, addToast]);


  return (
    <PageEntranceWrapper className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] space-y-4 pb-28 sm:pb-36 font-sans antialiased" suppressHydrationWarning>
      {/* 1. Universal Top Navigation & Action Header (Dashboard Standard - Max 4 Tabs) */}
      <AppTopHeader
        onBack={activeGame ? () => setActiveGame(null) : undefined}
        showGamificationStats={false}
        hideMobileSearch={true}
        rightDesktopContent={
          activeGame ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800 text-[#0059bb] dark:text-sky-300 text-xs font-bold font-display shadow-2xs">
                {GAME_TITLE_MAP[activeGame].icon}
                <span>{GAME_TITLE_MAP[activeGame].title}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 border-b-2 border-b-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer font-display shadow-2xs active:translate-y-[1px]"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#0059bb]" />
                <span>Đổi trò chơi</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/study/pvp"
                className="h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004ba0] border border-transparent border-b-2 border-b-[#003d82] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer active:translate-y-[1px] shrink-0 font-display"
              >
                <Swords className="w-3.5 h-3.5 text-sky-200" />
                <span>Đấu Trường 1v1</span>
              </Link>
            </div>
          )
        }
      >
        <GameSuiteNavTabs />
      </AppTopHeader>

      {/* 2. Fluid Ultra-Wide Main Container */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 sm:space-y-6 pt-1">
        <AnimatePresence mode="wait">
          {activeGame === "picture" && (
            <motion.div
              key="picture-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-xl mx-auto"
            >
              <PictureWordGame onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "audio" && (
            <motion.div
              key="audio-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-2xl mx-auto"
            >
              <AudioEarGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "scramble" && (
            <motion.div
              key="scramble-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-2xl mx-auto"
            >
              <WordScrambleGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "blitz" && (
            <motion.div
              key="blitz-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-xl mx-auto"
            >
              <SpeedBlitzGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "memory" && (
            <motion.div
              key="memory-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-2xl mx-auto"
            >
              <MemoryMatchGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "wordle" && (
            <motion.div
              key="wordle-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-lg mx-auto"
            >
              <WordleEnglishGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === "sentence" && (
            <motion.div
              key="sentence-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="max-w-2xl mx-auto"
            >
              <SentenceBuilderGame pool={activePool} onBack={() => setActiveGame(null)} />
            </motion.div>
          )}

          {activeGame === null && (
            <motion.div
              key="menu-panel"
              variants={pageTransitionVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="space-y-4 sm:space-y-6"
            >
              {/* Hero Spotlight Stage */}
              <GameHeroBanner />

              {/* Game Cards Bento Grid with Integrated Studio Toolbar */}
              <GameCatalogGrid
                onSelectGame={(mode) => setActiveGame(mode)}
                selectedDeck={selectedDeck}
                onSelectDeck={setSelectedDeck}
                activePoolCount={activePool.length}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageEntranceWrapper>
  );
}
