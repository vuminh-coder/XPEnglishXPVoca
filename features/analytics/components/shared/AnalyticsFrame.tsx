"use client";

import React from "react";

export interface AnalyticsFrameProps {
  topHeader: React.ReactNode;
  workspaceHeader: React.ReactNode;
  errorBanner?: React.ReactNode;
  metrics: React.ReactNode;
  body: React.ReactNode;
}

/**
 * Shared Editorial Studio frame for both `/analytics` and `/analytics/loading`.
 * Outer header divider, top hairline borders, and desktop responsive gutters mount on frame 0
 * while dynamic data sections inside stream strictly top-to-bottom.
 */
export function AnalyticsFrame({
  topHeader,
  workspaceHeader,
  errorBanner,
  metrics,
  body,
}: AnalyticsFrameProps) {
  return (
    <div className="w-full min-h-screen bg-canvas font-sans select-none">
      {topHeader}

      <div
        className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-24 sm:pb-14"
        suppressHydrationWarning
      >
        {workspaceHeader}
        {errorBanner}
        {metrics}
        {body}
      </div>
    </div>
  );
}
