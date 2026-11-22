"use client";
import React from "react";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";

export default function RegisterLoading() {
  return <AuthSplitSkeleton fieldCount={4} titleWidthClass="w-44" />;
}
