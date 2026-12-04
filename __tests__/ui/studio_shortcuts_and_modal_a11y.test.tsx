// @vitest-environment jsdom
import React, { useState } from "react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

const hoisted = vi.hoisted(() => {
  const store: Record<string, string> = {};
  const mockLocalStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: mockLocalStorage,
    configurable: true,
    writable: true,
  });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      value: mockLocalStorage,
      configurable: true,
      writable: true,
    });
  }
  return { mockLocalStorage };
});

vi.mock("framer-motion", async () => {
  const ReactMod = await import("react");
  const MotionDiv = ReactMod.forwardRef<HTMLDivElement, ReactMod.HTMLAttributes<HTMLDivElement> & Record<string, unknown>>(
    (
      {
        children,
        initial: _i,
        animate: _a,
        exit: _e,
        transition: _t,
        whileTap: _wt,
        layoutId: _lid,
        ...rest
      },
      ref
    ) => (
      <div ref={ref} {...rest}>
        {children}
      </div>
    )
  );
  MotionDiv.displayName = "MotionDiv";
  return {
    motion: { div: MotionDiv },
    AnimatePresence: ({ children }: { children: ReactMod.ReactNode }) => <>{children}</>,
    useReducedMotion: () => false,
  };
});

import { SentenceReportModal } from "@/features/listening/components/ListeningModals";
import { LessonExplorerModal } from "@/features/shadowing/components/ShadowingModals";
import { VideoRequestModal } from "@/features/listening/components/VideoRequestModal";
import { StudioTopHeader } from "@/features/listening/components/StudioTopHeader";
import { StudioWaveformCard } from "@/features/listening/components/StudioWaveformCard";

describe("Phase 1.5 Group 2: Studio Modal A11y & Clean Shortcuts", () => {
  afterEach(() => {
    cleanup();
  });

  it("supports Escape dismissal, Tab focus trapping, and focus restoration across Studio modals", () => {
    function TestHarness() {
      const [reportOpen, setReportOpen] = useState(false);
      const [explorerOpen, setExplorerOpen] = useState(false);
      const [requestOpen, setRequestOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setReportOpen(true)}>
            Mở báo cáo
          </button>
          <button type="button" onClick={() => setExplorerOpen(true)}>
            Mở danh sách
          </button>
          <button type="button" onClick={() => setRequestOpen(true)}>
            Đề xuất video
          </button>

          <SentenceReportModal
            isOpen={reportOpen}
            sentenceIndex={0}
            onClose={() => setReportOpen(false)}
            onSubmit={vi.fn()}
          />
          <LessonExplorerModal
            isOpen={explorerOpen}
            onClose={() => setExplorerOpen(false)}
            lessonsList={[{ id: "l1", title: "Sample Lesson", level: "B1" }]}
            selectedLessonId="l1"
            onSelectLesson={vi.fn()}
          />
          <VideoRequestModal isOpen={requestOpen} onClose={() => setRequestOpen(false)} />
        </div>
      );
    }

    render(<TestHarness />);

    // 1. SentenceReportModal: Tab wraps & Escape closes + restores focus
    const openReportBtn = screen.getByRole("button", { name: "Mở báo cáo" });
    openReportBtn.focus();
    fireEvent.click(openReportBtn);

    const reportDialog = screen.getByRole("dialog");
    expect(reportDialog).toHaveAttribute("aria-modal", "true");
    expect(reportDialog.contains(document.activeElement)).toBe(true);

    const submitBtn = within(reportDialog).getByRole("button", { name: "Gửi Báo Cáo" });
    submitBtn.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(
      within(reportDialog).getByRole("button", { name: "Đóng" })
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(openReportBtn);

    // 2. LessonExplorerModal: Escape closes + restores focus
    const openExplorerBtn = screen.getByRole("button", { name: "Mở danh sách" });
    openExplorerBtn.focus();
    fireEvent.click(openExplorerBtn);
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(openExplorerBtn);

    // 3. VideoRequestModal: Escape closes + restores focus
    const openRequestBtn = screen.getByRole("button", { name: "Đề xuất video" });
    openRequestBtn.focus();
    fireEvent.click(openRequestBtn);
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(openRequestBtn);
  });

  it("removes ghost Ctrl / Shift+Arrows shortcuts from StudioTopHeader and StudioWaveformCard", () => {
    const { container } = render(
      <>
        <StudioTopHeader
          title="Demo Lesson"
          currentMode="dictation"
          lessonQueryId="listen_001"
          onBack={vi.fn()}
        />
        <StudioWaveformCard
          sentenceId="listen_001-0"
          isPlaying={false}
          currentTime={0}
          duration={5}
          onTogglePlay={vi.fn()}
          onSeek={vi.fn()}
        />
      </>
    );

    const kbdBtn = screen.getByRole("button", { name: "Phím tắt luyện tập" });
    kbdBtn.focus();
    fireEvent.click(kbdBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).queryByText("Ctrl")).toBeNull();
    expect(within(dialog).queryByText("Shift + ← / →")).toBeNull();
    expect(dialog.textContent).not.toContain("✕");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(kbdBtn);

    expect(container.querySelector('[title*="Shift +"]')).toBeNull();
    void hoisted;
  });
});
