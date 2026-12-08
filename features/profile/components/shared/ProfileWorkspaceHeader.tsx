"use client";

import React from "react";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProfileSuiteNavTabs";

export interface ProfileWorkspaceHeaderProps {
  title: string;
}

/**
 * Header tối giản chuẩn Dashboard/Premium: Tiêu đề bên trái + 3 tab gạch chân bên phải.
 */
export function ProfileWorkspaceHeader({ title }: ProfileWorkspaceHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
      <h1 className="font-display text-xl sm:text-2xl font-black text-main leading-tight tracking-tight pb-1 sm:pb-3">
        {title}
      </h1>

      <div className="-mb-px shrink-0 overflow-x-auto no-scrollbar">
        <ProfileSuiteNavTabs />
      </div>
    </header>
  );
}
