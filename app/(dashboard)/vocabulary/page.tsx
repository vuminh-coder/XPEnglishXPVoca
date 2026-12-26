import React, { Suspense } from "react";
import { VocabSentenceOrchestrator } from "@/features/practice";
import VocabularyLoading from "./loading";

export default function VocabularyUnifiedPage() {
  return (
    <Suspense fallback={<VocabularyLoading />}>
      <VocabSentenceOrchestrator basePath="/vocabulary" />
    </Suspense>
  );
}
