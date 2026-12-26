"use client";

import React, { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  PracticeMacroTab,
  isStudioSessionActive,
  normalizeMacroTab,
} from "../utils/vocabDeckResolver";
import { VocabSentenceCatalogHub } from "./VocabSentenceCatalogHub";
import { UnifiedVocabSentenceStudio } from "./UnifiedVocabSentenceStudio";

export interface VocabSentenceOrchestratorProps {
  basePath?: string;
}

/**
 * Unified 2-tier orchestrator for `/vocabulary` (and legacy `/study/practice` aliases):
 * - Bare route or `?tab=vocab|word-link|sentence` renders the 215-theme Catalog Hub + AI saved phrases.
 * - `?theme=...`, `?unit=...`, `?deck=...`, `?mode=checkpoint|review`, or `?wordId=` enters the Focus Studio.
 */
export function VocabSentenceOrchestrator({
  basePath = "/vocabulary",
}: VocabSentenceOrchestratorProps) {
  const searchParams = useSearchParams();
  const studioActive = isStudioSessionActive(searchParams);
  const urlKey = searchParams.toString();

  const urlTab = normalizeMacroTab(
    searchParams.get("tab") ||
      searchParams.get("mode") ||
      searchParams.get("subMode")
  );

  const [tabOverride, setTabOverride] = useState<{
    key: string;
    tab: PracticeMacroTab;
  } | null>(null);

  const hubTab =
    tabOverride && tabOverride.key === urlKey ? tabOverride.tab : urlTab;

  const handleHubTabChange = useCallback(
    (nextTab: PracticeMacroTab) => {
      setTabOverride({ key: urlKey, tab: nextTab });
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (nextTab === "vocab") {
          url.searchParams.delete("tab");
        } else {
          url.searchParams.set("tab", nextTab);
        }
        window.history.replaceState(null, "", url.toString());
      }
    },
    [urlKey]
  );

  if (studioActive) {
    return (
      <UnifiedVocabSentenceStudio
        initialMacroTab={hubTab}
        basePath={basePath}
      />
    );
  }

  return (
    <VocabSentenceCatalogHub
      activeTab={hubTab}
      onTabChange={handleHubTabChange}
      basePath={basePath}
    />
  );
}
