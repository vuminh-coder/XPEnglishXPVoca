import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export default function LegalDocumentLoading() {
  return (
    <div
      className="min-h-screen bg-canvas text-main py-10 sm:py-14 px-4 sm:px-6 lg:px-8 font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải nội dung..."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between pb-5 border-b border-theme">
          <div className="flex items-center gap-2.5">
            <ShimmerBox className="h-9 w-36 rounded-xl" />
            <ShimmerBox className="h-8 w-8 rounded-xl" />
          </div>
          <ShimmerBox className="h-4 w-32 rounded" />
        </div>

        <div className="space-y-3">
          <ShimmerBox className="h-7 w-48 rounded-xl bg-brand/20" />
          <ShimmerBox className="h-9 w-4/5 rounded-xl" />
          <ShimmerBox className="h-4 w-full max-w-2xl rounded" />
        </div>

        <div className="p-6 sm:p-8 bg-surface border border-theme rounded-2xl shadow-md space-y-6">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-2.5">
              <ShimmerBox className="h-5 w-60 rounded" />
              <ShimmerBox className="h-4 w-full rounded" />
              <ShimmerBox className="h-4 w-11/12 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
