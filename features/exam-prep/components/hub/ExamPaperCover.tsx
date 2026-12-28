"use client";

import React, { useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";
import { getExamCoverImage } from "@/features/exam-prep/utils/examImageMapper";

interface ExamPaperCoverProps {
  exam: ExamPaper;
  className?: string;
}

export function ExamPaperCover({ exam, className = "" }: ExamPaperCoverProps) {
  const coverImage = getExamCoverImage(exam);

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
        /* Clean editorial photography without overlaid text clutter */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={coverImage}
          alt={exam.title}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover object-center group-hover:scale-[1.03] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
