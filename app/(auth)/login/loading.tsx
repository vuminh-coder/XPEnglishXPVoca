"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function LoginLoading() {
  return <AuthSplitSkeleton variant="login" titleWidthClass="w-32" />;
}
