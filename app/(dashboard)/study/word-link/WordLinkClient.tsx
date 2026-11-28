"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  UnifiedVocabSentenceStudio,
  isStudioSessionActive,
} from "@/features/practice";
import PracticeLoading from "../practice/loading";

export default function WordLinkClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studioActive = isStudioSessionActive(searchParams);

  useEffect(() => {
    if (!studioActive) {
      router.replace("/study/practice?tab=word-link");
    }
  }, [studioActive, router]);

  if (!studioActive) {
    return <PracticeLoading />;
  }

  return (
    <UnifiedVocabSentenceStudio
      initialMacroTab="word-link"
      basePath="/study/word-link"
    />
  );
}
