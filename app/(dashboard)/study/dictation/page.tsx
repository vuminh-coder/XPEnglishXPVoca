"use client";

import React, { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListeningListingSkeleton } from "@/features/listening";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { findVideoLessonByKey } from "@/features/listening/data/curatedVideoCatalog";

function DictationRedirector() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const rawId = searchParams.get("id") || searchParams.get("lessonId");
    const params = new URLSearchParams(searchParams.toString());
    if (!params.has("mode")) {
      params.set("mode", "dictation");
    }
    if (rawId) {
      params.set("id", rawId);
      params.delete("lessonId");
      const isVideo =
        rawId.startsWith("mov_") ||
        rawId.startsWith("vid_") ||
        rawId.startsWith("yt_") ||
        rawId.startsWith("video_") ||
        Boolean(findVideoLessonByKey(rawId)) ||
        MOCK_VIDEO_LESSONS.some(
          (v) => v.id === rawId || v.slug === rawId || v.externalId === rawId
        );
      router.replace(
        `/study/listening-speaking/${isVideo ? "video" : "audio"}?${params.toString()}`
      );
      return;
    }
    router.replace(`/study/listening-speaking/audio?${params.toString()}`);
  }, [router, searchParams]);

  return <ListeningListingSkeleton />;
}

export default function DictationRoutePage() {
  return (
    <Suspense fallback={<ListeningListingSkeleton />}>
      <DictationRedirector />
    </Suspense>
  );
}
