"use client";

import React, { Suspense } from "react";
import {
  ListeningSpeakingPageContent,
  ListeningSpeakingAudioSuspenseFallback,
} from "@/features/listening";

export default function ShadowingAudioPage() {
  return (
    <Suspense fallback={<ListeningSpeakingAudioSuspenseFallback forcedPractice="shadowing" />}>
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
        defaultPracticeMode="shadowing"
      />
    </Suspense>
  );
}
