"use client";

import { ShadowingSuspenseFallback } from "@/features/shadowing";

export default function ShadowingRootLoading() {
  return <ShadowingSuspenseFallback forcedPractice="shadowing" />;
}
