"use client";

import React, { Suspense } from "react";
import {
  ListeningSpeakingPageContent,
  ListeningSpeakingVideoSuspenseFallback,
} from "@/features/listening";

export default function ListeningSpeakingVideoPage() {
  return (
    <Suspense fallback={<ListeningSpeakingVideoSuspenseFallback />}>
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/video"
        initialMode="video"
      />
    </Suspense>
  );
}
