// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/stores/aiChatbotStore", () => ({
  useAiChatbotStore: () => ({
    messages: [
      {
        id: "m1",
        role: "ai",
        text: [
          "[Click JS](javascript:alert(1))",
          "[Click Upper](JaVaScRiPt:alert(1))",
          "[Click Tab](java\tscript:alert(1))",
          "[Click Ctrl](\u0001javascript:alert(1))",
          "[Click Space](  javascript:alert(1)  )",
          "[Click Data](data:text/html,<script>alert(1)</script>)",
          "[Click VBS](vbscript:msgbox(1))",
          "[Click ProtoRel](//evil.com/phish)",
          "[Click Backslash](/\\evil.com/phish)",
          "[Valid HTTPS](https://xpenglishvoca.vercel.app/study/pvp)",
          "[Valid Local](/study/dictation?level=B2)",
        ].join("\n"),
      },
    ],
    isLoading: false,
    sendMessage: vi.fn(),
    triggerRoadmapCard: vi.fn(),
    triggerRecommendationCard: vi.fn(),
    fetchDbRecommendations: vi.fn(),
    dbData: null,
    setIsOpen: vi.fn(),
  }),
}));

import SmartChatConversation from "@/features/ai/components/FloatingAiChatbot/SmartChatConversation";

describe("SmartChatConversation Markdown Link XSS Guard (Mục 3)", () => {
  beforeEach(() => {
    cleanup();
  });

  it("blocks javascript:, data:, vbscript:, //host, backslash, whitespace and control-char link schemes while preserving safe links", () => {
    const { container } = render(<SmartChatConversation />);

    const blockedLabels = [
      "Click JS",
      "Click Upper",
      "Click Tab",
      "Click Ctrl",
      "Click Space",
      "Click Data",
      "Click VBS",
      "Click ProtoRel",
      "Click Backslash",
    ];

    for (const label of blockedLabels) {
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: label })).toBeNull();
    }

    const anchors = Array.from(container.querySelectorAll("a"));
    expect(anchors.length).toBe(2);

    const httpsLink = screen.getByRole("link", { name: "Valid HTTPS" });
    expect(httpsLink).toHaveAttribute("href", "https://xpenglishvoca.vercel.app/study/pvp");

    const localLink = screen.getByRole("link", { name: "Valid Local" });
    expect(localLink).toHaveAttribute("href", "/study/dictation?level=B2");
  });
});
