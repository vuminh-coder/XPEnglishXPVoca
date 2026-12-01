"use client";

import React, { Suspense, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  ListeningListingSkeleton,
  ListeningStudioSkeleton,
  VideoListingSkeleton,
  VideoStudioSkeleton,
} from "./LoadingSkeletons";
import {
  ShadowingListingSkeleton,
  ShadowingStudioSkeleton,
  ShadowingVideoListingSkeleton,
  ShadowingVideoStudioSkeleton,
} from "@/features/shadowing/components/LoadingSkeletons";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isLikelyVideoLessonId(id: string | null | undefined): boolean {
  if (!id) return false;
  const trimmed = id.trim();
  return (
    trimmed.startsWith("vid_") ||
    trimmed.startsWith("mov_") ||
    trimmed.startsWith("yt_") ||
    trimmed.startsWith("video_") ||
    UUID_REGEX.test(trimmed)
  );
}

function resolveMediaSkeletonFromParams(
  params: URLSearchParams | Readonly<URLSearchParams>,
  forcedMedia?: "audio" | "video"
) {
  const idParam = params.get("id") || params.get("lessonId");
  const isShadowing = params.get("mode") === "shadowing";
  const isVideo =
    forcedMedia === "video" ||
    (forcedMedia !== "audio" && isLikelyVideoLessonId(idParam));

  if (idParam) {
    if (isShadowing) {
      return isVideo ? <ShadowingVideoStudioSkeleton /> : <ShadowingStudioSkeleton />;
    }
    return isVideo ? <VideoStudioSkeleton /> : <ListeningStudioSkeleton />;
  }

  if (isShadowing) {
    return isVideo ? <ShadowingVideoListingSkeleton /> : <ShadowingListingSkeleton />;
  }
  return isVideo ? <VideoListingSkeleton /> : <ListeningListingSkeleton />;
}

function SearchParamsAdaptiveInner({
  forcedMedia,
}: {
  forcedMedia?: "audio" | "video";
}) {
  const searchParams = useSearchParams();
  return resolveMediaSkeletonFromParams(searchParams, forcedMedia);
}

/**
 * Use inside Next.js App Router `loading.tsx` (wraps `useSearchParams` in an isolated Suspense).
 */
export function AdaptiveListeningAudioLoading() {
  return (
    <Suspense fallback={<ListeningListingSkeleton />}>
      <SearchParamsAdaptiveInner forcedMedia="audio" />
    </Suspense>
  );
}

export function AdaptiveListeningVideoLoading() {
  return (
    <Suspense fallback={<VideoListingSkeleton />}>
      <SearchParamsAdaptiveInner forcedMedia="video" />
    </Suspense>
  );
}

const emptySubscribe = () => () => {};
const getClientUrlKey = () =>
  `${window.location.pathname}__${window.location.search}`;
const getServerUrlKey = () => "";

/**
 * Use safely inside `Suspense fallback={...}` without suspending or causing SSR hydration mismatches.
 */
export function ClientUrlAdaptiveMediaFallback({
  forcedMedia,
  forcedPractice,
}: {
  forcedMedia?: "audio" | "video";
  forcedPractice?: "dictation" | "shadowing";
}) {
  const urlKey = useSyncExternalStore(
    emptySubscribe,
    getClientUrlKey,
    getServerUrlKey
  );

  if (urlKey) {
    const sepIdx = urlKey.indexOf("__");
    const pathname = sepIdx >= 0 ? urlKey.slice(0, sepIdx) : "";
    const search = sepIdx >= 0 ? urlKey.slice(sepIdx + 2) : "";
    const params = new URLSearchParams(search);
    const idParam = params.get("id") || params.get("lessonId");
    const isShadowing =
      forcedPractice === "shadowing" || params.get("mode") === "shadowing";
    const isVideo =
      forcedMedia === "video" ||
      pathname.includes("/video") ||
      (forcedMedia !== "audio" &&
        !pathname.includes("/audio") &&
        isLikelyVideoLessonId(idParam));

    if (idParam) {
      if (isShadowing) {
        return isVideo ? <ShadowingVideoStudioSkeleton /> : <ShadowingStudioSkeleton />;
      }
      return isVideo ? <VideoStudioSkeleton /> : <ListeningStudioSkeleton />;
    }

    if (isShadowing) {
      return isVideo ? <ShadowingVideoListingSkeleton /> : <ShadowingListingSkeleton />;
    }
    return isVideo ? <VideoListingSkeleton /> : <ListeningListingSkeleton />;
  }

  if (forcedPractice === "shadowing") {
    return forcedMedia === "video" ? (
      <ShadowingVideoListingSkeleton />
    ) : (
      <ShadowingListingSkeleton />
    );
  }
  return forcedMedia === "video" ? <VideoListingSkeleton /> : <ListeningListingSkeleton />;
}
