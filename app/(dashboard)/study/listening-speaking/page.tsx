"use client";

import React, { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListeningListingSkeleton } from "@/features/listening";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { findVideoLessonByKey } from "@/features/listening/data/curatedVideoCatalog";

function ListeningSpeakingRedirector() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const rawId = searchParams.get("id") || searchParams.get("lessonId");
    const params = new URLSearchParams(searchParams.toString());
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
      if (isVideo) {
        router.replace(`/study/listening-speaking/video?${params.toString()}`);
        return;
      }
      router.replace(`/study/listening-speaking/audio?${params.toString()}`);
      return;
    }
    const queryStr = params.toString();
    router.replace(
      queryStr
        ? `/study/listening-speaking/audio?${queryStr}`
        : "/study/listening-speaking/audio"
    );
  }, [router, searchParams]);

  return <ListeningListingSkeleton />;
}

export default function ListeningSpeakingRoutePage() {
  return (
    <Suspense fallback={<ListeningListingSkeleton />}>
      <ListeningSpeakingRedirector />
    </Suspense>
  );
}
