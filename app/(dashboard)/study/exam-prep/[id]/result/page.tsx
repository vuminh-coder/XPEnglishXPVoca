"use client";

import React, { use, Suspense } from "react";
import { ExamResultSkeleton } from "@/features/exam-prep";
import { ExamResultView } from "@/features/exam-prep/components/ExamResultView";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ExamPaperResultPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const rawId = resolvedParams?.id || "";
  const decodedId = (() => {
    try {
      return decodeURIComponent(rawId).trim();
    } catch {
      return rawId.trim();
    }
  })();

  return (
    <Suspense fallback={<ExamResultSkeleton />}>
      <ExamResultView examIdParam={decodedId} />
    </Suspense>
  );
}
