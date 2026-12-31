"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ExamResultLoading from "./loading";
import { ExamResultView } from "@/features/exam-prep/components/ExamResultView";

function LegacyExamResultContent() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id") || searchParams.get("exam") || "1";
  return <ExamResultView examIdParam={idParam} />;
}

export default function ExamResultPage() {
  return (
    <Suspense fallback={<ExamResultLoading />}>
      <LegacyExamResultContent />
    </Suspense>
  );
}
