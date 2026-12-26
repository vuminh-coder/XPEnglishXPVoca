"use client";

import React from "react";
import { Wand2 } from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed header skeleton for `/study/exam-prep` Hub.
 * Keeps `<h1>Thi thử đề chuẩn</h1>` and `"Tạo Đề Mới AI"` primary CTA pill mounted immediately.
 */
export function ExamHubHeaderSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
        <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
          Thi thử đề chuẩn
        </h1>
        <span aria-busy="true" className="inline-flex">
          <ShimmerText className="h-4 w-32 rounded" />
        </span>
      </div>

      <span className="hidden lg:flex h-9 px-4 rounded-full bg-brand/85 text-[var(--color-primary-contrast)] text-xs sm:text-[0.8125rem] items-center gap-1.5 font-semibold shrink-0 opacity-85">
        <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Tạo Đề Mới AI</span>
      </span>
    </div>
  );
}
