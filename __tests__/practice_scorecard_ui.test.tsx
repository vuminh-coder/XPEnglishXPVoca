// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        return ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
          const Tag = (["div", "section", "button", "span", "header"].includes(prop)
            ? prop
            : "div") as keyof React.JSX.IntrinsicElements;
          return React.createElement(Tag, props, children);
        };
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useReducedMotion: () => true,
}));

vi.mock("@/shared/components/feedback", () => ({
  CompanionMascot3D: ({ characterId }: { characterId: string }) => (
    <div data-testid="companion-mascot-3d" data-character={characterId} />
  ),
}));

import { PracticeScoreCard } from "@/features/practice/components/PracticeScoreCard";

describe("PracticeScoreCard Dashboard-Style Editorial UI", () => {
  afterEach(() => {
    cleanup();
  });

  it("keeps 3D mascot, unboxed metrics strip with divide-x hairlines, separate open sections, and single bg-brand CTA", () => {
    const onRestart = vi.fn();
    const onNextPart = vi.fn();

    const { container } = render(
      <PracticeScoreCard
        totalWords={15}
        totalEarnedXp={150}
        elapsedTime={69}
        formatElapsedTime={(s) =>
          `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
        }
        correctCount={15}
        onRestartSession={onRestart}
        currentPart={1}
        totalParts={2}
        hasNextPart={true}
        nextPartNumber={2}
        onNextPart={onNextPart}
        characterIdx={0}
      />
    );

    // 1. Preserves 3D mascot and keeps top-to-bottom blocks ungrouped (no single outer card wrapper)
    expect(screen.getByTestId("companion-mascot-3d")).toBeInTheDocument();
    expect(container.firstElementChild?.className).not.toContain("border");
    expect(container.firstElementChild?.className).not.toContain("bg-surface");

    // 2. Uses Dashboard-style borderless divide-x metric strip (zero pastel card boxes)
    const metricsStrip = screen.getByTestId("practice-score-metrics");
    expect(metricsStrip.className).toContain("divide-x");
    expect(metricsStrip.className).toContain("border-y");
    expect(container.innerHTML).not.toContain("bg-amber-50");
    expect(container.innerHTML).not.toContain("bg-emerald-50");
    expect(container.innerHTML).not.toContain("bg-brand-tint");

    expect(screen.getByText("Hoàn thành Phần 1/2")).toBeInTheDocument();
    expect(screen.getByText("Tổng Kết Buổi Luyện Tập!")).toBeInTheDocument();
    expect(screen.getByText("+150")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("01:09")).toBeInTheDocument();

    // 3. Single Primary bg-brand CTA + secondary outline button
    const nextBtn = screen.getByRole("button", { name: /Sang Phần 2/i });
    const retryBtn = screen.getByRole("button", { name: /Luyện lại phần này/i });
    expect(nextBtn.className).toContain("bg-brand");
    expect(retryBtn.className).not.toContain("bg-brand");

    fireEvent.click(nextBtn);
    fireEvent.click(retryBtn);
    expect(onNextPart).toHaveBeenCalledTimes(1);
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("renders 0% accuracy accurately and shows Cherry Red checkpoint retry CTA when failed", () => {
    const { container } = render(
      <PracticeScoreCard
        totalWords={10}
        totalEarnedXp={0}
        elapsedTime={45}
        formatElapsedTime={(s) => `00:${String(s).padStart(2, "0")}`}
        correctCount={0}
        onRestartSession={vi.fn()}
        isCheckpoint={true}
        isCheckpointPassed={false}
        roadmapReturnUrl="/roadmap?unit=1"
        unitNumber={1}
        characterIdx={1}
      />
    );

    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("100%");
    const retryCheckpointBtn = screen.getByRole("button", { name: /Thi lại cột mốc/i });
    expect(retryCheckpointBtn.className).toContain("bg-rose-600");
    expect(screen.getByRole("link", { name: /Quay về lộ trình/i })).toHaveAttribute(
      "href",
      "/roadmap?unit=1"
    );
  });
});
