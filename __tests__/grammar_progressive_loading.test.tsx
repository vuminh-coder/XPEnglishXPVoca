// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/study/grammar",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

import GrammarLoading from "@/app/(dashboard)/study/grammar/loading";
import GrammarDetailLoading from "@/app/(dashboard)/study/grammar/[id]/loading";
import GrammarCatalogPage from "@/app/(dashboard)/study/grammar/page";
import {
  GrammarHeaderSkeleton,
  GrammarToolbarSkeleton,
  GrammarRowsSkeleton,
  GrammarDetailSkeleton,
  GrammarTopicGrid,
  GRAMMAR_TOPICS,
} from "@/features/grammar";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";

describe("Grammar (/study/grammar) Staged Framed Skeleton & Top-Down Progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useGrammarProgressStore.getState().resetProgress();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps heading, 5 level filter tabs, search outline, 3 row titles, and 15 16:10 tiles mounted in GrammarLoading", () => {
    const { container } = render(<GrammarLoading />);

    expect(
      screen.getByRole("heading", { name: "Cẩm Nang Ngữ Pháp" })
    ).toBeInTheDocument();
    expect(screen.getByText("Tiếp tục lộ trình")).toBeInTheDocument();

    expect(screen.getByRole("tab", { name: /Tất cả/ })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: /Nền tảng 500\+/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Bứt phá 750\+/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Chinh phục 900\+/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Đã thuộc/ })).toBeInTheDocument();

    const styledTabCounts = container.querySelectorAll('[role="tab"] [style*="width"]');
    expect(styledTabCounts.length).toBeGreaterThanOrEqual(5);

    expect(container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(15);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
  });

  it("renders standalone named Grammar*Skeleton exports and framed GrammarDetailLoading", () => {
    const { unmount: u1 } = render(<GrammarHeaderSkeleton />);
    expect(screen.getByRole("heading", { name: "Cẩm Nang Ngữ Pháp" })).toBeInTheDocument();
    u1();

    const { container: c2, unmount: u2 } = render(<GrammarToolbarSkeleton />);
    expect(c2.querySelectorAll('[role="tab"]').length).toBe(5);
    u2();

    const { container: c3, unmount: u3 } = render(<GrammarRowsSkeleton />);
    expect(c3.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(15);
    u3();

    const { container: c4, unmount: u4 } = render(<GrammarDetailSkeleton />);
    expect(screen.getByText("Kho ngữ pháp")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Lý thuyết trọng tâm" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(c4.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(3);
    u4();

    render(<GrammarDetailLoading />);
    expect(screen.getByRole("tab", { name: /Luyện tập trắc nghiệm/ })).toBeInTheDocument();
  });

  it("preserves section header and divider inside GrammarTopicGrid while switching categories", () => {
    const basicSample = GRAMMAR_TOPICS.filter((t) => t.level === "basic").slice(0, 5);
    const { container, rerender } = render(
      <GrammarTopicGrid
        activeLevel="basic"
        searchQuery=""
        onClearSearch={vi.fn()}
        onSelectBasicTab={vi.fn()}
        filteredTopics={basicSample}
        displayedBasicTopics={basicSample}
        displayedIntermediateTopics={[]}
        displayedAdvancedTopics={[]}
        allBasicCount={20}
        allIntermediateCount={20}
        allAdvancedCount={20}
        isShufflingBasic={false}
        isShufflingIntermediate={false}
        isShufflingAdvanced={false}
        onShuffleBasic={vi.fn()}
        onShuffleIntermediate={vi.fn()}
        onShuffleAdvanced={vi.fn()}
        getTopicStatus={() => ({ completed: false, inProgress: false })}
        isSwitchingCategory={true}
      />
    );

    const busySection = container.querySelector('section[aria-busy="true"]');
    expect(busySection).not.toBeNull();
    expect(
      screen.getByText("Nền tảng cốt lõi (A1 – A2 · Mục tiêu 500+)")
    ).toBeInTheDocument();

    rerender(
      <GrammarTopicGrid
        activeLevel="basic"
        searchQuery=""
        onClearSearch={vi.fn()}
        onSelectBasicTab={vi.fn()}
        filteredTopics={basicSample}
        displayedBasicTopics={basicSample}
        displayedIntermediateTopics={[]}
        displayedAdvancedTopics={[]}
        allBasicCount={20}
        allIntermediateCount={20}
        allAdvancedCount={20}
        isShufflingBasic={false}
        isShufflingIntermediate={false}
        isShufflingAdvanced={false}
        onShuffleBasic={vi.fn()}
        onShuffleIntermediate={vi.fn()}
        onShuffleAdvanced={vi.fn()}
        getTopicStatus={() => ({ completed: false, inProgress: false })}
        isSwitchingCategory={false}
      />
    );

    expect(container.querySelector(".animate-section-reveal")).not.toBeNull();
  });

  it("tracks isLoadingProgress during fetchServerProgress and resets it in finally", async () => {
    let resolveFetch!: (res: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    const pending = useGrammarProgressStore.getState().fetchServerProgress("user_grammar_1");
    expect(useGrammarProgressStore.getState().isLoadingProgress).toBe(true);

    resolveFetch(
      new Response(JSON.stringify({ success: true, data: { progressList: [] } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    await pending;

    expect(useGrammarProgressStore.getState().isLoadingProgress).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renders GrammarCatalogPage cleanly with 0 aria-busy elements when idle and shimmers stats when loading progress", () => {
    const { container, rerender } = render(<GrammarCatalogPage />);

    expect(
      screen.getByRole("heading", { name: "Cẩm Nang Ngữ Pháp" })
    ).toBeInTheDocument();
    expect(screen.getByText(/0\/60 đã thuộc/)).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);

    act(() => {
      useGrammarProgressStore.setState({ isLoadingProgress: true });
    });
    rerender(<GrammarCatalogPage />);

    expect(screen.queryByText(/0\/60 đã thuộc/)).not.toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(1);
  });
});
