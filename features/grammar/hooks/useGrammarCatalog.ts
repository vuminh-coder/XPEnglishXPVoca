"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { GRAMMAR_TOPICS } from "../data/grammarTopics";
import { useUserStore } from "@/stores/userStore";
import { useGrammarProgressStore, GrammarFilterLevel } from "@/stores/grammarProgressStore";

export type { GrammarFilterLevel };

const EDITORIAL_ROW_SIZE = 5;

export function useGrammarCatalog() {
  const userId = useUserStore((s) => s.user?.id || null);
  const activeLevel = useGrammarProgressStore((s) => s.catalogFilters.activeLevel);
  const setActiveLevel = useGrammarProgressStore((s) => s.setActiveLevel);
  const searchQuery = useGrammarProgressStore((s) => s.catalogFilters.searchQuery);
  const setSearchQuery = useGrammarProgressStore((s) => s.setSearchQuery);

  const isLoadingProgress = useGrammarProgressStore((s) => s.isLoadingProgress);

  const {
    completedTopicIds,
    inProgressTopicIds,
    getTopicStatus,
    getCompletedCount,
    getAverageAccuracy,
    fetchServerProgress,
  } = useGrammarProgressStore();

  useEffect(() => {
    void fetchServerProgress(userId);
  }, [fetchServerProgress, userId]);

  // Timer refs cleaned up on unmount to prevent stale state updates
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const basicTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intermediateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advancedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
      if (basicTimerRef.current) clearTimeout(basicTimerRef.current);
      if (intermediateTimerRef.current) clearTimeout(intermediateTimerRef.current);
      if (advancedTimerRef.current) clearTimeout(advancedTimerRef.current);
    };
  }, []);

  // Fast 180ms Shimmer Sweep state between level tabs (0px CLS)
  const [isSwitchingCategory, setIsSwitchingCategory] = useState(false);

  const handleSelectLevelTab = useCallback(
    (level: GrammarFilterLevel) => {
      if (level === activeLevel) return;
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
      setIsSwitchingCategory(true);
      setActiveLevel(level);
      switchTimerRef.current = setTimeout(() => {
        setIsSwitchingCategory(false);
        switchTimerRef.current = null;
      }, 180);
    },
    [activeLevel, setActiveLevel]
  );

  // Shuffle Seeds for 3 Curated Rows (matching Dictation's handleShuffleBasic/Advanced)
  const [basicSeed, setBasicSeed] = useState(0);
  const [intermediateSeed, setIntermediateSeed] = useState(0);
  const [advancedSeed, setAdvancedSeed] = useState(0);

  const [isShufflingBasic, setIsShufflingBasic] = useState(false);
  const [isShufflingIntermediate, setIsShufflingIntermediate] = useState(false);
  const [isShufflingAdvanced, setIsShufflingAdvanced] = useState(false);

  const handleShuffleBasic = useCallback(() => {
    if (basicTimerRef.current) clearTimeout(basicTimerRef.current);
    setIsShufflingBasic(true);
    setBasicSeed((s) => s + 1);
    basicTimerRef.current = setTimeout(() => {
      setIsShufflingBasic(false);
      basicTimerRef.current = null;
    }, 180);
  }, []);

  const handleShuffleIntermediate = useCallback(() => {
    if (intermediateTimerRef.current) clearTimeout(intermediateTimerRef.current);
    setIsShufflingIntermediate(true);
    setIntermediateSeed((s) => s + 1);
    intermediateTimerRef.current = setTimeout(() => {
      setIsShufflingIntermediate(false);
      intermediateTimerRef.current = null;
    }, 180);
  }, []);

  const handleShuffleAdvanced = useCallback(() => {
    if (advancedTimerRef.current) clearTimeout(advancedTimerRef.current);
    setIsShufflingAdvanced(true);
    setAdvancedSeed((s) => s + 1);
    advancedTimerRef.current = setTimeout(() => {
      setIsShufflingAdvanced(false);
      advancedTimerRef.current = null;
    }, 180);
  }, []);

  // Level collections (20 topics per tier)
  const allBasicTopics = useMemo(
    () => GRAMMAR_TOPICS.filter((t) => t.level === "basic"),
    []
  );

  const allIntermediateTopics = useMemo(
    () => GRAMMAR_TOPICS.filter((t) => t.level === "intermediate"),
    []
  );

  const allAdvancedTopics = useMemo(
    () => GRAMMAR_TOPICS.filter((t) => t.level === "advanced"),
    []
  );

  const completedTopics = useMemo(
    () => GRAMMAR_TOPICS.filter((t) => completedTopicIds.includes(t.id)),
    [completedTopicIds]
  );

  // 5 Curated Cards per row (matching 5-column Unboxed Editorial grid of Reading & Dictation)
  const sliceEditorialRow = (pool: typeof GRAMMAR_TOPICS, seed: number) => {
    if (pool.length === 0) return [];
    const offset = (seed * EDITORIAL_ROW_SIZE) % Math.max(1, pool.length);
    const sliced = pool.slice(offset, offset + EDITORIAL_ROW_SIZE);
    if (sliced.length < EDITORIAL_ROW_SIZE && pool.length >= EDITORIAL_ROW_SIZE) {
      return [...sliced, ...pool.slice(0, EDITORIAL_ROW_SIZE - sliced.length)];
    }
    return sliced;
  };

  const displayedBasicTopics = useMemo(
    () => sliceEditorialRow(allBasicTopics, basicSeed),
    [allBasicTopics, basicSeed]
  );

  const displayedIntermediateTopics = useMemo(
    () => sliceEditorialRow(allIntermediateTopics, intermediateSeed),
    [allIntermediateTopics, intermediateSeed]
  );

  const displayedAdvancedTopics = useMemo(
    () => sliceEditorialRow(allAdvancedTopics, advancedSeed),
    [allAdvancedTopics, advancedSeed]
  );

  const counts = useMemo(() => {
    return {
      all: GRAMMAR_TOPICS.length,
      basic: allBasicTopics.length,
      intermediate: allIntermediateTopics.length,
      advanced: allAdvancedTopics.length,
      completed: completedTopicIds.length,
    };
  }, [allBasicTopics.length, allIntermediateTopics.length, allAdvancedTopics.length, completedTopicIds.length]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return GRAMMAR_TOPICS.filter((t) => {
      const matchesLevel =
        activeLevel === "all" ||
        (activeLevel === "completed"
          ? completedTopicIds.includes(t.id)
          : t.level === activeLevel);

      if (!matchesLevel) return false;
      if (!q) return true;

      return (
        t.name.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.focus.toLowerCase().includes(q)
      );
    });
  }, [activeLevel, searchQuery, completedTopicIds]);

  const stats = useMemo(() => {
    const completed = getCompletedCount();
    const total = GRAMMAR_TOPICS.length;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const accuracy = getAverageAccuracy();

    return {
      total,
      completed,
      progressPercent,
      accuracy,
    };
  }, [getCompletedCount, getAverageAccuracy]);

  // Next recommended topic for Smart Header CTA (prioritizes in_progress > unstarted > first)
  const nextRecommendedTopic = useMemo(() => {
    const inProgress = GRAMMAR_TOPICS.find((t) => inProgressTopicIds.includes(t.id));
    if (inProgress) return inProgress;

    const unstarted = GRAMMAR_TOPICS.find(
      (t) => !completedTopicIds.includes(t.id) && !inProgressTopicIds.includes(t.id)
    );
    if (unstarted) return unstarted;

    return GRAMMAR_TOPICS[0];
  }, [inProgressTopicIds, completedTopicIds]);

  return {
    activeLevel,
    setActiveLevel,
    searchQuery,
    setSearchQuery,
    filteredTopics,
    counts,
    stats,
    isLoadingProgress,
    getTopicStatus,
    // Dictation-style Curated Rows & Shuffles
    isSwitchingCategory,
    handleSelectLevelTab,
    allBasicTopics,
    allIntermediateTopics,
    allAdvancedTopics,
    completedTopics,
    displayedBasicTopics,
    displayedIntermediateTopics,
    displayedAdvancedTopics,
    handleShuffleBasic,
    handleShuffleIntermediate,
    handleShuffleAdvanced,
    isShufflingBasic,
    isShufflingIntermediate,
    isShufflingAdvanced,
    nextRecommendedTopic,
  };
}

