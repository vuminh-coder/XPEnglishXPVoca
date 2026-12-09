"use client";
import React, { Suspense, useEffect } from "react";
import Sidebar from "@/shared/components/layout/Sidebar";
import BottomNav from "@/shared/components/layout/BottomNav";
import { ToastContainer } from "@/shared/components/ui/Toast";
import { useUiStore } from "@/stores/uiStore";
import { useUserStore } from "@/stores/userStore";
import { usePathname, useSearchParams } from "next/navigation";

function DashboardLayoutShell({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed, hideBottomNav } = useUiStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    useUserStore.getState().checkSession();
  }, []);

  const isExamWorkspaceActive =
    (pathname === "/study/exam-prep" || pathname?.startsWith("/study/exams")) &&
    sidebarCollapsed;

  const isClientStudioRoute = Boolean(
    searchParams?.get("id") ||
    searchParams?.get("lessonId") ||
    searchParams?.get("theme") ||
    searchParams?.get("themeId") ||
    searchParams?.get("unit") ||
    searchParams?.get("deck") ||
    searchParams?.get("mode") === "checkpoint" ||
    pathname?.includes("/comprehension")
  );

  const isStudioPracticeRoute = Boolean(
    pathname?.startsWith("/study/listening-speaking") ||
    pathname?.startsWith("/study/dictation") ||
    pathname?.startsWith("/study/listening") ||
    pathname?.startsWith("/study/shadowing") ||
    pathname?.startsWith("/study/reading") ||
    pathname?.startsWith("/study/practice") ||
    pathname?.startsWith("/study/word-link") ||
    pathname?.startsWith("/study/sentence-builder")
  );

  const isStudioWorkspaceActive =
    isStudioPracticeRoute && (hideBottomNav || isClientStudioRoute);

  return (
    <>
      <aside
        id="app-sidebar"
        className={isStudioWorkspaceActive ? "studio-sidebar-collapsed" : ""}
      >
        <Sidebar forceInitialCollapsed={isStudioWorkspaceActive} />
      </aside>
      <main
        id="app-content"
        className={`main-content no-right-sidebar !p-0 ${
          sidebarCollapsed || isStudioWorkspaceActive ? "sidebar-collapsed" : ""
        } ${isExamWorkspaceActive ? "exam-workspace-active" : ""} ${
          isStudioWorkspaceActive ? "studio-workspace-active" : ""
        }`}
      >
        <div id="app-view-container" className="animate-fade-in">
          {children}
        </div>
      </main>
      <BottomNav />
      <ToastContainer />
    </>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main id="app-content" className="main-content no-right-sidebar !p-0">
          <div id="app-view-container">{children}</div>
        </main>
      }
    >
      <DashboardLayoutShell>{children}</DashboardLayoutShell>
    </Suspense>
  );
}
