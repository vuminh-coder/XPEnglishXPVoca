"use client";

import React, { Suspense, useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  VocabSentenceCatalogHub,
  UnifiedVocabSentenceStudio,
  PracticeMacroTab,
  isStudioSessionActive,
  normalizeMacroTab,
} from "@/features/practice";
import PracticeLoading from "./loading";

function VocabSentenceOrchestrator() {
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
    return <UnifiedVocabSentenceStudio initialMacroTab={hubTab} />;
  }

  return (
    <VocabSentenceCatalogHub
      activeTab={hubTab}
      onTabChange={handleHubTabChange}
    />
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<PracticeLoading />}>
      <VocabSentenceOrchestrator />
    </Suspense>
  );
}
