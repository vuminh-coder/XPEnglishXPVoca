"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function RegisterLoading() {
  return <AuthSplitSkeleton variant="register" titleWidthClass="w-44" />;
}
