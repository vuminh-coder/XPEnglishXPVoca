"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PracticeLoading from "../practice/loading";

export default function MatchPairsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = new URLSearchParams(searchParams.toString());
    qs.set("tab", "word-link");
    router.replace(`/study/practice?${qs.toString()}`);
  }, [router, searchParams]);

  return <PracticeLoading />;
}
