"use client";

import React from "react";
import { Headphones, Mic } from "lucide-react";
import { StudyMediaHubTabs } from "../StudyMediaHubTabs";

export interface ListeningHeaderSkeletonProps {
  activeMediaTab: "audio" | "video";
  practiceMode?: "dictation" | "shadowing";
}

/**
 * Framed static header & tab chrome for `/study/listening-speaking`.
 * Keeps `<h1>Luyện Nghe – Nói</h1>`, Dictation | Shadowing mode tabs, and
 * Audio | Video StudyMediaHubTabs mounted immediately from frame 0.
 */
export function ListeningHeaderSkeleton({
  activeMediaTab,
  practiceMode = "dictation",
}: ListeningHeaderSkeletonProps) {
  const isShadowing = practiceMode === "shadowing";
  const branch = "listening-speaking" as const;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2.5">
        <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
            Luyện Nghe – Nói
          </h1>
          <span className="hidden md:inline text-xs font-medium text-sub">
            {isShadowing
              ? "· Nhại âm theo người bản xứ & chấm phát âm AI 6 tiêu chí"
              : "· Nghe chép chính tả từng câu rèn phản xạ nghe sâu"}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ luyện tập Nghe – Nói"
          className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
        >
          {(
            [
              { id: "dictation" as const, label: "Dictation", Icon: Headphones },
              { id: "shadowing" as const, label: "Shadowing", Icon: Mic },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = practiceMode === id;
            return (
              <span
                key={id}
                role="tab"
                aria-selected={isActive}
                className={`relative pb-2 pt-0.5 text-[0.8125rem] sm:text-sm flex items-center gap-1.5 select-none whitespace-nowrap ${
                  isActive ? "text-brand-text font-extrabold" : "text-sub font-semibold"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand" />
                )}
              </span>
            );
          })}
        </div>
      </div>

      <StudyMediaHubTabs
        branch={branch}
        practiceMode={practiceMode}
        activeMode={activeMediaTab}
      />
    </>
  );
}
