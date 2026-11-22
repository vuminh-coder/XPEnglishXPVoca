"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SentenceBuilderGame } from "@/features/games";
import {
  resolveActiveRoadmapContext,
  getPureThemeVocabularyPool,
} from "@/features/roadmap/utils/roadmapVocabBridge";
import { buildRoadmapReturnUrl } from "@/features/roadmap/utils/roadmapNavigation";
import { UNIT_CURRICULUM_CONFIGS } from "@/features/roadmap/data/curatedRoadmapPathway";
import {
  partitionVocabularyPool,
  buildPartitionUrl,
} from "@/features/vocabulary/utils/vocabularyPartition";
import { useUiStore } from "@/stores/uiStore";

export default function SentenceBuilderClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Auto-collapse global navigation sidebar while inside Focus Sentence Builder Studio and restore on exit
  useEffect(() => {
    const ui = useUiStore.getState();
    const prevCollapsed = ui.sidebarCollapsed;
    const prevHideBottomNav = ui.hideBottomNav;
    ui.setSidebarCollapsed(true);
    ui.setHideBottomNav(true);
    return () => {
      const latest = useUiStore.getState();
      latest.setSidebarCollapsed(prevCollapsed);
      latest.setHideBottomNav(prevHideBottomNav);
    };
  }, []);

  const themeParam = searchParams.get("theme") || searchParams.get("themeId");
  const unitParam = searchParams.get("unit");
  const partParam = searchParams.get("part");
  const totalPartsParam = searchParams.get("totalParts");

  // Resolve active Roadmap Unit/Theme/Part (supports both explicit URL params and direct Sidebar navigation)
  const resolvedContext = useMemo(
    () =>
      resolveActiveRoadmapContext({
        themeId: themeParam,
        unit: unitParam,
        part: partParam,
        totalParts: totalPartsParam,
        skillType: "SENTENCE",
      }),
    [themeParam, unitParam, partParam, totalPartsParam]
  );

  // Extract pure vocabulary pool matching the resolved theme (identical to Practice & Word Link)
  const rawThemeVocabs = useMemo(() => {
    return getPureThemeVocabularyPool(resolvedContext.themeId);
  }, [resolvedContext.themeId]);

  const unitConfig = useMemo(
    () =>
      UNIT_CURRICULUM_CONFIGS.find(
        (u) => u.themeId === resolvedContext.themeId || u.unitNumber === resolvedContext.unitNumber
      ),
    [resolvedContext.themeId, resolvedContext.unitNumber]
  );

  const levelLabel = useMemo(() => {
    const unit = unitConfig?.unitNumber ?? resolvedContext.unitNumber;
    if (unit <= 6) return "A1";
    if (unit <= 12) return "A1+";
    if (unit <= 18) return "A2";
    return "A2+";
  }, [unitConfig, resolvedContext.unitNumber]);

  const topicLabel = unitConfig?.title || rawThemeVocabs[0]?.themeNameVn;

  // Partition vocabulary pool according to resolved part and totalParts
  const partitionResult = useMemo(() => {
    return partitionVocabularyPool(rawThemeVocabs, {
      part: resolvedContext.part,
      totalParts: resolvedContext.totalParts,
    });
  }, [rawThemeVocabs, resolvedContext.part, resolvedContext.totalParts]);

  const handleSelectPart = (targetPart: number) => {
    const nextUrl = buildPartitionUrl(
      "/study/sentence-builder",
      {
        theme: resolvedContext.themeId,
        unit: resolvedContext.unitNumber,
        totalParts: resolvedContext.totalParts,
      },
      targetPart
    );
    router.push(nextUrl);
  };

  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-[#fffefb] dark:bg-slate-950 font-sans select-none overflow-hidden">
      <SentenceBuilderGame
        pool={partitionResult.items}
        themeId={resolvedContext.themeId}
        topicLabel={topicLabel}
        levelLabel={levelLabel}
        unitNumber={resolvedContext.unitNumber}
        currentPart={partitionResult.currentPart}
        totalParts={partitionResult.totalParts}
        onNextPart={
          partitionResult.hasNextPart
            ? () => handleSelectPart(partitionResult.nextPartNumber!)
            : undefined
        }
        onBack={() => router.push(buildRoadmapReturnUrl(resolvedContext.unitNumber))}
        backLabel="Tiếp tục Lộ trình"
        fullWidth
      />
    </div>
  );
}
