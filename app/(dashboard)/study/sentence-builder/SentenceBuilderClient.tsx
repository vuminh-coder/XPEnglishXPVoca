"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  UnifiedVocabSentenceStudio,
  isStudioSessionActive,
} from "@/features/practice";
import PracticeLoading from "../practice/loading";

export default function SentenceBuilderClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studioActive = isStudioSessionActive(searchParams);

  useEffect(() => {
    if (!studioActive) {
      router.replace("/study/practice?tab=sentence");
    }
  }, [studioActive, router]);

  if (!studioActive) {
    return <PracticeLoading />;
  }

  return (
    <UnifiedVocabSentenceStudio
      initialMacroTab="sentence"
      basePath="/study/sentence-builder"
    />
  );
}
