"use client";
import React, { Suspense, useEffect } from "react";
import Sidebar from "@/shared/components/layout/Sidebar";
import BottomNav from "@/shared/components/layout/BottomNav";
import { ToastContainer } from "@/shared/components/ui/Toast";
import { AccountComplianceBanners } from "@/features/auth/components/AccountComplianceBanners";
import { useUiStore } from "@/stores/uiStore";
import { useUserStore } from "@/stores/userStore";
import { usePathname, useSearchParams } from "next/navigation";

function DashboardSearchSync({ onSearchChange }: { onSearchChange: (search: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    onSearchChange(searchParams?.toString() || "");
  }, [searchParams, onSearchChange]);
  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed, hideBottomNav } = useUiStore();
  const pathname = usePathname();
  const [searchStr, setSearchStr] = React.useState("");

  useEffect(() => {
    const state = useUserStore.getState();
    if (!state.hasCheckedSession && !state.isCheckingSession) {
      void state.checkSession();
    }
  }, []);

  const isExamResultRoute = Boolean(
    pathname?.startsWith("/study/exam-prep/result") ||
    (pathname?.startsWith("/study/exam-prep/") && pathname.endsWith("/result"))
  );

  const isExamWorkspaceActive =
    !isExamResultRoute &&
    (pathname?.startsWith("/study/exam-prep") || pathname?.startsWith("/study/exams")) &&
    sidebarCollapsed;

  const isClientStudioRoute = Boolean(
    searchStr.includes("id=") ||
    searchStr.includes("lessonId=") ||
    searchStr.includes("theme=") ||
    searchStr.includes("themeId=") ||
    searchStr.includes("unit=") ||
    searchStr.includes("deck=") ||
    searchStr.includes("mode=checkpoint") ||
    pathname?.includes("/comprehension")
  );

  const isStudioPracticeRoute = Boolean(
    pathname?.startsWith("/study/listening-speaking") ||
    pathname?.startsWith("/study/dictation") ||
    pathname?.startsWith("/study/listening") ||
    pathname?.startsWith("/study/shadowing") ||
    pathname?.startsWith("/study/reading") ||
    (pathname?.startsWith("/vocabulary") && !pathname.startsWith("/vocabulary/result")) ||
    pathname?.startsWith("/study/practice") ||
    pathname?.startsWith("/study/word-link") ||
    pathname?.startsWith("/study/sentence-builder")
  );

  const isStudioWorkspaceActive =
    isStudioPracticeRoute && (hideBottomNav || isClientStudioRoute);

  return (
    <>
      <Suspense fallback={null}>
        <DashboardSearchSync onSearchChange={setSearchStr} />
      </Suspense>
      <aside id="app-sidebar">
        <Sidebar />
      </aside>
      <main
        id="app-content"
        className={`main-content no-right-sidebar !p-0 ${
          sidebarCollapsed ? "sidebar-collapsed" : ""
        } ${isExamWorkspaceActive ? "exam-workspace-active" : ""} ${
          isStudioWorkspaceActive ? "studio-workspace-active" : ""
        }`}
      >
        <div id="app-view-container" className="animate-fade-in">
          <AccountComplianceBanners />
          {children}
        </div>
      </main>
      <BottomNav />
      <ToastContainer />
    </>
  );
}
