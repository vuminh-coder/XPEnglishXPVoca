"use client";

import { useSyncExternalStore } from "react";
import AiTutorWorkspace from "@/features/ai-tutor/components/AiTutorWorkspace";
import AiTutorLoading from "./loading";

const emptySubscribe = () => () => {};

export default function VoiceTutorPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <AiTutorLoading />;
  }

  return <AiTutorWorkspace />;
}
