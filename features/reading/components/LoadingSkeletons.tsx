"use client";
import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/SkeletonLoaders";
import {
  ReadingCardShimmer,
  ReadingHeaderSkeleton,
  ReadingRowsSkeleton,
  ReadingStudioWorkspaceSkeleton,
} from "./skeletons";

export { ReadingCardShimmer };

/**
 * Skeleton cho trang Luyện Đọc dạng LISTING (/study/reading).
 * Giữ nguyên tiêu đề `Đọc hiểu`, filter pills có viền và tiêu đề các hàng chủ đề;
 * chỉ khung dữ liệu động bên trong hiển thị shimmer.
 */
export function ReadingListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 sm:pb-14">
      {/* 1. MOBILE-ONLY TOP HEADER BAR (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* 2. SPACIOUS CENTERED CATALOG SKELETON */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-6 pb-8 space-y-4 sm:space-y-5">
        <ReadingHeaderSkeleton />
        <ReadingRowsSkeleton />
      </div>
    </div>
  );
}

/**
 * Skeleton cho Phòng Luyện Đọc & Phân Tích Đoạn Văn (/study/reading/[id]).
 * Giữ nguyên khung tab `Bài đọc | Câu hỏi | Tra từ`, nút `Quay lại` và viền dock phải.
 */
export function ReadingStudioSkeleton() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden select-none font-sans bg-canvas">
      {/* 1A. MOBILE APPTOPHEADER SKELETON (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        rightDesktopExtraWidths={["w-16", "w-16"]}
      />

      <ReadingStudioWorkspaceSkeleton />
    </div>
  );
}
