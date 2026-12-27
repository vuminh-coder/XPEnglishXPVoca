"use client";

import React, { useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";

interface ExamPaperCoverProps {
  exam: ExamPaper;
  className?: string;
}

// Dedicated 1-to-1 Mapping: Mỗi bài thi sở hữu một ảnh nghệ thuật độc bản riêng biệt
const EXAM_SPECIFIC_COVERS: Record<string, string> = {
  // TOEIC
  toeic_lr_2026_01: "/images/exams/cover-toeic-lr.jpg",
  toeic_lr_2026_02: "/images/exams/cover-toeic-02.jpg",
  toeic_full_4k_01: "/images/exams/cover-toeic-master.jpg",
  toeic_sw_2026_01: "/images/exams/cover-toeic-sw.jpg",
  toeic_sw_2026_02: "/images/exams/cover-toeic-sw.jpg",
  toeic_mini_speed_01: "/images/exams/cover-mini-speed.jpg",
  // IELTS
  ielts_academic_4k_01: "/images/exams/cover-ielts-academic.jpg",
  ielts_speaking_pro_01: "/images/exams/cover-ielts-speaking.jpg",
  ielts_writing_master_01: "/images/exams/cover-ielts-writing.jpg",
  ielts_academic_4k_02: "/images/exams/cover-ielts-02.jpg",
  ielts_academic_4k_03: "/images/exams/cover-ielts-academic.jpg",
  ielts_academic_4k_04: "/images/exams/cover-ielts-02.jpg",
  ielts_speaking_pro_02: "/images/exams/cover-ielts-speaking.jpg",
  ielts_writing_master_02: "/images/exams/cover-ielts-writing.jpg",
};

export function ExamPaperCover({ exam, className = "" }: ExamPaperCoverProps) {
  const isIelts = exam.type.includes("IELTS");
  const isSpeakingOnly =
    exam.type === "IELTS_SPEAKING" ||
    (exam.supportedSkills.length === 1 && exam.supportedSkills.includes("SPEAKING")) ||
    (exam.title.toLowerCase().includes("speaking") && !exam.title.toLowerCase().includes("writing"));
  const isWritingOnly =
    exam.type === "IELTS_WRITING" ||
    (exam.supportedSkills.length === 1 && exam.supportedSkills.includes("WRITING")) ||
    (exam.title.toLowerCase().includes("writing") && !exam.title.toLowerCase().includes("speaking"));
  const isSpeakingWriting =
    exam.type === "TOEIC_SPEAKING_WRITING" ||
    (exam.title.toLowerCase().includes("speaking") && exam.title.toLowerCase().includes("writing"));
  const isMini = exam.type === "TOEIC_MINI" || exam.tags.includes("AI");

  const testNumberMatch = exam.id.match(/_(\d+)$/) || exam.title.match(/(\d+)/);
  const testNumber = testNumberMatch ? testNumberMatch[1].padStart(2, "0") : null;

  let coverImage = EXAM_SPECIFIC_COVERS[exam.id];
  if (isIelts) {
    if (isSpeakingOnly) {
      coverImage = coverImage || "/images/exams/cover-ielts-speaking.jpg";
    } else if (isWritingOnly) {
      coverImage = coverImage || "/images/exams/cover-ielts-writing.jpg";
    } else {
      coverImage =
        coverImage ||
        (Number(testNumber || 1) % 2 === 0
          ? "/images/exams/cover-ielts-02.jpg"
          : "/images/exams/cover-ielts-academic.jpg");
    }
  } else if (isSpeakingWriting) {
    coverImage = coverImage || "/images/exams/cover-toeic-sw.jpg";
  } else if (isMini) {
    coverImage = coverImage || "/images/exams/cover-mini-speed.jpg";
  } else if (!coverImage) {
    const num = Number(testNumber || 1);
    if (num % 3 === 1) coverImage = "/images/exams/cover-toeic-lr.jpg";
    else if (num % 3 === 2) coverImage = "/images/exams/cover-toeic-02.jpg";
    else coverImage = "/images/exams/cover-toeic-master.jpg";
  }

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setHasError(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [coverImage]);

  return (
    <div
      className={`relative w-full aspect-[16/10] overflow-hidden shrink-0 rounded-[18px] bg-surface-input border border-theme select-none ${className}`}
    >
      {!isLoaded && !hasError && (
        <ShimmerBox className="absolute inset-0 w-full h-full rounded-none pointer-events-none" />
      )}
      {hasError ? (
        <div className="w-full h-full flex items-center justify-center bg-canvas-subtle">
          <BookOpen className="w-6 h-6 text-brand-text/60" aria-hidden="true" />
        </div>
      ) : (
        /* Pure 3D Minimalist Artwork without text/pill clutter overlaid on the image */
        <img
          ref={imgRef}
          src={coverImage}
          alt={exam.title}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover object-center group-hover:scale-[1.03] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
          decoding="async"
        />
      )}
    </div>
  );
}
