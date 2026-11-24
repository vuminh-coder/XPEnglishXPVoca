// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("framer-motion", () => {
  const cache = new Map<string | symbol, React.ComponentType<Record<string, unknown>>>();
  return {
    motion: new Proxy(
      {},
      {
        get: (_target, prop) => {
          const existing = cache.get(prop);
          if (existing) return existing;
          const tag = typeof prop === "string" ? prop : "div";
          const Comp = ({
            children,
            initial: _i,
            animate: _a,
            exit: _e,
            transition: _t,
            layoutId: _l,
            whileHover: _wh,
            whileTap: _wt,
            ...rest
          }: Record<string, unknown> & { children?: React.ReactNode }) =>
            React.createElement(tag, rest, children);
          Comp.displayName = `MockMotion(${String(prop)})`;
          cache.set(prop, Comp);
          return Comp;
        },
      }
    ),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

import { analyzeNearMissFeedback } from "@/features/listening/utils/dictationEngine";
import { DictationWorkspace } from "@/features/listening/components/DictationWorkspace";
import { useUiStore } from "@/stores/uiStore";

describe("Dictation Sequential Checking, Space/W Shortcuts & Visual Near-Miss Feedback", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
    useUiStore.setState({ theme: "light", sidebarCollapsed: false });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe("analyzeNearMissFeedback (spoiler-free character diff)", () => {
    it("detects adjacent swaps on 4-letter words and missing letters without leaking answer", () => {
      const swapRes = analyzeNearMissFeedback("waer", "wear");
      expect(swapRes.isNearMiss).toBe(true);
      expect(swapRes.similarityPercent).toBeGreaterThanOrEqual(70);
      expect(swapRes.cells.map((c) => c.char).join("")).toBe("waer");
      expect(swapRes.hintLabel.toLowerCase()).not.toContain("wear");

      const envRes = analyzeNearMissFeedback("enviroment", "environment");
      expect(envRes.isNearMiss).toBe(true);
      expect(envRes.missingSlotCount).toBe(1);
      expect(envRes.targetLength).toBe(11);
      expect(envRes.hintLabel.toLowerCase()).not.toContain("environment");

      const suffixRes = analyzeNearMissFeedback("work", "worked");
      expect(suffixRes.isNearMiss).toBe(true);
      expect(suffixRes.reason).toContain("hậu tố");

      expect(analyzeNearMissFeedback("caat", "cats").isNearMiss).toBe(false);
    });
  });

  describe("DictationWorkspace keyboard & sequential rules", () => {
    it("uses Space inside input to toggle Play/Pause instead of checking word, and W outside input to focus without leaking chars", async () => {
      const onPlayAudio = vi.fn();
      const onWordMatched = vi.fn();

      render(
        <DictationWorkspace
          sentenceText="Look at world."
          sentenceId={1}
          onPlayAudio={onPlayAudio}
          onWordMatched={onWordMatched}
        />
      );

      const input = screen.getByRole("textbox") as HTMLInputElement;
      input.focus();
      expect(document.activeElement).toBe(input);

      // Typing a word + pressing Space must trigger Play/Pause without checking word or leaking space
      fireEvent.change(input, { target: { value: "Look" } });
      fireEvent.keyDown(input, { key: " ", code: "Space" });
      // Simulate raw CDP/IME space insertion attempt immediately after Space keydown
      fireEvent.change(input, { target: { value: "Look " } });

      expect(onPlayAudio).toHaveBeenCalledTimes(1);
      expect(onWordMatched).not.toHaveBeenCalled();
      expect(input.value).toBe("Look");

      // Pressing Escape blurs cleanly, then W refocuses without leaking 'w'
      fireEvent.keyDown(input, { key: "Escape", code: "Escape" });
      expect(document.activeElement).not.toBe(input);

      const outsideBtn = screen.getByRole("button", { name: /Xem chữ đầu/i });
      outsideBtn.focus();
      fireEvent.keyDown(window, { key: "w", code: "KeyW" });
      await waitFor(() => {
        expect(document.activeElement).toBe(input);
      });
      // Simulate raw CDP/IME 'w' leak attempt right after W focus
      fireEvent.change(input, { target: { value: "Lookw" } });
      expect(input.value).toBe("Look");

      // Typing 'w' while focused inside input works normally
      const keyEvent = new KeyboardEvent("keydown", { key: "w", code: "KeyW", cancelable: true, bubbles: true });
      input.dispatchEvent(keyEvent);
      expect(keyEvent.defaultPrevented).toBe(false);
    });

    it("enforces strict left-to-right sequential order and refuses skipping to later words", () => {
      const onWordMatched = vi.fn();
      const onSentenceCompleted = vi.fn();

      render(
        <DictationWorkspace
          sentenceText="First listen very carefully."
          sentenceId={2}
          onWordMatched={onWordMatched}
          onSentenceCompleted={onSentenceCompleted}
        />
      );

      const input = screen.getByRole("textbox") as HTMLInputElement;

      // Try to skip ahead to word #4 ("carefully") before finishing word #1 ("First")
      fireEvent.change(input, { target: { value: "carefully" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onWordMatched).not.toHaveBeenCalled();
      expect(input.value).toBe("carefully");
      expect(screen.getByTestId("dictation-word-box").className).toContain("border-rose-300");

      // Now enter word #1 ("First") cleanly via Enter
      fireEvent.change(input, { target: { value: "First" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onWordMatched).toHaveBeenCalledWith("First", 0);
      expect(input.value).toBe("");

      // Multi-word input still stops cleanly on first mismatch without skipping ahead
      fireEvent.change(input, { target: { value: "listen carefully" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onWordMatched).toHaveBeenCalledWith("listen", 1);
      expect(onWordMatched).toHaveBeenCalledTimes(2);
      // Remaining unmatched part stays ready in input targeting word #3
      expect(input.value).toBe("carefully");
      expect(screen.getByTestId("dictation-word-box").className).toContain("border-rose-300");

      // Complete #3 and #4 cleanly
      fireEvent.change(input, { target: { value: "very carefully" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onSentenceCompleted).toHaveBeenCalledWith({
        matchedCount: 4,
        totalCount: 4,
      });
    });

    it("highlights word-box and input in Amber on near-miss without rendering noisy extra boxes", () => {
      const onWordMatched = vi.fn();

      render(
        <DictationWorkspace
          sentenceText="Unforeseen results happen."
          sentenceId={3}
          onWordMatched={onWordMatched}
        />
      );

      const input = screen.getByRole("textbox") as HTMLInputElement;
      const wordBox = screen.getByTestId("dictation-word-box");

      fireEvent.change(input, { target: { value: "unforseen" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onWordMatched).not.toHaveBeenCalled();
      expect(input.value).toBe("unforseen");
      expect(input.className).toContain("border-amber-500");
      expect(wordBox.className).toContain("border-amber-400");
      expect(screen.queryByTestId("near-miss-feedback")).toBeNull();
      expect(screen.queryByTestId("order-feedback")).toBeNull();

      // Fix the typo and submit cleanly
      fireEvent.change(input, { target: { value: "unforeseen" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onWordMatched).toHaveBeenCalledWith("Unforeseen", 0);
      expect(input.value).toBe("");
    });
  });
});
