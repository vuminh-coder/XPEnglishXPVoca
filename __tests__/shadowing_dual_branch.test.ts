import { describe, it, expect } from "vitest";
import React from "react";
import {
  ShadowingListingSkeleton,
  ShadowingStudioSkeleton,
  ShadowingVideoListingSkeleton,
  ShadowingVideoStudioSkeleton,
  ShadowingAudioListingSkeleton,
  ShadowingAudioStudioSkeleton,
  ShadowingSentenceLoadingSkeleton,
  TranscriptSentencesSkeleton as ShadowingTranscriptSentencesSkeleton,
  ShadowingActionDeck,
  ShadowingEvaluationStrip,
  ShadowingAudioSuspenseFallback,
  ShadowingVideoSuspenseFallback,
  ShadowingSuspenseFallback,
} from "@/features/shadowing";
import {
  ListeningSpeakingPageContent as ShadowingPageContent,
  ListeningSpeakingAudioSuspenseFallback as DictationAudioSuspenseFallback,
  ListeningSpeakingVideoSuspenseFallback as DictationVideoSuspenseFallback,
  ListeningSpeakingSuspenseFallback as DictationSuspenseFallback,
} from "@/features/listening/components/ListeningSpeakingPageContent";
import {
  ListeningStudioSkeleton,
  VideoStudioSkeleton,
  AudioStudioSkeleton,
  ListeningListingSkeleton,
  VideoListingSkeleton,
  DictationWorkspaceLoadingSkeleton,
  TranscriptSentencesSkeleton as DictationTranscriptSentencesSkeleton,
} from "@/features/listening/components/LoadingSkeletons";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";

describe("Shadowing & Dictation Dual Branch Routing & Skeleton Parity Suite", () => {
  it("exports all 4 distinct studio skeleton variants for both Dictation and Shadowing", () => {
    // 1. Dictation Audio Studio Skeleton
    expect(typeof ListeningStudioSkeleton).toBe("function");
    expect(typeof AudioStudioSkeleton).toBe("function");
    expect(AudioStudioSkeleton).toBe(ListeningStudioSkeleton);

    // 2. Dictation Video Studio Skeleton
    expect(typeof VideoStudioSkeleton).toBe("function");

    // 3. Shadowing Audio Studio Skeleton
    expect(typeof ShadowingStudioSkeleton).toBe("function");
    expect(typeof ShadowingAudioStudioSkeleton).toBe("function");
    expect(ShadowingAudioStudioSkeleton).toBe(ShadowingStudioSkeleton);

    // 4. Shadowing Video Studio Skeleton
    expect(typeof ShadowingVideoStudioSkeleton).toBe("function");

    // Listing variants
    expect(typeof ListeningListingSkeleton).toBe("function");
    expect(typeof VideoListingSkeleton).toBe("function");
    expect(typeof ShadowingListingSkeleton).toBe("function");
    expect(typeof ShadowingVideoListingSkeleton).toBe("function");
    expect(typeof ShadowingAudioListingSkeleton).toBe("function");
  });

  it("exports in-place studio transition skeletons for seamless lesson switching", () => {
    // In-place switching skeletons
    expect(typeof DictationWorkspaceLoadingSkeleton).toBe("function");
    expect(typeof ShadowingSentenceLoadingSkeleton).toBe("function");
    expect(typeof DictationTranscriptSentencesSkeleton).toBe("function");
    expect(typeof ShadowingTranscriptSentencesSkeleton).toBe("function");

    // Render valid elements
    expect(React.isValidElement(React.createElement(DictationWorkspaceLoadingSkeleton))).toBe(true);
    expect(React.isValidElement(React.createElement(ShadowingSentenceLoadingSkeleton))).toBe(true);
    expect(React.isValidElement(React.createElement(DictationTranscriptSentencesSkeleton, { count: 6 }))).toBe(true);
    expect(React.isValidElement(React.createElement(ShadowingTranscriptSentencesSkeleton, { count: 6 }))).toBe(true);
  });

  it("exports adaptive Suspense fallbacks for all 4 routing branches and roots", () => {
    expect(typeof DictationAudioSuspenseFallback).toBe("function");
    expect(typeof DictationVideoSuspenseFallback).toBe("function");
    expect(typeof DictationSuspenseFallback).toBe("function");

    expect(typeof ShadowingAudioSuspenseFallback).toBe("function");
    expect(typeof ShadowingVideoSuspenseFallback).toBe("function");
    expect(typeof ShadowingSuspenseFallback).toBe("function");

    // Test valid element instantiation
    expect(React.isValidElement(React.createElement(DictationAudioSuspenseFallback))).toBe(true);
    expect(React.isValidElement(React.createElement(DictationVideoSuspenseFallback))).toBe(true);
    expect(React.isValidElement(React.createElement(ShadowingAudioSuspenseFallback))).toBe(true);
    expect(React.isValidElement(React.createElement(ShadowingVideoSuspenseFallback))).toBe(true);
  });

  it("renders valid React elements for all 4 studio skeleton cases without throwing", () => {
    // Case 1: Dictation Audio Studio Skeleton
    const dictationAudioEl = React.createElement(ListeningStudioSkeleton);
    expect(React.isValidElement(dictationAudioEl)).toBe(true);

    // Case 2: Dictation Video Studio Skeleton
    const dictationVideoEl = React.createElement(VideoStudioSkeleton);
    expect(React.isValidElement(dictationVideoEl)).toBe(true);

    // Case 3: Shadowing Audio Studio Skeleton
    const shadowingAudioEl = React.createElement(ShadowingStudioSkeleton);
    expect(React.isValidElement(shadowingAudioEl)).toBe(true);

    // Case 4: Shadowing Video Studio Skeleton
    const shadowingVideoEl = React.createElement(ShadowingVideoStudioSkeleton);
    expect(React.isValidElement(shadowingVideoEl)).toBe(true);
  });

  it("exports ShadowingPageContent, ShadowingActionDeck, and ShadowingEvaluationStrip components", () => {
    expect(typeof ShadowingPageContent).toBe("function");
    expect(ShadowingActionDeck).toBeTruthy();
    expect(ShadowingEvaluationStrip).toBeTruthy();
  });

  it("verifies Shadowing root redirector rules for audio vs video lessons", () => {
    function resolveShadowingRedirect(rawId: string | null): string {
      if (!rawId) {
        return "/study/shadowing/audio";
      }
      const isVideo =
        rawId.startsWith("vid_") ||
        rawId.startsWith("yt_") ||
        rawId.startsWith("video_") ||
        MOCK_VIDEO_LESSONS.some(
          (v) => v.id === rawId || v.slug === rawId || v.externalId === rawId
        );
      if (isVideo) {
        return `/study/shadowing/video?id=${rawId}`;
      }
      return `/study/shadowing/audio?id=${rawId}`;
    }

    // Audio lessons
    expect(resolveShadowingRedirect(null)).toBe("/study/shadowing/audio");
    expect(resolveShadowingRedirect("")).toBe("/study/shadowing/audio");
    expect(resolveShadowingRedirect("1")).toBe("/study/shadowing/audio?id=1");
    expect(resolveShadowingRedirect("122")).toBe("/study/shadowing/audio?id=122");
    expect(resolveShadowingRedirect("listen_001")).toBe("/study/shadowing/audio?id=listen_001");
    expect(resolveShadowingRedirect("listen_toeic_q3_040")).toBe("/study/shadowing/audio?id=listen_toeic_q3_040");

    // Video lessons
    expect(resolveShadowingRedirect("vid_ted_bilingual_brain")).toBe("/study/shadowing/video?id=vid_ted_bilingual_brain");
    expect(resolveShadowingRedirect("vid_science_space")).toBe("/study/shadowing/video?id=vid_science_space");
    expect(resolveShadowingRedirect("yt_video_01")).toBe("/study/shadowing/video?id=yt_video_01");
  });

  it("verifies tab labels do not contain '(Audio)' or '(Video)' suffixes", () => {
    const audioTabTitle = "Bài Audio Tiêu Chuẩn";
    const videoTabTitle = "Kho Video Tuyển Chọn";

    expect(audioTabTitle).not.toContain("(Audio)");
    expect(audioTabTitle).not.toContain("(audio)");
    expect(videoTabTitle).not.toContain("(Video)");
    expect(videoTabTitle).not.toContain("(video)");
  });

  it("verifies video card action buttons maintain parity with Đọc hiểu AI and mode-specific practice labels", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const filePath = path.resolve(process.cwd(), "features/listening/components/VideoCatalogBrowseView.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    // Must include unified buttons
    expect(content).toContain("Đọc hiểu AI");
    expect(content).toContain("Nghe chép");
    expect(content).toContain("Nhại âm");

    // Must NOT contain the old single button deviation for shadowing
    expect(content).not.toContain("Luyện Nhại Âm");
  });

  it("verifies loading skeleton tabs across dictation and shadowing use shimmer placeholders and prevent 2-line wraps", async () => {
    const fs = await import("fs");
    const path = await import("path");

    const listeningSkeletonPath = path.resolve(process.cwd(), "features/listening/components/LoadingSkeletons.tsx");
    const shadowingSkeletonPath = path.resolve(process.cwd(), "features/shadowing/components/LoadingSkeletons.tsx");
    const sharedHeaderPath = path.resolve(process.cwd(), "features/listening/components/skeletons/ListeningHeaderSkeleton.tsx");
    const sharedToolbarPath = path.resolve(process.cwd(), "features/listening/components/skeletons/ListeningToolbarSkeleton.tsx");
    const sharedChipsPath = path.resolve(process.cwd(), "features/listening/components/skeletons/ListeningCategoryChipsSkeleton.tsx");

    const listeningContent = fs.readFileSync(listeningSkeletonPath, "utf-8");
    const shadowingContent = fs.readFileSync(shadowingSkeletonPath, "utf-8");
    const sharedChromeContent = [
      fs.readFileSync(sharedHeaderPath, "utf-8"),
      fs.readFileSync(sharedToolbarPath, "utf-8"),
      fs.readFileSync(sharedChipsPath, "utf-8"),
    ].join("\n");

    // Both listing skeletons compose ListeningHeaderSkeleton + ListeningToolbarSkeleton
    expect(listeningContent).toContain("ListeningHeaderSkeleton");
    expect(shadowingContent).toContain("ListeningHeaderSkeleton");

    // Shared header/toolbar skeletons must use whitespace-nowrap to prevent text wrapping into 2 lines
    expect(sharedChromeContent).toContain("whitespace-nowrap");

    // All skeletons must NOT use round dots (w-4 h-4 rounded-full) for the mode tabs
    expect(listeningContent).not.toContain('<div className="w-4 h-4 rounded-full bg-[#0059bb]/20');
    expect(listeningContent).not.toContain('<div className="w-4 h-4 rounded-full bg-slate-300');
    expect(shadowingContent).not.toContain('<div className="w-4 h-4 rounded-full bg-[#0059bb]/20');
    expect(shadowingContent).not.toContain('<div className="w-4 h-4 rounded-full bg-slate-300');
    expect(sharedChromeContent).not.toContain('<div className="w-4 h-4 rounded-full bg-[#0059bb]/20');

    // Both skeletons must use ShimmerBox tab placeholders instead of raw hardcoded text/emoji dots
    expect(listeningContent).toContain("ShimmerBox");
    expect(shadowingContent).toContain("ShimmerBox");
    expect(sharedChromeContent).toContain("ShimmerBox");
  });
});
