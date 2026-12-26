// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ai/conversation",
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_t, prop) => {
        const tag = typeof prop === "string" ? prop : "div";
        return ({
          children,
          initial: _i,
          animate: _a,
          exit: _e,
          transition: _t2,
          layoutId: _l,
          ...rest
        }: Record<string, unknown> & { children?: React.ReactNode }) =>
          React.createElement(tag, rest, children);
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import AiConversationLoading from "@/app/(dashboard)/ai/conversation/loading";
import {
  ConversationTopBarSkeleton,
  ConversationStreamSkeleton,
  ConversationInputSkeleton,
  ConversationInspectorSkeleton,
  ConversationHistorySkeleton,
  AiConversationInspectorDock,
  DEFAULT_FREE_TALK_TOPIC,
  useAiConversationSession,
} from "@/features/ai/conversation";

describe("AI Conversation Staged Framed Skeleton & Top-Down Hydration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps static TopBar borders, Messenger borderless stream, pill composer, and Inspector headings visible inside AiConversationSkeleton", () => {
    const { container } = render(<AiConversationLoading />);

    // Static TopBar borders & primary CTA / links stay visible immediately
    expect(screen.getAllByText(/Chủ đề:/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Lịch sử")).toBeInTheDocument();
    expect(screen.getAllByText("Chấm điểm bài nói").length).toBeGreaterThanOrEqual(1);

    // Messenger-style borderless stream bubble + 28px avatar slot (`rounded-[18px]`, `--messenger-ai-bg`)
    expect(container.innerHTML).toContain("--messenger-page-bg");
    expect(container.innerHTML).toContain("--messenger-ai-bg");
    expect(container.innerHTML).toContain("rounded-[18px]");

    // Static right inspector headings & borders remain visible immediately
    expect(screen.getByText("Mục tiêu cuộc hội thoại")).toBeInTheDocument();
    expect(screen.getByText("Từ vựng ngữ cảnh")).toBeInTheDocument();
    expect(screen.getByText("Mẫu câu gợi ý")).toBeInTheDocument();
    expect(screen.getByText("Mẹo giao tiếp")).toBeInTheDocument();

    // Inner loading areas marked aria-busy="true"
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
  });

  it("renders all standalone named Conversation*Skeleton subcomponents cleanly", () => {
    const { unmount: u1 } = render(<ConversationTopBarSkeleton />);
    expect(screen.getByText("Lịch sử")).toBeInTheDocument();
    u1();

    const { container: c2, unmount: u2 } = render(<ConversationStreamSkeleton />);
    expect(c2.querySelector('[aria-busy="true"]')).not.toBeNull();
    u2();

    const { container: c3, unmount: u3 } = render(<ConversationInputSkeleton />);
    expect(c3.querySelector('[aria-busy="true"]')).not.toBeNull();
    u3();

    const { container: c4, unmount: u4 } = render(<ConversationInspectorSkeleton />);
    expect(c4.querySelector('[aria-busy="true"]')).not.toBeNull();
    u4();

    const { container: c5, unmount: u5 } = render(<ConversationHistorySkeleton count={3} />);
    expect(c5.querySelectorAll('[aria-busy="true"]').length).toBe(1);
    u5();
  });

  it("keeps AiConversationInspectorDock headings & borders mounted while isHydrating transitions from true -> false", () => {
    const { container, rerender } = render(
      <AiConversationInspectorDock
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        completedGoalIds={[]}
        completedGoalsCount={0}
        currentSuggestions={{
          words: DEFAULT_FREE_TALK_TOPIC.suggestedWords,
          phrases: DEFAULT_FREE_TALK_TOPIC.suggestions,
        }}
        isHydrating={true}
        onWordClick={() => {}}
      />
    );

    expect(screen.getByText("Mục tiêu cuộc hội thoại")).toBeInTheDocument();
    expect(screen.getByText("Từ vựng ngữ cảnh")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(3);

    rerender(
      <AiConversationInspectorDock
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        completedGoalIds={[]}
        completedGoalsCount={0}
        currentSuggestions={{
          words: DEFAULT_FREE_TALK_TOPIC.suggestedWords,
          phrases: DEFAULT_FREE_TALK_TOPIC.suggestions,
        }}
        isHydrating={false}
        onWordClick={() => {}}
      />
    );

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(screen.getByText(DEFAULT_FREE_TALK_TOPIC.goals[0].name)).toBeInTheDocument();
  });

  it("chains history DB fetch strictly after active session hydration promise via afterAbove", async () => {
    let resolveActive!: () => void;
    const activePromise = new Promise<void>((resolve) => {
      resolveActive = resolve;
    });

    const callOrder: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        callOrder.push(String(input));
        return new Response(JSON.stringify({ success: true, sessions: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      })
    );

    let hookApi!: ReturnType<typeof useAiConversationSession>;
    function TestHarness() {
      hookApi = useAiConversationSession();
      return null;
    }

    render(<TestHarness />);

    await act(async () => {
      hookApi.setActiveSessionHydrationPromise(activePromise);
    });

    let pendingHistory!: Promise<void>;
    await act(async () => {
      pendingHistory = hookApi.fetchSessionHistory();
      await Promise.resolve();
      await Promise.resolve();
    });

    // History DB fetch MUST wait while active session hydration is still pending
    expect(callOrder).toEqual([]);

    await act(async () => {
      resolveActive();
      await pendingHistory;
    });

    expect(callOrder.length).toBe(1);
    expect(callOrder[0]).toContain("/api/ai/sessions");
  });
});
