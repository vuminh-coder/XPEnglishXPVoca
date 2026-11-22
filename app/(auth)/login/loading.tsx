"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function LoginLoading() {
  return <AuthSplitSkeleton fieldCount={2} titleWidthClass="w-36" />;
}
