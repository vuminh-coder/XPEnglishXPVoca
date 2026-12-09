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
      expect(screen.getByTestId("dictation-word-box").className).toContain("border-crimson-accent");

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
      expect(screen.getByTestId("dictation-word-box").className).toContain("border-crimson-accent");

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
      expect(input.className).toContain("border-amber-accent");
      expect(wordBox.className).toContain("border-amber-accent");
      expect(screen.queryByTestId("near-miss-feedback")).toBeNull();
      expect(screen.queryByTestId("order-feedback")).toBeNull();

      // Fix the typo and submit cleanly
      fireEvent.change(input, { target: { value: "unforeseen" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onWordMatched).toHaveBeenCalledWith("Unforeseen", 0);
      expect(input.value).toBe("");
    });
  });

  describe("Smart Single-Row Horizontal Word Track (Lookahead 30%, Snap-Back, Reset & Wheel)", () => {
    it("keeps mov_insp_11 sentence 1 on a single nowrap row, tracks with 30% lookahead, snaps back, resets auto, and supports vertical wheel horizontal scroll", async () => {
      const sentence =
        "I'm going to recommend to the disciplinary committee that you be expelled, Mr. Simms.";

      const { container, rerender } = render(
        <DictationWorkspace
          sentenceText={sentence}
          sentenceId={101}
          lessonId="mov_insp_11"
          sentenceIndex={0}
        />
      );

      const rawStrip = container.querySelector(".flex-nowrap.overflow-x-auto") as HTMLDivElement | null;
      expect(rawStrip).not.toBeNull();
      const strip = rawStrip!;
      expect(strip.className).toContain("overflow-y-hidden");
      expect(container.querySelector(".flex-wrap.overflow-y-auto")).toBeNull();

      // Mock realistic overflow geometry (500px viewport over 1400px strip = 900px maxScrollLeft)
      let currentScrollLeft = 0;
      Object.defineProperty(strip, "clientWidth", { configurable: true, get: () => 500 });
      Object.defineProperty(strip, "scrollWidth", { configurable: true, get: () => 1400 });
      Object.defineProperty(strip, "scrollLeft", {
        configurable: true,
        get: () => currentScrollLeft,
        set: (val: number) => {
          currentScrollLeft = val;
        },
      });
      strip.getBoundingClientRect = () =>
        ({ left: 0, right: 500, top: 0, bottom: 48, width: 500, height: 48 }) as DOMRect;

      const tokenWrappers = Array.from(strip.children) as HTMLDivElement[];
      expect(tokenWrappers).toHaveLength(14);
      tokenWrappers.forEach((wrapper, idx) => {
        wrapper.getBoundingClientRect = () =>
          ({
            left: idx * 100 - currentScrollLeft,
            right: idx * 100 + 90 - currentScrollLeft,
            top: 4,
            bottom: 44,
            width: 90,
            height: 40,
          }) as DOMRect;
      });

      const scrollToCalls: Array<ScrollToOptions> = [];
      strip.scrollTo = ((arg: ScrollToOptions | number) => {
        if (typeof arg === "object" && arg !== null) {
          scrollToCalls.push(arg);
          if (typeof arg.left === "number") {
            currentScrollLeft = arg.left;
          }
        }
      }) as typeof strip.scrollTo;

      // Advance sequentially through first 4 words so word index 4 ("to" at x=400) becomes active
      const input = screen.getByRole("textbox") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "I'm going to recommend" } });
      fireEvent.keyDown(input, { key: "Enter" });

      // 30% Lookahead Anchor: 500 * 0.30 = 150 -> wordLeft(400) - 150 = 250px
      expect(currentScrollLeft).toBe(250);
      expect(scrollToCalls.some((c) => c.left === 250 && c.behavior === "smooth")).toBe(true);

      // Simulate user scrolling horizontally to the far right end (word #4 is now offscreen left!)
      currentScrollLeft = 850;
      fireEvent.scroll(strip);

      // Typing or pressing Alt+H when target token is off-screen triggers Smart Snap-Back to ~250px
      fireEvent.keyDown(window, { key: "h", altKey: true });
      expect(currentScrollLeft).toBe(250);

      // Simulate vertical mouse wheel over overflowing horizontal strip -> scrolls horizontally
      const wheelEvt = new WheelEvent("wheel", { deltaY: 120, cancelable: true, bubbles: true });
      strip.dispatchEvent(wheelEvt);
      expect(wheelEvt.defaultPrevented).toBe(true);
      expect(currentScrollLeft).toBe(370);

      // Switching to next sentence triggers instant behavior: "auto" reset to 0px
      scrollToCalls.length = 0;
      rerender(
        <DictationWorkspace
          sentenceText="You are a cover-up artist, and you are a liar."
          sentenceId={102}
          lessonId="mov_insp_11"
          sentenceIndex={1}
        />
      );
      expect(currentScrollLeft).toBe(0);
      expect(scrollToCalls.some((c) => c.left === 0 && c.behavior === "auto")).toBe(true);
    });
  });

  describe("Dictation Action Deck & Unboxed Completion Strip Polish", () => {
    it("hides orphan reset button when idle, keeps capsule pills free of inner Alt+H/Alt+R clutter, and shows unboxed completion strip", () => {
      render(
        <DictationWorkspace
          sentenceText="Good morning."
          sentenceId={201}
          translation="Chào buổi sáng."
          ipa="/ɡʊd ˈmɔːrnɪŋ/"
        />
      );

      const firstLetterBtn = screen.getByRole("button", { name: /^Xem chữ đầu$/i });
      const revealWordBtn = screen.getByRole("button", { name: /^Xem từ$/i });
      expect(firstLetterBtn).toBeInTheDocument();
      expect(revealWordBtn).toBeInTheDocument();

      // Orphan reset button hidden before typing or opening words
      expect(screen.queryByRole("button", { name: /Làm lại câu này/i })).not.toBeInTheDocument();

      // Typing reveals contextual reset button
      const input = screen.getByRole("textbox") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "Good" } });
      expect(screen.getByRole("button", { name: /Làm lại câu này/i })).toBeInTheDocument();

      // Completing sentence renders unboxed single-row completion strip & disables hint pills
      fireEvent.change(input, { target: { value: "Good morning" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(screen.getByText("Hoàn thành chính xác")).toBeInTheDocument();
      expect(screen.getByText("+15 XP")).toBeInTheDocument();
      expect(firstLetterBtn).toBeDisabled();
      expect(revealWordBtn).toBeDisabled();
    });

    it("enforces Hướng A proper-noun non-spoiler reveal, keeps Kiểm tra/Câu tiếp removed, shows 5s auto-next & single Làm lại, and advances on Enter", () => {
      const onNextSentence = vi.fn();
      const onResetSentence = vi.fn();

      render(
        <DictationWorkspace
          sentenceText="Good morning! Welcome to Sunrise Bakery."
          sentenceId={202}
          translation="Chào buổi sáng! Chào mừng quý khách đến với tiệm bánh Sunrise."
          autoNextSentence={true}
          onNextSentence={onNextSentence}
          onResetSentence={onResetSentence}
        />
      );

      // 1. Proper nouns are NOT exposed at word 0 (zero spoiler)
      expect(screen.queryByRole("button", { name: "Sunrise" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Bakery" })).not.toBeInTheDocument();
      expect(screen.getByText("2 tên riêng")).toBeInTheDocument();

      // 2. Honest independent toggle buttons: when no IPA exists, Xem IPA is hidden (zero fabricated IPA); Hiện dịch -> Ẩn dịch
      const toggleTransBtn = screen.getByRole("button", { name: /Hiện dịch/i });
      expect(toggleTransBtn).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Dịch · IPA/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Xem IPA/i })).not.toBeInTheDocument();
      fireEvent.click(toggleTransBtn);
      expect(screen.getByRole("button", { name: /Ẩn dịch/i })).toBeInTheDocument();

      // 3. No Kiểm tra or Câu tiếp buttons on the Action Deck; Enter handles submission cleanly
      expect(screen.queryByRole("button", { name: /^Kiểm tra$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /^Câu tiếp$/i })).not.toBeInTheDocument();

      const input = screen.getByRole("textbox") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "Good morning Welcome to" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(input.value).toBe("");

      // 4. Contextual proper noun "Sunrise" appears only now that cursor reached word #5 ("Bakery" still hidden!)
      const sunriseChip = screen.getByRole("button", { name: "Sunrise" });
      expect(screen.queryByRole("button", { name: "Bakery" })).not.toBeInTheDocument();
      fireEvent.click(sunriseChip);
      expect(input.value).toBe("Sunrise");
      fireEvent.keyDown(input, { key: "Enter" });

      // 5. Next proper noun "Bakery" appears only after "Sunrise" is matched
      const bakeryChip = screen.getByRole("button", { name: "Bakery" });
      fireEvent.click(bakeryChip);
      fireEvent.keyDown(input, { key: "Enter" });

      // 6. On completion: shows 5s auto-next indicator, single Làm lại button (cancels timer), and Enter advances
      expect(screen.getByText(/Tự động chuyển câu sau 5s/i)).toBeInTheDocument();
      const resetButtons = screen.getAllByRole("button", { name: /Làm lại/i });
      expect(resetButtons).toHaveLength(1);

      fireEvent.keyDown(input, { key: "Enter" });
      expect(onNextSentence).toHaveBeenCalledTimes(1);

      fireEvent.click(resetButtons[0]);
      expect(onResetSentence).toHaveBeenCalledTimes(1);
    });
  });
});
