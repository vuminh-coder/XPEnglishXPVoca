"use client";

import React, { Suspense } from "react";
import {
  ListeningSpeakingPageContent,
  ListeningSpeakingAudioSuspenseFallback,
} from "@/features/listening";

export default function DictationAudioPage() {
  return (
    <Suspense fallback={<ListeningSpeakingAudioSuspenseFallback />}>
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
        defaultPracticeMode="dictation"
      />
    </Suspense>
  );
}
