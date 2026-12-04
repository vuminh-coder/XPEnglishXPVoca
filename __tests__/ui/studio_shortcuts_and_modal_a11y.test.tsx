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
  const MotionDiv = ReactMod.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & Record<string, unknown>>(
    (
      {
        children,
        initial: _i,
        animate: _a,
        exit: _e,
        transition: _t,
        whileTap: _wt,
        layout: _layout,
        layoutId: _lid,
        ...rest
      },
      ref
    ) => (
      <div ref={ref} {...rest}>
        {children as React.ReactNode}
      </div>
    )
  );
  MotionDiv.displayName = "MotionDiv";
  return {
    motion: { div: MotionDiv },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => false,
  };
});

import { SentenceReportModal } from "@/features/listening/components/ListeningModals";
import { LessonExplorerModal } from "@/features/shadowing/components/ShadowingModals";
import { VideoRequestModal } from "@/features/listening/components/VideoRequestModal";
import { StudioTopHeader } from "@/features/listening/components/StudioTopHeader";
import { StudioWaveformCard } from "@/features/listening/components/StudioWaveformCard";
import { StudioSentenceToolbar } from "@/features/listening/components/StudioSentenceToolbar";
import { InteractiveTranscriptSidebar } from "@/features/listening/components/InteractiveTranscriptSidebar";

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
          playbackTime={0}
          duration={5}
          isPlaying={false}
          playbackSpeed={1}
          onSpeedChange={vi.fn()}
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

  it("exposes clear Vietnamese aria-labels on icon buttons and removes rose error tint from mute icon", () => {
    if (!Element.prototype.scrollTo) {
      Element.prototype.scrollTo = vi.fn();
    }
    render(
      <>
        <StudioTopHeader
          title="Demo Lesson"
          currentMode="dictation"
          lessonQueryId="listen_001"
          showAccentSwitcher={true}
          accent="en-US"
          onAccentChange={vi.fn()}
          onBack={vi.fn()}
        />
        <StudioWaveformCard
          playbackTime={0}
          duration={5}
          isPlaying={false}
          playbackSpeed={1}
          volume={0}
          onSpeedChange={vi.fn()}
          onTogglePlay={vi.fn()}
          onSeek={vi.fn()}
        />
        <StudioSentenceToolbar
          isBookmarked={false}
          onToggleBookmark={vi.fn()}
          onReport={vi.fn()}
          fontSizeLevel={1}
          onAdjustFontSize={vi.fn()}
          autoNextSentence={false}
          onToggleAutoNext={vi.fn()}
          hideTranslation={true}
          onToggleHideTranslation={vi.fn()}
        />
        <InteractiveTranscriptSidebar
          practiceMode="dictation"
          transcript={[
            {
              id: 1,
              text: "Hello world.",
              vietnamese: "Xin chào.",
              translation: "Xin chào.",
              startTime: 0,
              endTime: 2,
            },
            {
              id: 2,
              text: "Nice to meet you.",
              vietnamese: "Rất vui được gặp.",
              translation: "Rất vui được gặp.",
              startTime: 2,
              endTime: 5,
            },
          ]}
          currentIndex={0}
          completedSentences={{}}
          onSelectSentence={vi.fn()}
          onReplaySentence={vi.fn()}
        />
      </>
    );

    expect(screen.getByRole("button", { name: "Quay lại danh sách bài học" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đổi giọng đọc tiếng Anh Mỹ" })).toBeInTheDocument();

    const muteBtn = screen.getByRole("button", { name: "Bật âm thanh" });
    expect(muteBtn).toBeInTheDocument();
    expect(muteBtn.querySelector(".text-rose-500")).toBeNull();

    expect(screen.getByRole("slider", { name: "Âm lượng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Câu trước" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tua lùi 5 giây" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Phát âm thanh câu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tua nhanh 5 giây" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Câu tiếp theo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Giảm cỡ chữ" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tăng cỡ chữ" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Hiện toàn bộ văn bản câu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nghe lại câu 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nghe câu 2" })).toBeInTheDocument();
  });
});
