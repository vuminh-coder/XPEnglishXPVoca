"use client";

import React, { Suspense, useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { PracticeScoreCard } from "@/features/practice/components/PracticeScoreCard";
import { PracticeResultSkeleton } from "@/features/practice/components/skeletons/PracticeResultSkeleton";
import {
  buildPracticeContextKey,
  formatPracticeDuration,
  hasExplicitPracticeResultQuery,
  loadPracticeResultSnapshot,
  resolvePracticeResultFromSearchParams,
  type PracticeResultSnapshot,
} from "@/features/practice/utils/practiceResultStorage";
import { usePracticeCatalogStore } from "@/stores/practiceCatalogStore";
import { useUiStore } from "@/stores/uiStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";

const subscribeHydrated = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

function VocabularyResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const { setHideBottomNav, setSidebarCollapsed } = useUiStore();
  const learnedVocabs = useVocabularyStore((s) => s.learned);
  const isClientHydrated = useSyncExternalStore(
    subscribeHydrated,
    getClientHydrated,
    getServerHydrated
  );

  useEffect(() => {
    // Restore standard dashboard navigation chrome on dedicated result route
    setHideBottomNav(false);
    setSidebarCollapsed(false);
  }, [setHideBottomNav, setSidebarCollapsed]);

  const parsedSearchParams = useMemo(
    () => new URLSearchParams(searchParamsString),
    [searchParamsString]
  );

  const snapshot = useMemo<PracticeResultSnapshot | null>(() => {
    if (!isClientHydrated) return null;

    const theme = parsedSearchParams.get("themeId") || parsedSearchParams.get("theme");
    const deck = parsedSearchParams.get("deck");
    const unit = parsedSearchParams.get("unit");
    const part = parsedSearchParams.get("part") || "1";
    const mode = parsedSearchParams.get("mode");
    const subMode = parsedSearchParams.get("subMode");

    const hasQuery = hasExplicitPracticeResultQuery(parsedSearchParams);
    const expectedKey = hasQuery
      ? buildPracticeContextKey({ theme, deck, unit, part, mode, subMode })
      : undefined;

    const stored = loadPracticeResultSnapshot(expectedKey);
    return (
      stored ?? resolvePracticeResultFromSearchParams(parsedSearchParams, learnedVocabs)
    );
  }, [isClientHydrated, parsedSearchParams, learnedVocabs]);

  if (!isClientHydrated) {
    return <PracticeResultSkeleton />;
  }

  if (!snapshot) {
    return (
      <div className="w-full min-h-screen bg-canvas flex flex-col font-sans pb-24 lg:pb-12">
        <AppTopHeader
          className="lg:hidden"
          onBack={() => router.push("/vocabulary")}
          hideMobileSearch
          showGamificationStats={false}
        >
          <span className="text-sm font-bold text-main truncate">
            Tổng kết buổi luyện tập
          </span>
        </AppTopHeader>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-8 flex flex-col">
          <div className="hidden lg:flex items-center justify-between gap-4 pb-2">
            <Link
              href="/vocabulary"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sub hover:text-main transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Quay lại Kho Từ Vựng</span>
            </Link>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center py-8 text-center max-w-md mx-auto gap-5">
            <div className="w-12 h-12 rounded-2xl bg-brand-tint text-brand-text flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-main">
                Chưa có dữ liệu tổng kết
              </h1>
              <p className="text-sm text-sub leading-relaxed">
                Hãy hoàn thành một phần luyện tập hoặc chọn chủ đề từ Kho Từ Vựng để xem bảng tổng kết chi tiết.
              </p>
            </div>
            <Link
              href="/vocabulary"
              className="px-6 py-3 rounded-full bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition-colors shadow-xs"
            >
              Mở Kho Từ Vựng
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const contextMetaLabel = snapshot.isCheckpoint && snapshot.unitNumber
    ? `Unit ${snapshot.unitNumber} · Cột mốc kiểm tra`
    : snapshot.totalParts > 1
    ? `${snapshot.levelLabel} · ${snapshot.topicLabel} · Phần ${snapshot.currentPart}/${snapshot.totalParts}`
    : `${snapshot.levelLabel} · ${snapshot.topicLabel}`;

  const handleRestartPart = () => {
    usePracticeCatalogStore.getState().restartSession();
    router.push(snapshot.studioUrl);
  };

  const handleNextPart =
    snapshot.hasNextPart && snapshot.nextPartUrl
      ? () => {
          usePracticeCatalogStore.getState().restartSession();
          router.push(snapshot.nextPartUrl!);
        }
      : undefined;

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans pb-24 lg:pb-12">
      {/* Mobile / Tablet Top Header (< lg) */}
      <AppTopHeader
        className="lg:hidden"
        onBack={() => router.push(snapshot.roadmapReturnUrl)}
        hideMobileSearch
        showGamificationStats={false}
      >
        <span className="text-sm font-bold text-main truncate">
          {contextMetaLabel}
        </span>
      </AppTopHeader>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-8 flex flex-col">
        {/* Desktop Minimal Unboxed Back & Context Strip (lg+) */}
        <header className="hidden lg:flex items-center justify-between gap-4 pb-2">
          <Link
            href={snapshot.roadmapReturnUrl}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sub hover:text-main transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{snapshot.returnLabel}</span>
          </Link>

          <p className="text-sm font-medium text-sub tabular-nums truncate">
            {contextMetaLabel}
          </p>
        </header>

        {/* Open Unboxed Editorial Completion Stage */}
        <div className="flex-1 flex flex-col items-center justify-center py-2 sm:py-6">
          <PracticeScoreCard
            totalWords={snapshot.totalWords}
            totalEarnedXp={snapshot.totalEarnedXp}
            elapsedTime={snapshot.elapsedTime}
            formatElapsedTime={formatPracticeDuration}
            correctCount={snapshot.correctCount}
            onRestartSession={handleRestartPart}
            currentPart={snapshot.currentPart}
            totalParts={snapshot.totalParts}
            hasNextPart={snapshot.hasNextPart}
            nextPartNumber={snapshot.nextPartNumber}
            onNextPart={handleNextPart}
            isCheckpoint={snapshot.isCheckpoint}
            isCheckpointPassed={snapshot.isCheckpointPassed}
            roadmapReturnUrl={snapshot.roadmapReturnUrl}
            returnLabel={snapshot.returnLabel}
            unitNumber={snapshot.unitNumber}
            characterIdx={snapshot.characterIdx}
          />
        </div>
      </main>
    </div>
  );
}

export default function VocabularyResultPage() {
  return (
    <Suspense fallback={<PracticeResultSkeleton />}>
      <VocabularyResultContent />
    </Suspense>
  );
}
