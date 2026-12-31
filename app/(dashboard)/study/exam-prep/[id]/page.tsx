"use client";

import React, { use, Suspense } from "react";
import { ExamWorkspaceSkeleton } from "@/features/exam-prep";
import { ExamLiveWorkspaceView } from "@/features/exam-prep/components/ExamLiveWorkspaceView";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ExamPaperDetailPage({ params }: PageProps) {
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
    <Suspense fallback={<ExamWorkspaceSkeleton />}>
      <ExamLiveWorkspaceView examId={decodedId} />
    </Suspense>
  );
}
