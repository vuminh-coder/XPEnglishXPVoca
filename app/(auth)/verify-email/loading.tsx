"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function VerifyEmailLoading() {
  return <AuthSplitSkeleton fieldCount={1} titleWidthClass="w-44" />;
}
