"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function ForgotPasswordLoading() {
  return <AuthSplitSkeleton variant="forgot-password" titleWidthClass="w-40" />;
}
