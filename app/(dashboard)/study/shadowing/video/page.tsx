"use client";

import React, { Suspense } from "react";
import {
  ListeningSpeakingPageContent,
  ListeningSpeakingVideoSuspenseFallback,
} from "@/features/listening";

export default function ShadowingVideoPage() {
  return (
    <Suspense fallback={<ListeningSpeakingVideoSuspenseFallback forcedPractice="shadowing" />}>
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/video"
        initialMode="video"
        defaultPracticeMode="shadowing"
      />
    </Suspense>
  );
}
