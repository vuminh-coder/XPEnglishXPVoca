import React, { Suspense } from "react";
import { VocabSentenceOrchestrator } from "@/features/practice";
import PracticeLoading from "./loading";

export default function PracticePage() {
  return (
    <Suspense fallback={<PracticeLoading />}>
      <VocabSentenceOrchestrator basePath="/vocabulary" />
    </Suspense>
  );
}
