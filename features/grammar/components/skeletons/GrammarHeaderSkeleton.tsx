"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed header skeleton for `/study/grammar`:
 * Keeps `<h1>Cẩm Nang Ngữ Pháp</h1>`, subtitle, and `"Tiếp tục"` pill CTA shape visible immediately.
 */
export function GrammarHeaderSkeleton() {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
      <div className="min-w-0 space-y-1">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
            Cẩm Nang Ngữ Pháp
          </h1>
          <span aria-busy="true" className="inline-flex">
            <ShimmerText className="h-4 w-24 rounded" />
          </span>
        </div>
        <p className="text-xs sm:text-sm text-sub">
          60 chuyên đề TOEIC trọng tâm — công thức ngắn gọn, lỗi hay sai và luyện tập phản xạ cùng AI Tutor.
        </p>
      </div>

      <span className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-brand/85 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 opacity-85">
        <span>Tiếp tục lộ trình</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </span>
    </header>
  );
}
