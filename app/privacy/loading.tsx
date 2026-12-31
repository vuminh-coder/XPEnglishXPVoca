import React from "react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export default function LegalDocumentLoading() {
  return (
    <div
      className="min-h-screen bg-canvas text-main py-10 sm:py-14 px-4 sm:px-6 lg:px-8 font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải nội dung..."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between pb-5 border-b border-theme">
          <ShimmerBox className="h-9 w-36 rounded-xl" />
          <ShimmerBox className="h-4 w-32 rounded" />
        </div>

        <div className="space-y-3">
          <ShimmerBox className="h-7 w-56 rounded-xl bg-brand/20" />
          <ShimmerText className="h-9 w-4/5 rounded-xl" />
          <ShimmerText className="h-4 w-full max-w-2xl" />
        </div>

        <div className="p-6 sm:p-8 bg-surface border border-theme rounded-2xl shadow-md space-y-6">
          <div className="space-y-2.5">
            <ShimmerText className="h-5 w-60" />
            <ShimmerText className="h-4 w-full" />
            <ShimmerText className="h-4 w-11/12" />
          </div>
          <div className="space-y-3">
            <ShimmerText className="h-5 w-64" />
            <div className="p-4 bg-canvas-subtle rounded-xl border border-theme space-y-2.5">
              {[1, 2, 3].map((row) => (
                <ShimmerText key={row} className="h-4 w-5/6" />
              ))}
            </div>
          </div>
          {[3, 4].map((idx) => (
            <div key={idx} className="space-y-2.5">
              <ShimmerText className="h-5 w-60" />
              <ShimmerText className="h-4 w-full" />
              <ShimmerText className="h-4 w-11/12" />
            </div>
          ))}
        </div>

        <ShimmerText className="h-4 w-72 mx-auto" />
      </div>
    </div>
  );
}
