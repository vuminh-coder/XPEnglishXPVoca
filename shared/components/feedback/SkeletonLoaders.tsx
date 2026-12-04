import React from "react";
export { ShimmerBox, ShimmerCircle, ShimmerText } from "./ShimmerSkeleton";
export { AppTopHeaderSkeleton } from "./AppTopHeaderSkeleton";

export function SkeletonCard() {
  return (
    <div className="p-5 bg-surface border border-theme rounded-2xl shadow-xs h-full">
      <div className="space-y-3 animate-pulse">
        <div className="h-5 w-2/3 bg-canvas-subtle rounded-md" />
        <div className="h-3 w-1/3 bg-canvas-subtle rounded-md" />
        <div className="space-y-2 pt-2">
          <div className="h-3.5 w-full bg-canvas-subtle rounded-md" />
          <div className="h-3.5 w-5/6 bg-canvas-subtle rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-6 animate-pulse select-none">
      {/* Upper stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 bg-surface border border-theme rounded-2xl shadow-xs h-28">
            <div className="flex justify-between items-center">
              <div className="w-8 h-8 rounded-lg bg-canvas-subtle" />
              <div className="w-12 h-4 rounded-md bg-canvas-subtle" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-6 w-16 bg-canvas-subtle rounded-md" />
              <div className="h-3 w-24 bg-canvas-subtle rounded-md" />
            </div>
          </div>
        ))}
      </div>

      {/* Main sections grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 bg-surface border border-theme rounded-2xl shadow-xs h-64">
            <div className="h-5 w-40 bg-canvas-subtle rounded-md mb-4" />
            <div className="h-full w-full bg-canvas-subtle rounded-xl" />
          </div>
        </div>
        <div className="p-6 bg-surface border border-theme rounded-2xl shadow-xs h-[21.875rem]">
          <div className="h-5 w-32 bg-canvas-subtle rounded-md mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 py-1">
                <div className="w-8 h-8 rounded-full bg-canvas-subtle shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-1/2 bg-canvas-subtle rounded-md" />
                  <div className="h-3 w-1/3 bg-canvas-subtle rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonVocabList() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-canvas-subtle rounded-lg" />
          <div className="h-3.5 w-32 bg-canvas-subtle rounded-md" />
        </div>
        <div className="w-24 h-9 rounded-xl bg-canvas-subtle" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 bg-surface border border-theme rounded-2xl shadow-xs h-44 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between">
                <div className="h-5 w-32 bg-canvas-subtle rounded-md" />
                <div className="w-7 h-7 rounded-full bg-canvas-subtle" />
              </div>
              <div className="h-3.5 w-2/3 bg-canvas-subtle rounded-md" />
              <div className="h-3 w-5/6 bg-canvas-subtle rounded-md" />
            </div>
            <div className="h-8 bg-canvas-subtle rounded-xl mt-4 border border-theme" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonChat() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex gap-3 justify-start max-w-[80%]">
        <div className="w-8 h-8 rounded-full bg-canvas-subtle shrink-0" />
        <div className="rounded-2xl p-4 bg-canvas-subtle border border-theme flex-1 space-y-2">
          <div className="h-3.5 w-full bg-surface rounded-md" />
          <div className="h-3.5 w-5/6 bg-surface rounded-md" />
        </div>
      </div>
      <div className="flex gap-3 justify-end max-w-[80%] ml-auto">
        <div className="rounded-2xl p-4 bg-brand-tint border border-brand-subtle text-right flex-1 space-y-2">
          <div className="h-3.5 w-3/4 bg-brand-tint rounded-md ml-auto" />
          <div className="h-3.5 w-1/2 bg-brand-tint rounded-md ml-auto" />
        </div>
        <div className="w-8 h-8 rounded-full bg-brand shrink-0 opacity-80" />
      </div>
      <div className="flex gap-3 justify-start max-w-[80%]">
        <div className="w-8 h-8 rounded-full bg-canvas-subtle shrink-0" />
        <div className="rounded-2xl p-4 bg-canvas-subtle border border-theme flex-1 space-y-2">
          <div className="h-3.5 w-4/5 bg-surface rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonExercise() {
  return (
    <div className="space-y-6 max-w-lg mx-auto animate-pulse">
      <div className="p-6 bg-surface border border-theme rounded-2xl shadow-xs h-56 flex flex-col justify-center items-center gap-4">
        <div className="h-4 w-24 bg-canvas-subtle rounded-md" />
        <div className="h-8 w-48 bg-canvas-subtle rounded-lg" />
        <div className="h-4 w-32 bg-canvas-subtle rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 bg-canvas-subtle border border-theme rounded-xl h-14 flex items-center">
            <div className="h-4 w-2/3 bg-surface rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
