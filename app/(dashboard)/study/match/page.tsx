"use client";

import React, { Suspense } from "react";
import MatchPairsClient from "./MatchPairsClient";
import MatchPairsLoading from "./loading";

export default function MatchPairsPage() {
  return (
    <Suspense fallback={<MatchPairsLoading />}>
      <MatchPairsClient />
    </Suspense>
  );
}
