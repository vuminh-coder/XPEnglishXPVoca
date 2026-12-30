"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function VerifyEmailLoading() {
  return <AuthSplitSkeleton variant="verify-email" titleWidthClass="w-44" />;
}
