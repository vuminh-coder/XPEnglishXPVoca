"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { Wand2, X, BookOpen, ArrowLeft, AlertCircle, RotateCcw } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MOCK_EXAM_PAPERS,
  ExamPaper,
  SkillType,
  AdaptiveExamPrepSkeleton,
  ExamCategorySlug,
  ExamCategorySummary,
  ExamPaperCatalogCard,
  getDefaultExamCategories,
  normalizeExamCategorySlug,
} from "@/features/exam-prep";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  calculateExamResult,
  ExamResultSummary,
  UserExamAnswers,
} from "@/features/exam-prep/utils/examScoringEngine";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import {
  EditorialCarouselRow,
  EDITORIAL_GRID_5_CLASS,
} from "@/features/listening/components/EditorialMediaCatalog";

// Extracted Sub-Components
import { ExamConfiguratorBanner } from "@/features/exam-prep/components/hub/ExamConfiguratorBanner";
import { ExamFilterToolbar } from "@/features/exam-prep/components/hub/ExamFilterToolbar";
import { ExamPaperCard } from "@/features/exam-prep/components/hub/ExamPaperCard";
import { ExamWorkspaceTopBar } from "@/features/exam-prep/components/workspace/ExamWorkspaceTopBar";
import { ExamQuestionWorkspace } from "@/features/exam-prep/components/workspace/ExamQuestionWorkspace";
import {
  ExamDesktopAnswerSheet,
  ExamMobileAnswerDrawer,
} from "@/features/exam-prep/components/workspace/ExamAnswerSheet";
import { ExamMobileThumbBar } from "@/features/exam-prep/components/workspace/ExamMobileThumbBar";
import { ExamSubmitConfirmModal } from "@/features/exam-prep/components/shared/ExamSubmitConfirmModal";
import {
  buildExamCategoriesSwrKey,
  buildExamCategoryPageCacheKey,
  mergeDedupeExamPapers,
  resolveCachedExamPagesChain,
  useExamCatalogStore,
} from "@/stores/examCatalogStore";
import { inOrder, topDown } from "@/shared/lib/topDown";
import {
  ExamCategoryRowsSkeleton,
  ExamCategorySectionSkeleton,
  ExamSectionCardsSkeleton,
} from "@/features/exam-prep/components/skeletons";
import { ExamPaperCardShimmer } from "@/features/exam-prep/components/skeletons/ExamCategoryRowsSkeleton";

const EXAM_SECTION_PAGE_SIZE = 15;
const ALL_EXAM_CATEGORY_LIMIT = 50;

interface ExamCategoryFetchState {
  status: "loading" | "success" | "error";
  items: ExamPaperCatalogCard[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

function readExamCategoryFromUrl(): ExamCategorySlug | "all" | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("category");
    if (!raw) return null;
    return normalizeExamCategorySlug(raw);
  } catch {
    return null;
  }
}

function ExamPrepContent() {
  const {
    user,
    isAuthenticated,
    hasCheckedSession,
    isCheckingSession,
    awardXp,
    awardCoins,
    addPracticeTime,
  } = useUserStore();
  const isAuthResolved =
    hasCheckedSession || (isAuthenticated && isAuthenticatedUserId(user?.id));
  const cacheUserId =
    isAuthResolved && isAuthenticated && isAuthenticatedUserId(user?.id)
      ? user!.id!
      : null;
  const showCardProgress = !isCheckingSession && isAuthResolved;
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed, setHideBottomNav } = useUiStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  // SWR In-Memory + sessionStorage Persistent Catalog State
  const {
    hasClientHydrated,
    categoriesByKey,
    categoryExamsCache,
    examPapers,
    selectedExam,
    activeMode,
    filters,
    fetchExamCategories,
    fetchExamCategoryPapers,
    fetchExamDetail,
    startExam,
    quitExamToHub,
    setLastSubmittedResult,
    setFilterType,
    setSelectedCategory: setStoreSelectedCategory,
    setSearchQuery,
    setConfigMode,
    toggleSkill,
    setAiTopic,
    setAiTargetScore,
    setAiQuestionCount,
    markExamCachesStale,
  } = useExamCatalogStore();

  const {
    filterType,
    selectedCategory: storeSelectedCategory,
    searchQuery,
    configMode,
    activeSkills,
    aiTopic,
    aiTargetScore,
    aiQuestionCount,
  } = filters;

  const hasMounted = typeof window !== "undefined" ? hasClientHydrated : false;
  const [urlCategoryOverride, setUrlCategoryOverride] = useState<
    ExamCategorySlug | "all" | null
  >(() => (typeof window !== "undefined" ? readExamCategoryFromUrl() : null));
  const [manualRefreshTick, setManualRefreshTick] = useState(0);

  useEffect(() => {
    const store = useExamCatalogStore.getState();
    store.hydrateExamSessionCaches();
    store.markClientHydrated();
    if (store.activeMode === "REPORT") {
      store.quitExamToHub();
    }
  }, []);

  const effectiveCategory: ExamCategorySlug | "all" =
    urlCategoryOverride ?? storeSelectedCategory;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readExamCategoryFromUrl() ?? "all";
      setUrlCategoryOverride(null);
      setStoreSelectedCategory(fromUrl);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setStoreSelectedCategory]);

  const buildCategoryHref = useCallback((slug: ExamCategorySlug | "all") => {
    if (typeof window === "undefined") {
      return slug === "all"
        ? "/study/exam-prep"
        : `/study/exam-prep?category=${encodeURIComponent(slug)}`;
    }
    const url = new URL(window.location.href);
    if (slug === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", slug);
    }
    const qs = url.searchParams.toString();
    return `${url.pathname}${qs ? `?${qs}` : ""}`;
  }, []);

  const selectCategory = useCallback(
    (slug: ExamCategorySlug | "all") => {
      setUrlCategoryOverride(null);
      setStoreSelectedCategory(slug);
      if (typeof window !== "undefined") {
        try {
          window.history.pushState(window.history.state, "", buildCategoryHref(slug));
        } catch {}
      }
    },
    [setStoreSelectedCategory, buildCategoryHref]
  );

  // Live Workspace Local Run State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserExamAnswers>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<
    Record<string, boolean>
  >({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] =
    useState<boolean>(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(true);
  const [showMobileWorkspaceSheet, setShowMobileWorkspaceSheet] =
    useState<boolean>(false);

  // AI Generation & Submit Locks
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [isSubmittingExam, setIsSubmittingExam] = useState<boolean>(false);
  const autoSubmitRef = useRef<() => void>(() => {});
  const autoSubmittedForExamRef = useRef<string | null>(null);

  const isDefaultCarouselMode =
    filterType === "ALL" &&
    searchQuery.trim() === "" &&
    effectiveCategory === "all";

  // Categories summary from SWR store / curated baseline
  const categorySummaryData = useMemo(() => {
    const key = buildExamCategoriesSwrKey(cacheUserId);
    const entry = hasMounted ? categoriesByKey[key] : undefined;
    if (entry && entry.userId === cacheUserId && entry.data?.categories?.length) {
      return entry.data;
    }
    const defs = getDefaultExamCategories();
    return {
      categories: defs,
      totalExams: defs.reduce((s, c) => s + c.examsCount, 0),
      attemptedExamsCount: 0,
    };
  }, [hasMounted, categoriesByKey, cacheUserId]);

  const orderedCategories = useMemo<ExamCategorySummary[]>(
    () =>
      [...categorySummaryData.categories].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      ),
    [categorySummaryData.categories]
  );

  const overviewSignature = useMemo(
    () => `overview__${cacheUserId || "guest"}`,
    [cacheUserId]
  );

  const singleFilterSignature = useMemo(
    () =>
      `${effectiveCategory}__${filterType}__${searchQuery.trim().toLowerCase()}__${cacheUserId || "guest"}`,
    [effectiveCategory, filterType, searchQuery, cacheUserId]
  );

  const readCachedOverviewMap = useCallback(
    (cats: ExamCategorySummary[]) => {
      const store = useExamCatalogStore.getState();
      const map: Record<string, ExamCategoryFetchState> = {};
      let anyHit = false;
      for (const cat of cats) {
        const chain = resolveCachedExamPagesChain(store.categoryExamsCache, {
          category: cat.slug,
          type: "ALL",
          search: "",
          limit: EXAM_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        if (chain) {
          anyHit = true;
          map[cat.slug] = {
            status: "success",
            items: chain.items,
            total: chain.total,
            loadedPage: chain.loadedPage,
            hasMore: chain.hasMore,
          };
        }
      }
      return { map, anyHit };
    },
    [cacheUserId]
  );

  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, ExamCategoryFetchState>>
  >(() => {
    if (!hasMounted || !isDefaultCarouselMode) return {};
    const { map, anyHit } = readCachedOverviewMap(orderedCategories);
    if (!anyHit) return {};
    const initialMap: Record<string, ExamCategoryFetchState> = {};
    for (const cat of orderedCategories) {
      initialMap[cat.slug] = map[cat.slug] ?? {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      };
    }
    return { [overviewSignature]: initialMap };
  });

  const [singleViewState, setSingleViewState] = useState<{
    signature: string;
    state: ExamCategoryFetchState;
  } | null>(() => {
    if (!hasMounted || isDefaultCarouselMode) return null;
    const snap = useExamCatalogStore
      .getState()
      .getCachedExamCategoryPapersSnapshot({
        category: effectiveCategory,
        type: effectiveCategory === "all" ? filterType : "ALL",
        search: searchQuery.trim(),
        limit: ALL_EXAM_CATEGORY_LIMIT,
        userId: cacheUserId,
      });
    if (!snap) return null;
    return {
      signature: singleFilterSignature,
      state: {
        status: "success",
        items: snap.data.exams,
        total: snap.data.total,
        loadedPage: 1,
        hasMore: false,
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());
  const lastManualTickRef = useRef(0);

  const commitSectionState = useCallback(
    (sig: string, slug: string, next: ExamCategoryFetchState) => {
      setSectionStatesBySig((prev) => ({
        ...prev,
        [sig]: {
          ...(prev[sig] || {}),
          [slug]: next,
        },
      }));
    },
    []
  );

  const idParam = searchParams?.get("id") || searchParams?.get("examId") || "";

  // Strict top-down SWR + sequential category reveal loader
  useEffect(() => {
    if (idParam) return;

    const store = useExamCatalogStore.getState();
    store.hydrateExamSessionCaches();

    if (isCheckingSession && !isAuthResolved) {
      return;
    }

    const forceTriggered = manualRefreshTick > lastManualTickRef.current;
    lastManualTickRef.current = manualRefreshTick;

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useExamCatalogStore.getState();
      const catsSnapshot = latestStore.getCachedExamCategoriesSnapshot(cacheUserId);
      if (!catsSnapshot || catsSnapshot.isStale || forceTriggered) {
        void fetchExamCategories({
          userId: cacheUserId,
          forceRefresh: Boolean(catsSnapshot?.isStale || forceTriggered),
          signal,
        }).catch(() => {});
      }

      if (!isDefaultCarouselMode) {
        const queryCategory =
          effectiveCategory !== "all" && filterType === "ALL"
            ? effectiveCategory
            : "all";
        const singleSnap = latestStore.getCachedExamCategoryPapersSnapshot({
          category: queryCategory,
          type: filterType,
          search: searchQuery.trim(),
          limit: ALL_EXAM_CATEGORY_LIMIT,
          userId: cacheUserId,
        });

        if (singleSnap && !forceTriggered) {
          setSingleViewState({
            signature: singleFilterSignature,
            state: {
              status: "success",
              items: singleSnap.data.exams,
              total: singleSnap.data.total,
              loadedPage: 1,
              hasMore: false,
            },
          });
          if (singleSnap.isFresh) return;
        } else if (!singleSnap) {
          setSingleViewState({
            signature: singleFilterSignature,
            state: {
              status: "loading",
              items: [],
              total: 0,
              loadedPage: 0,
              hasMore: false,
            },
          });
        }

        void fetchExamCategoryPapers(
          {
            category: queryCategory,
            type: filterType,
            search: searchQuery.trim(),
            limit: ALL_EXAM_CATEGORY_LIMIT,
            userId: cacheUserId,
          },
          { forceRefresh: Boolean(singleSnap?.isStale || forceTriggered), signal }
        ).then(
          (res) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            setSingleViewState({
              signature: singleFilterSignature,
              state: {
                status: "success",
                items: res.exams,
                total: res.total,
                loadedPage: 1,
                hasMore: false,
              },
            });
          },
          (err) => {
            if (
              signal.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== currentGen
            ) {
              return;
            }
            if (singleSnap) return;
            setSingleViewState({
              signature: singleFilterSignature,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 0,
                hasMore: false,
                error: "Chưa tải được danh sách bộ đề này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const categoriesToLoad = catsSnapshot?.data?.categories?.length
        ? [...catsSnapshot.data.categories].sort(
            (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
          )
        : getDefaultExamCategories();

      const chainsBySlug: Record<
        string,
        ReturnType<typeof resolveCachedExamPagesChain>
      > = {};
      const initialMap: Record<string, ExamCategoryFetchState> = {};
      let allFresh = !forceTriggered;

      for (const cat of categoriesToLoad) {
        const chain = resolveCachedExamPagesChain(latestStore.categoryExamsCache, {
          category: cat.slug,
          type: "ALL",
          search: "",
          limit: EXAM_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        chainsBySlug[cat.slug] = chain;
        if (chain) {
          initialMap[cat.slug] = {
            status: "success",
            items: chain.items,
            total: chain.total,
            loadedPage: chain.loadedPage,
            hasMore: chain.hasMore,
          };
          if (chain.isStale) allFresh = false;
        } else {
          initialMap[cat.slug] = {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
          };
          allFresh = false;
        }
      }

      setSectionStatesBySig((prev) => ({
        ...prev,
        [overviewSignature]: initialMap,
      }));

      if (allFresh) return;

      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const cat of categoriesToLoad) {
        const chain = chainsBySlug[cat.slug];
        if (chain?.isFresh && !forceTriggered) {
          previousReveal = inOrder(previousReveal, Promise.resolve());
          continue;
        }

        const catPromise = fetchExamCategoryPapers(
          {
            category: cat.slug,
            type: "ALL",
            search: "",
            page: 1,
            limit: EXAM_SECTION_PAGE_SIZE,
            userId: cacheUserId,
          },
          { forceRefresh: Boolean(chain?.isStale || forceTriggered), signal }
        ).then(
          (res) => ({ ok: true as const, res }),
          (err) => ({ ok: false as const, err })
        );

        previousReveal = inOrder(previousReveal, catPromise).then((outcome) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          if (outcome.ok) {
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[overviewSignature] || {};
              const existing = currentSigMap[cat.slug];
              if (
                existing &&
                existing.status === "success" &&
                !forceTriggered &&
                existing.loadedPage > 1 &&
                existing.items.length > outcome.res.exams.length
              ) {
                const merged = mergeDedupeExamPapers(
                  existing.items,
                  outcome.res.exams
                );
                const nextTotal = Math.max(outcome.res.total, merged.length);
                return {
                  ...prev,
                  [overviewSignature]: {
                    ...currentSigMap,
                    [cat.slug]: {
                      ...existing,
                      items: merged,
                      total: nextTotal,
                      hasMore: merged.length < nextTotal && Boolean(existing.hasMore),
                    },
                  },
                };
              }
              const items = outcome.res.exams;
              const nextTotal = Math.max(outcome.res.total, items.length);
              const nextHasMore =
                typeof outcome.res.hasMore === "boolean"
                  ? outcome.res.hasMore && items.length < nextTotal
                  : items.length < nextTotal;
              return {
                ...prev,
                [overviewSignature]: {
                  ...currentSigMap,
                  [cat.slug]: {
                    status: "success",
                    items,
                    total: nextTotal,
                    loadedPage: 1,
                    hasMore: nextHasMore,
                  },
                },
              };
            });
          } else {
            if (isAbortError(outcome.err) || chain) return;
            commitSectionState(overviewSignature, cat.slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 0,
              hasMore: false,
              error: "Chưa tải được mục đề thi này. Hãy thử lại.",
            });
          }
        });
      }
    };

    if (!searchQuery.trim()) {
      run();
      return () => {
        controller.abort();
      };
    }

    const timer = setTimeout(run, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    idParam,
    isDefaultCarouselMode,
    effectiveCategory,
    filterType,
    searchQuery,
    cacheUserId,
    isAuthResolved,
    isCheckingSession,
    overviewSignature,
    singleFilterSignature,
    manualRefreshTick,
    fetchExamCategories,
    fetchExamCategoryPapers,
    commitSectionState,
  ]);

  const retryCategory = useCallback(
    (slug: ExamCategorySlug) => {
      commitSectionState(overviewSignature, slug, {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      });

      void fetchExamCategoryPapers(
        {
          category: slug,
          type: "ALL",
          search: "",
          page: 1,
          limit: EXAM_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        },
        { forceRefresh: true }
      ).then(
        (res) => {
          const items = res.exams;
          const nextTotal = Math.max(res.total, items.length);
          const nextHasMore =
            typeof res.hasMore === "boolean"
              ? res.hasMore && items.length < nextTotal
              : items.length < nextTotal;
          commitSectionState(overviewSignature, slug, {
            status: "success",
            items,
            total: nextTotal,
            loadedPage: 1,
            hasMore: nextHasMore,
          });
        },
        () => {
          commitSectionState(overviewSignature, slug, {
            status: "error",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
            error: "Chưa tải được mục đề thi này. Hãy thử lại.",
          });
        }
      );
    },
    [overviewSignature, commitSectionState, fetchExamCategoryPapers, cacheUserId]
  );

  const retrySingleView = useCallback(() => {
    const queryCategory =
      effectiveCategory !== "all" && filterType === "ALL"
        ? effectiveCategory
        : "all";
    setSingleViewState({
      signature: singleFilterSignature,
      state: {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      },
    });

    void fetchExamCategoryPapers(
      {
        category: queryCategory,
        type: filterType,
        search: searchQuery.trim(),
        limit: ALL_EXAM_CATEGORY_LIMIT,
        userId: cacheUserId,
      },
      { forceRefresh: true }
    ).then(
      (res) => {
        setSingleViewState({
          signature: singleFilterSignature,
          state: {
            status: "success",
            items: res.exams,
            total: res.total,
            loadedPage: 1,
            hasMore: false,
          },
        });
      },
      () => {
        setSingleViewState({
          signature: singleFilterSignature,
          state: {
            status: "error",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
            error: "Chưa tải được danh sách bộ đề này. Hãy thử lại.",
          },
        });
      }
    );
  }, [
    effectiveCategory,
    filterType,
    searchQuery,
    cacheUserId,
    singleFilterSignature,
    fetchExamCategoryPapers,
  ]);

  const activeOverviewStates = useMemo<Record<string, ExamCategoryFetchState>>(() => {
    const localMap = sectionStatesBySig[overviewSignature];
    const resolved: Record<string, ExamCategoryFetchState> = {};
    const expectedScope = cacheUserId?.trim() || null;
    for (const cat of orderedCategories) {
      if (localMap?.[cat.slug]) {
        resolved[cat.slug] = localMap[cat.slug];
        continue;
      }
      if (hasMounted) {
        const chain = resolveCachedExamPagesChain(categoryExamsCache, {
          category: cat.slug,
          type: "ALL",
          search: "",
          limit: EXAM_SECTION_PAGE_SIZE,
          userId: expectedScope,
        });
        if (chain) {
          resolved[cat.slug] = {
            status: "success",
            items: chain.items,
            total: chain.total,
            loadedPage: chain.loadedPage,
            hasMore: chain.hasMore,
          };
          continue;
        }
      }
      resolved[cat.slug] = {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      };
    }
    return resolved;
  }, [
    sectionStatesBySig,
    overviewSignature,
    orderedCategories,
    hasMounted,
    cacheUserId,
    categoryExamsCache,
  ]);

  const activeOverviewStatesRef = useRef(activeOverviewStates);
  useEffect(() => {
    activeOverviewStatesRef.current = activeOverviewStates;
  }, [activeOverviewStates]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on an exam shelf
  const loadMoreExamCategory = useCallback(
    (
      slug: ExamCategorySlug,
      forceRetry = false,
      snapshot?: ExamCategoryFetchState
    ) => {
      const current = snapshot ?? activeOverviewStatesRef.current[slug];
      if (!current || current.status !== "success") return;
      if (!current.hasMore || current.items.length >= current.total) return;
      if (current.isLoadingMore) return;
      if (current.loadMoreError && !forceRetry) return;

      const nextPage = Math.max(1, current.loadedPage || 1) + 1;
      const sigSnapshot = overviewSignature;
      const genSnapshot = sequenceGenRef.current;
      const flightKey = `${sigSnapshot}__${slug}__p:${nextPage}`;
      if (inFlightLoadMoreRef.current.has(flightKey)) return;

      inFlightLoadMoreRef.current.add(flightKey);
      const signal = abortControllerRef.current?.signal;

      setSectionStatesBySig((prev) => {
        const currentSigMap = prev[sigSnapshot] || {};
        const base = currentSigMap[slug] || current;
        return {
          ...prev,
          [sigSnapshot]: {
            ...currentSigMap,
            [slug]: {
              ...base,
              isLoadingMore: true,
              loadMoreError: undefined,
            },
          },
        };
      });

      void fetchExamCategoryPapers(
        {
          category: slug,
          type: "ALL",
          search: "",
          page: nextPage,
          limit: EXAM_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        },
        { forceRefresh: forceRetry, signal }
      )
        .then(
          (res) => {
            if (signal?.aborted || sequenceGenRef.current !== genSnapshot) return;
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              const merged = mergeDedupeExamPapers(base.items, res.exams);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.exams.length > 0 &&
                (typeof res.hasMore === "boolean"
                  ? res.hasMore
                  : merged.length < nextTotal);
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: nextPage,
                    hasMore: nextHasMore,
                    isLoadingMore: false,
                    loadMoreError: undefined,
                  },
                },
              };
            });
          },
          (err) => {
            if (
              signal?.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== genSnapshot
            ) {
              return;
            }
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    isLoadingMore: false,
                    loadMoreError: "Chưa tải thêm được bộ đề tiếp theo.",
                  },
                },
              };
            });
          }
        )
        .finally(() => {
          inFlightLoadMoreRef.current.delete(flightKey);
        });
    },
    [overviewSignature, fetchExamCategoryPapers, cacheUserId]
  );

  const activeSingleState = useMemo<ExamCategoryFetchState>(() => {
    if (singleViewState && singleViewState.signature === singleFilterSignature) {
      return singleViewState.state;
    }
    if (hasMounted && !isDefaultCarouselMode) {
      const expectedScope = cacheUserId?.trim() || null;
      const queryCategory =
        effectiveCategory !== "all" && filterType === "ALL"
          ? effectiveCategory
          : "all";
      const snap =
        categoryExamsCache[
          buildExamCategoryPageCacheKey({
            category: queryCategory,
            type: filterType,
            search: searchQuery.trim(),
            limit: ALL_EXAM_CATEGORY_LIMIT,
            userId: expectedScope,
          })
        ];
      if (
        snap &&
        snap.userId === expectedScope &&
        Array.isArray(snap.data?.exams)
      ) {
        return {
          status: "success",
          items: snap.data.exams,
          total: snap.data.total,
          loadedPage: 1,
          hasMore: false,
        };
      }
    }
    return {
      status: "loading",
      items: [],
      total: 0,
      loadedPage: 0,
      hasMore: false,
    };
  }, [
    singleViewState,
    singleFilterSignature,
    hasMounted,
    isDefaultCarouselMode,
    effectiveCategory,
    filterType,
    searchQuery,
    cacheUserId,
    categoryExamsCache,
  ]);

  const loadingFlags = useMemo(
    () =>
      orderedCategories.map((cat) => {
        const st = activeOverviewStates[cat.slug];
        return !st || st.status === "loading";
      }),
    [orderedCategories, activeOverviewStates]
  );
  const canShowSection = topDown(loadingFlags);

  const staggerOffsets = useMemo(() => {
    const offsets: number[] = [];
    let running = 0;
    for (const cat of orderedCategories) {
      offsets.push(running);
      const count = Math.min(Math.max(cat.examsCount || 5, 1), EXAM_SECTION_PAGE_SIZE);
      running += count > 5 ? 5 : count;
    }
    return offsets;
  }, [orderedCategories]);

  // Submit Exam and Persist Results
  const handleSubmitExam = async () => {
    if (!selectedExam || isSubmittingExam) return;
    setIsSubmittingExam(true);

    const result = calculateExamResult(
      selectedExam,
      userAnswers,
      timeSpentSeconds,
    );

    const isRealUser = Boolean(
      user?.id &&
        user.id !== "local_user" &&
        !user.id.startsWith("local_user") &&
        !user.id.startsWith("guest")
    );
    const uid =
      (isRealUser ? user?.id?.trim() : "") ||
      (typeof window !== "undefined"
        ? window.localStorage?.getItem("xp_voca_active_userId")?.trim()
        : "") ||
      "local_user";

    setLastSubmittedResult(result, selectedExam, uid);
    setShowSubmitConfirmModal(false);

    // Save to user-scoped SessionStorage for Result Page
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `xp_latest_exam_result_${uid}`,
          JSON.stringify({
            ownerUserId: uid,
            result,
            paper: selectedExam,
          }),
        );
      }
    } catch (e) {
      console.warn("Session storage save error:", e);
    }

    // Award XP & Coins locally only for Guest sessions; authenticated sessions sync authoritatively from /api/exams/attempts
    if (!isRealUser) {
      if (awardXp && result.xpAwarded) {
        awardXp(result.xpAwarded);
      }
      if (awardCoins && result.coinsAwarded) {
        awardCoins(result.coinsAwarded);
      }
      if (addPracticeTime && timeSpentSeconds > 0) {
        const isIeltsSpeaking =
          selectedExam.type.includes("IELTS") &&
          selectedExam.title.toLowerCase().includes("speaking");
        const isIeltsWriting =
          selectedExam.type.includes("IELTS") &&
          selectedExam.title.toLowerCase().includes("writing");
        const examSkill = isIeltsSpeaking ? "speaking" : isIeltsWriting ? "writing" : "dictation";
        addPracticeTime(Math.max(1, Math.round(timeSpentSeconds / 60)), examSkill);
      }
    }

    let persistedOk = !isRealUser;
    let finalXpToast = result.xpAwarded;
    let finalCoinsToast = result.coinsAwarded;
    let errorToastMsg: string | null = null;

    if (isRealUser) {
      try {
        const res = await fetch("/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: selectedExam.id,
            aiExamToken: selectedExam.aiExamToken,
            examTitle: selectedExam.title,
            examType: selectedExam.type,
            totalScore: result.scaledScore,
            maxScore: result.maxScore,
            accuracyPercent: result.accuracyPercent,
            timeSpentSeconds,
            scaledScore: result.scaledScore,
            listeningScore: result.listeningScore,
            readingScore: result.readingScore,
            speakingScore: result.speakingScore,
            writingScore: result.writingScore,
            answers: result.questionResults.map((qr) => ({
              questionId: qr.questionId,
              userChoice: qr.userChoice,
              isCorrect: qr.isCorrect,
              section: qr.section,
            })),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.success) {
          persistedOk = true;
          finalXpToast = typeof json.xpAwarded === "number" ? json.xpAwarded : result.xpAwarded;
          finalCoinsToast =
            typeof json.coinsAwarded === "number" ? json.coinsAwarded : result.coinsAwarded;
          const syncedResult: ExamResultSummary = {
            ...result,
            scaledScore: typeof json.verifiedScore === "number" ? json.verifiedScore : result.scaledScore,
            accuracyPercent:
              typeof json.accuracyPercent === "number" ? json.accuracyPercent : result.accuracyPercent,
            xpAwarded: finalXpToast,
            coinsAwarded: finalCoinsToast,
          };
          setLastSubmittedResult(syncedResult, selectedExam, uid);
          try {
            if (typeof window !== "undefined") {
              sessionStorage.setItem(
                `xp_latest_exam_result_${uid}`,
                JSON.stringify({
                  ownerUserId: uid,
                  result: syncedResult,
                  paper: selectedExam,
                })
              );
            }
          } catch {}
          if (json?.profile) {
            useUserStore.getState().updateUserStats({
              totalXp: json.profile.totalXp,
              level: json.profile.level,
              title: json.profile.title,
              coins: json.profile.coins,
              minutesStudied: json.profile.minutesStudied,
            });
            useUserStore.getState().syncStreak(true);
          }
        } else {
          errorToastMsg =
            json?.error || "Không thể lưu điểm thi lên máy chủ lúc này.";
        }
      } catch {
        errorToastMsg = "Lỗi kết nối máy chủ khi nộp bài thi.";
      }
    }

    if (errorToastMsg) {
      addToast({
        type: "warning",
        title: "Chưa lưu được lên máy chủ",
        message: `${errorToastMsg} Điểm xem trước: ${result.scaledScore}/${result.maxScore}.`,
      });
    } else if (persistedOk) {
      addToast({
        type: "success",
        title:
          finalXpToast > 0
            ? `Nộp bài thành công! +${finalXpToast} XP (+${finalCoinsToast} Vàng)`
            : "Nộp bài thành công!",
        message: `Điểm số: ${result.scaledScore}/${result.maxScore}. Đang chuyển đến bảng phân tích...`,
      });
    }

    setIsSubmittingExam(false);
    markExamCachesStale(selectedExam.id);

    // Navigate to dedicated result dashboard
    const examIndex = MOCK_EXAM_PAPERS.findIndex((p) => p.id === selectedExam.id);
    const idParam = examIndex >= 0 ? (examIndex + 1).toString() : selectedExam.id;
    router.push(`/study/exam-prep/result?id=${encodeURIComponent(idParam)}`);
  };

  // Auto Submit when Time Expires
  const handleAutoSubmitExam = () => {
    addToast({
      type: "warning",
      title: "Hết giờ làm bài!",
      message: "Hệ thống đang tự động nộp bài và tính điểm chính thức...",
    });
    void handleSubmitExam();
  };

  useEffect(() => {
    autoSubmitRef.current = handleAutoSubmitExam;
  });

  // Select Option
  const handleSelectAnswer = (questionId: string, choice?: string) => {
    setUserAnswers((prev) => {
      if (!choice) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return {
        ...prev,
        [questionId]: choice as "A" | "B" | "C" | "D",
      };
    });
  };

  // Countdown Timer (interval keyed strictly to activeMode without per-second teardown)
  useEffect(() => {
    if (activeMode !== "WORKSPACE") return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeMode]);

  useEffect(() => {
    if (
      activeMode === "WORKSPACE" &&
      selectedExam &&
      secondsRemaining === 0 &&
      timeSpentSeconds > 0 &&
      autoSubmittedForExamRef.current !== selectedExam.id
    ) {
      autoSubmittedForExamRef.current = selectedExam.id;
      autoSubmitRef.current();
    }
  }, [activeMode, selectedExam, secondsRemaining, timeSpentSeconds]);

  // Automatically manage sidebar collapse and hide mobile bottom nav in Focus Exam Workspace
  useEffect(() => {
    const isWorkspace = activeMode === "WORKSPACE";
    setSidebarCollapsed(isWorkspace);
    setHideBottomNav(isWorkspace);
    return () => {
      setSidebarCollapsed(false);
      setHideBottomNav(false);
    };
  }, [activeMode, setSidebarCollapsed, setHideBottomNav]);

  // Active Questions filtered by selected skills (Fallback to all questions if matching)
  const filteredQuestions = useMemo(
    () =>
      selectedExam
        ? selectedExam.questions.filter(
            (q) => activeSkills.length === 0 || activeSkills.includes(q.section),
          )
        : [],
    [selectedExam, activeSkills],
  );

  // Keyboard Shortcuts for Options in Workspace
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeMode === "WORKSPACE" && selectedExam) {
        const currentQ = filteredQuestions[currentQuestionIndex];
        if (
          !currentQ ||
          currentQ.section === "SPEAKING" ||
          currentQ.section === "WRITING"
        )
          return;

        if (e.key === "1" || e.key.toUpperCase() === "A")
          handleSelectAnswer(currentQ.id, "A");
        if (e.key === "2" || e.key.toUpperCase() === "B")
          handleSelectAnswer(currentQ.id, "B");
        if (e.key === "3" || e.key.toUpperCase() === "C")
          handleSelectAnswer(currentQ.id, "C");
        if (e.key === "4" || e.key.toUpperCase() === "D")
          handleSelectAnswer(currentQ.id, "D");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeMode,
    selectedExam,
    currentQuestionIndex,
    filteredQuestions,
  ]);

  // Toggle Skill Selection
  const handleToggleSkill = (skill: SkillType) => {
    toggleSkill(skill);
  };

  // Start Exam (resolves full questions synchronously from examDetailCache/MOCK_EXAM_PAPERS or fetches /api/exams/[id])
  const handleStartExam = (paperOrCard: ExamPaper | ExamPaperCatalogCard) => {
    const storeState = useExamCatalogStore.getState();
    const hasQuestions =
      "questions" in paperOrCard &&
      Array.isArray(paperOrCard.questions) &&
      paperOrCard.questions.length > 0;
    const cachedFull = hasQuestions
      ? (paperOrCard as ExamPaper)
      : storeState.examDetailCache[paperOrCard.id]?.data ||
        MOCK_EXAM_PAPERS.find((p) => p.id === paperOrCard.id);

    if (cachedFull && cachedFull.questions && cachedFull.questions.length > 0) {
      autoSubmittedForExamRef.current = null;
      startExam(cachedFull);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setFlaggedQuestions({});
      setSecondsRemaining(cachedFull.timeLimitMinutes * 60);
      setTimeSpentSeconds(0);
      return;
    }

    void fetchExamDetail(paperOrCard.id).then((resolved) => {
      const targetPaper: ExamPaper = resolved || {
        ...(paperOrCard as ExamPaperCatalogCard),
        questions: [],
      };
      autoSubmittedForExamRef.current = null;
      startExam(targetPaper);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setFlaggedQuestions({});
      setSecondsRemaining(targetPaper.timeLimitMinutes * 60);
      setTimeSpentSeconds(0);
    });
  };

  useEffect(() => {
    if (!idParam) return;
    const numericIdx = Number.parseInt(idParam, 10);
    const expectedId =
      !Number.isNaN(numericIdx) &&
      numericIdx >= 1 &&
      numericIdx <= MOCK_EXAM_PAPERS.length
        ? MOCK_EXAM_PAPERS[numericIdx - 1].id
        : idParam;

    if (!selectedExam || selectedExam.id !== expectedId) {
      void fetchExamDetail(idParam).then((paper) => {
        if (paper) {
          handleStartExam(paper);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idParam, selectedExam, fetchExamDetail]);

  // Toggle Flag Question
  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Return to Hub
  const handleReturnToHub = () => {
    quitExamToHub();
    setShowSubmitConfirmModal(false);
  };



  // Generate AI Exam
  const handleGenerateAiExam = async () => {
    setIsAiGenerating(true);
    try {
      const res = await fetch("/api/ai/exam-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic,
          targetScore: aiTargetScore,
          questionCount: aiQuestionCount,
          examType: "TOEIC",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Vui lòng đăng nhập để sử dụng Gemini AI tạo đề thi.");
      }
      if (res.ok && data.success && data.data?.questions) {
        const signedExamId =
          typeof data.data.examId === "string" && data.data.examId.startsWith("ai_exam_")
            ? data.data.examId
            : `ai_exam_${Date.now()}`;
        const newPaper: ExamPaper = {
          id: signedExamId,
          aiExamToken: typeof data.data.aiExamToken === "string" ? data.data.aiExamToken : undefined,
          title: data.data.title || `AI Generated Test - ${aiTopic}`,
          type: "TOEIC_MINI",
          level: "Intermediate",
          timeLimitMinutes: Math.ceil(aiQuestionCount * 0.8),
          totalQuestions: data.data.questions.length,
          maxScore: 990,
          description: `Đề thi ngẫu nhiên AI tạo theo chủ đề ${aiTopic} • Mục tiêu ${aiTargetScore}.`,
          categoryBadge: "AI Generated",
          tags: ["AI", aiTopic, "Custom"],
          supportedSkills: activeSkills,
          questions: data.data.questions,
        };
        handleStartExam(newPaper);
      } else {
        throw new Error(data.error || "Tạo đề thi thất bại");
      }
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Lỗi tạo đề AI",
        message: err.message || "Vui lòng thử lại sau.",
      });
    } finally {
      setIsAiGenerating(false);
    }
  };

  const totalExamCountDisplay =
    categorySummaryData.totalExams > 0
      ? categorySummaryData.totalExams
      : examPapers.length;

  // Time formatter
  const formatTime = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentQ = filteredQuestions[currentQuestionIndex];
  const isWorkspaceActive = activeMode === "WORKSPACE" && Boolean(selectedExam);

  return (
    <PageEntranceWrapper
      className={`min-h-screen bg-canvas px-0 relative select-none font-sans ${
        isWorkspaceActive ? "pb-0" : "space-y-3.5 pb-16 md:pb-6"
      }`}
    >
      {/* ========================================================================= */}
      {/* MODE 1: EXAM HUB / TEST PICKER LIST */}
      {/* ========================================================================= */}
      {!isWorkspaceActive && (
        <div>
          {/* 0. MOBILE-ONLY TOP HEADER (Hidden on Desktop >= 1024px per Catalog/Studio Rule) */}
          <AppTopHeader
            className="lg:hidden"
            showGamificationStats={false}
            hideMobileSearch={true}
            rightMobileContent={
              <button
                type="button"
                onClick={() => setConfigMode(configMode === "AI_GEN" ? "PRESET" : "AI_GEN")}
                className={`h-8 px-3 rounded-full text-xs flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                  configMode === "AI_GEN"
                    ? "bg-surface-input text-main border border-theme font-semibold"
                    : "bg-brand hover:bg-brand-hover font-semibold text-[var(--color-primary-contrast)]"
                }`}
                title={configMode === "AI_GEN" ? "Đóng studio tạo đề AI" : "Mở studio biên soạn đề AI"}
              >
                {configMode === "AI_GEN" ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Đóng</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Tạo AI</span>
                  </>
                )}
              </button>
            }
          >
            <StudySuiteNavTabs showPracticeTab={true} />
          </AppTopHeader>

          {/* MAIN CONTAINER */}
          <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-3 sm:pt-4 lg:pt-6">
            {/* INLINE STUDIO HEADER (Replaces Desktop AppTopHeader for spacious distraction-free canvas) */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                  Thi thử đề chuẩn
                </h1>
                <span className="text-xs font-medium text-sub tabular-nums">
                  {totalExamCountDisplay} bộ đề TOEIC & IELTS
                </span>
              </div>

              <button
                type="button"
                onClick={() => setConfigMode(configMode === "AI_GEN" ? "PRESET" : "AI_GEN")}
                className={`hidden lg:flex h-9 px-4 rounded-full text-xs sm:text-[0.8125rem] items-center gap-1.5 cursor-pointer transition-all shrink-0 font-semibold active:scale-95 ${
                  configMode === "AI_GEN"
                    ? "bg-surface-input hover:bg-surface text-main border border-theme"
                    : "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
                }`}
                title={configMode === "AI_GEN" ? "Đóng studio tạo đề AI" : "Mở studio biên soạn đề AI"}
              >
                {configMode === "AI_GEN" ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Đóng Tạo Đề</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Tạo Đề Mới AI</span>
                  </>
                )}
              </button>
            </div>
            {/* 1. HERO BENTO BANNER & CONFIGURATOR STUDIO */}
            <ExamConfiguratorBanner
              configMode={configMode}
              setConfigMode={setConfigMode}
              activeSkills={activeSkills}
              onToggleSkill={handleToggleSkill}
              aiTopic={aiTopic}
              setAiTopic={setAiTopic}
              aiTargetScore={aiTargetScore}
              setAiTargetScore={setAiTargetScore}
              aiQuestionCount={aiQuestionCount}
              setAiQuestionCount={setAiQuestionCount}
              isAiGenerating={isAiGenerating}
              onGenerateAiExam={handleGenerateAiExam}
            />

            {/* 2. SEARCH & FILTER BAR */}
            <ExamFilterToolbar
              filterType={filterType}
              setFilterType={(nextFilter) => {
                setFilterType(nextFilter);
                if (effectiveCategory !== "all" && nextFilter !== "ALL") {
                  selectCategory("all");
                }
              }}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              totalCount={totalExamCountDisplay}
              filteredCount={
                !isDefaultCarouselMode && activeSingleState.status === "success"
                  ? activeSingleState.total
                  : totalExamCountDisplay
              }
              onRefresh={() => {
                markExamCachesStale();
                setManualRefreshTick((n) => n + 1);
              }}
            />

            {/* 3. TOP-DOWN CATEGORY CAROUSELS (Max 15/batch + Horizontal Lazy-Load + Xem tất cả) vs FILTERED / SINGLE CATEGORY GRID */}
            {!hasMounted ? (
              <ExamCategoryRowsSkeleton />
            ) : isDefaultCarouselMode ? (
              <div key="exam-carousels" className="space-y-6 sm:space-y-7 pt-1">
                {orderedCategories.map((cat, idx) => {
                  const st = activeOverviewStates[cat.slug] ?? {
                    status: "loading" as const,
                    items: [],
                    total: 0,
                    loadedPage: 0,
                    hasMore: false,
                  };
                  const isRevealed = canShowSection(idx) && st.status !== "loading";
                  const expectedRows = Math.min(
                    Math.max(cat.examsCount || 5, 1),
                    EXAM_SECTION_PAGE_SIZE
                  );
                  const displayedTotal =
                    isRevealed && st.status === "success" ? st.total : cat.examsCount;
                  const showViewAll =
                    isRevealed &&
                    st.status === "success" &&
                    displayedTotal > EXAM_SECTION_PAGE_SIZE;
                  const sectionHasMore = Boolean(
                    st.hasMore && st.items.length < displayedTotal
                  );

                  const headerLeft = (
                    <>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold font-sans uppercase tracking-wide border shrink-0 ${cat.badgeClass}`}
                      >
                        {cat.badge}
                      </span>
                      <h2 className="text-[0.9375rem] sm:text-lg font-extrabold text-main font-display truncate">
                        {cat.title}
                      </h2>
                      <span className="text-xs font-medium text-sub tabular-nums shrink-0">
                        ({displayedTotal})
                      </span>
                    </>
                  );

                  if (!isRevealed) {
                    return (
                      <ExamCategorySectionSkeleton
                        key={cat.slug}
                        slug={cat.slug}
                        badge={cat.badge}
                        badgeClass={cat.badgeClass}
                        title={cat.title}
                        rows={expectedRows}
                        from={staggerOffsets[idx] || 0}
                        showViewAllPlaceholder={cat.examsCount > EXAM_SECTION_PAGE_SIZE}
                      />
                    );
                  }

                  return (
                    <section
                      key={cat.slug}
                      data-exam-category={cat.slug}
                      className="space-y-3.5 border-0 bg-transparent min-w-0"
                    >
                      {st.status === "error" ? (
                        <>
                          <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                              {headerLeft}
                            </div>
                          </div>
                          <div
                            role="alert"
                            className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <p className="text-xs sm:text-sm font-medium">
                                {st.error || "Chưa tải được mục đề thi này. Hãy thử lại."}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => retryCategory(cat.slug)}
                              className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Thử lại</span>
                            </button>
                          </div>
                        </>
                      ) : st.items.length === 0 ? (
                        <>
                          <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                              {headerLeft}
                            </div>
                          </div>
                          <p className="py-4 text-xs sm:text-sm text-sub">
                            Mục này chưa có đề thi phù hợp.
                          </p>
                        </>
                      ) : (
                        <EditorialCarouselRow
                          ariaLabelPrefix={cat.title}
                          sectionLayoutSlug={cat.slug}
                          items={st.items}
                          totalCount={displayedTotal}
                          hasMore={sectionHasMore}
                          isLoadingMore={st.isLoadingMore}
                          loadMoreError={st.loadMoreError}
                          onTriggerLoadMore={() =>
                            loadMoreExamCategory(cat.slug, false, st)
                          }
                          onRetryLoadMore={() =>
                            loadMoreExamCategory(cat.slug, true, st)
                          }
                          renderPendingCard={() => <ExamPaperCardShimmer />}
                          viewAllHref={
                            showViewAll ? buildCategoryHref(cat.slug) : undefined
                          }
                          onViewAllClick={
                            showViewAll ? () => selectCategory(cat.slug) : undefined
                          }
                          headerLeft={headerLeft}
                          renderItem={(exam) => (
                            <ExamPaperCard
                              exam={exam}
                              onStartExam={handleStartExam}
                              showProgress={showCardProgress}
                            />
                          )}
                        />
                      )}
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                {effectiveCategory !== "all" && (
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Link
                        href={buildCategoryHref("all")}
                        onClick={(e) => {
                          if (
                            !e.metaKey &&
                            !e.ctrlKey &&
                            !e.shiftKey &&
                            !e.altKey &&
                            e.button === 0
                          ) {
                            e.preventDefault();
                            setFilterType("ALL");
                            selectCategory("all");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-surface-input border border-theme hover:bg-surface text-xs font-bold text-main cursor-pointer transition-colors shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tất cả bộ đề</span>
                      </Link>
                      <h2 className="text-base sm:text-lg font-extrabold text-main font-display truncate">
                        {orderedCategories.find((c) => c.slug === effectiveCategory)
                          ?.title || "Danh sách đề thi"}
                      </h2>
                      {activeSingleState.status === "success" && (
                        <span className="text-xs font-medium text-sub tabular-nums">
                          ({activeSingleState.total} đề thi)
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {activeSingleState.status === "loading" ? (
                  <ExamSectionCardsSkeleton rows={10} from={0} layout="grid" />
                ) : activeSingleState.status === "error" ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <p className="text-xs sm:text-sm font-medium">
                        {activeSingleState.error ||
                          "Chưa tải được danh sách bộ đề này. Hãy thử lại."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={retrySingleView}
                      className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  </div>
                ) : activeSingleState.items.length === 0 ? (
                  <div className="py-16 text-center text-sub text-xs px-4">
                    <BookOpen className="w-10 h-10 mx-auto text-muted-theme/50 mb-3" />
                    <p className="font-bold text-sm sm:text-base text-main">
                      Không tìm thấy bộ đề thi nào phù hợp
                    </p>
                    <p className="mt-1 text-sub">
                      Hãy thử đổi từ khóa tìm kiếm, chọn lại kỹ năng hoặc đặt lại danh mục đề thi.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterType("ALL");
                        setSearchQuery("");
                        selectCategory("all");
                      }}
                      className="mt-4 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover active:scale-95 text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer transition-all"
                    >
                      Xem tất cả đề thi
                    </button>
                  </div>
                ) : (
                  <div
                    key={`exam-filtered-${effectiveCategory}-${filterType}`}
                    className={`${EDITORIAL_GRID_5_CLASS} pt-1 animate-section-reveal`}
                  >
                    {activeSingleState.items.map((exam) => (
                      <ExamPaperCard
                        key={exam.id}
                        exam={exam}
                        onStartExam={handleStartExam}
                        showProgress={showCardProgress}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: LIVE TEST WORKSPACE (BORDERLESS STUDIO + SLIM RIGHT DOCK LIKE /study/reading/[id]) */}
      {/* ========================================================================= */}
      {isWorkspaceActive && selectedExam && (
        <div className="w-full min-h-[100dvh] lg:h-[100dvh] lg:max-h-[100dvh] flex flex-col lg:overflow-hidden bg-canvas animate-section-reveal">
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 lg:overflow-hidden">
            {/* LEFT PANEL: STICKY 52PX TOPBAR + SCROLLABLE QUESTION STUDIO */}
            <section className="flex flex-col flex-1 min-w-0 h-full min-h-0 bg-canvas relative lg:overflow-hidden">
              <ExamWorkspaceTopBar
                selectedExam={selectedExam}
                secondsRemaining={secondsRemaining}
                formatTime={formatTime}
                showAnswerSheet={showAnswerSheet}
                setShowAnswerSheet={setShowAnswerSheet}
                onRequestSubmitConfirm={() => setShowSubmitConfirmModal(true)}
              />

              <div className="flex-1 min-h-0 lg:overflow-y-auto px-3 sm:px-6 lg:px-10 py-4 sm:py-6 pb-24 lg:pb-8">
                {currentQ && (
                  <ExamQuestionWorkspace
                    examType={selectedExam.type.includes("IELTS") ? "IELTS" : "TOEIC"}
                    question={currentQ}
                    currentQuestionIndex={currentQuestionIndex}
                    totalQuestions={filteredQuestions.length}
                    answeredCount={Object.keys(userAnswers).length}
                    userChoice={userAnswers[currentQ.id]}
                    onSelectAnswer={(choice) => handleSelectAnswer(currentQ.id, choice)}
                    isFlagged={!!flaggedQuestions[currentQ.id]}
                    onToggleFlag={() => handleToggleFlag(currentQ.id)}
                    onPrevQuestion={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                    onNextQuestion={() =>
                      setCurrentQuestionIndex((prev) =>
                        Math.min(filteredQuestions.length - 1, prev + 1),
                      )
                    }
                    onRequestSubmit={() => setShowSubmitConfirmModal(true)}
                  />
                )}
              </div>
            </section>

            {/* RIGHT PANEL: FULL-HEIGHT FLUSH SLIM ANSWER DOCK (1 COLUMN LIKE /study/reading/[id]) */}
            {showAnswerSheet && (
              <ExamDesktopAnswerSheet
                questions={filteredQuestions}
                currentQuestionIndex={currentQuestionIndex}
                onSelectQuestion={(idx) => setCurrentQuestionIndex(idx)}
                userAnswers={userAnswers}
                flaggedQuestions={flaggedQuestions}
              />
            )}
          </div>

          {/* 📱 MOBILE BOTTOM SHEET ANSWER DRAWER (< 1024px) */}
          <ExamMobileAnswerDrawer
            isOpen={showMobileWorkspaceSheet}
            onClose={() => setShowMobileWorkspaceSheet(false)}
            questions={filteredQuestions}
            currentQuestionIndex={currentQuestionIndex}
            onSelectQuestion={(idx) => setCurrentQuestionIndex(idx)}
            userAnswers={userAnswers}
            flaggedQuestions={flaggedQuestions}
          />

          {/* 📱 MOBILE PINNED TO BOTTOM THUMB-ZONE NAVIGATION BAR */}
          {currentQ && (
            <ExamMobileThumbBar
              currentQuestionIndex={currentQuestionIndex}
              totalQuestions={filteredQuestions.length}
              isFlagged={!!flaggedQuestions[currentQ.id]}
              onToggleFlag={() => handleToggleFlag(currentQ.id)}
              onPrevQuestion={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              onNextQuestion={() =>
                setCurrentQuestionIndex((prev) =>
                  Math.min(filteredQuestions.length - 1, prev + 1),
                )
              }
              onOpenSheet={() => setShowMobileWorkspaceSheet(true)}
              onRequestSubmit={() => setShowSubmitConfirmModal(true)}
              answeredCount={Object.keys(userAnswers).length}
            />
          )}
        </div>
      )}

      {/* SUBMIT & EXIT CONFIRMATION MODAL */}
      <ExamSubmitConfirmModal
        isOpen={showSubmitConfirmModal}
        onClose={() => setShowSubmitConfirmModal(false)}
        onQuit={handleReturnToHub}
        onSubmit={handleSubmitExam}
        isSubmitting={isSubmittingExam}
        answeredCount={Object.keys(userAnswers).length}
        totalCount={filteredQuestions.length}
        flaggedCount={Object.values(flaggedQuestions).filter(Boolean).length}
      />
    </PageEntranceWrapper>
  );
}

export default function ExamPrepPage() {
  return (
    <React.Suspense fallback={<AdaptiveExamPrepSkeleton />}>
      <ExamPrepContent />
    </React.Suspense>
  );
}
