"use client";

import React, { Suspense } from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import MatchPairsClient from "./MatchPairsClient";

export default function MatchPairsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen bg-canvas p-6 flex flex-col items-center justify-center gap-4">
          <div className="w-full max-w-2xl space-y-4">
            <ShimmerBox className="h-10 w-48 mx-auto rounded-xl" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ShimmerBox
                  key={idx}
                  className="h-20 rounded-2xl"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <MatchPairsClient />
    </Suspense>
  );
}
