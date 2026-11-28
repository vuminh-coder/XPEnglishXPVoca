"use client";

import React, { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  VideoComprehensionStudioView,
  VideoComprehensionStudioSkeleton,
} from "@/features/listening";

interface PageProps {
  params: Promise<{ id: string }>;
}

function VideoComprehensionPageInner({ lessonId }: { lessonId: string }) {
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || searchParams.get("mode");
  const modeSuffix = from === "shadowing" ? "shadowing" : "dictation";
  const onBackUrl = `/study/listening-speaking/video?id=${lessonId}&mode=${modeSuffix}`;

  return (
    <VideoComprehensionStudioView
      lessonId={lessonId}
      onBackUrl={onBackUrl}
    />
  );
}

export default function ListeningSpeakingVideoComprehensionPage({
  params,
}: PageProps) {
  const resolvedParams = use(params);
  const lessonId = resolvedParams?.id || "";

  return (
    <Suspense fallback={<VideoComprehensionStudioSkeleton />}>
      <VideoComprehensionPageInner lessonId={lessonId} />
    </Suspense>
  );
}
