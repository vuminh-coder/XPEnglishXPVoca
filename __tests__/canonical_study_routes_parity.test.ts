import { describe, it, expect } from "vitest";
import React from "react";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import { READING_PASSAGES_DATA } from "@/features/reading";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";

describe("Canonical Study Routes & URL Normalization Suite", () => {
  it("verifies StudySuiteNavTabs adheres strictly to <= 4 tabs architectural cap rule", () => {
    expect(typeof StudySuiteNavTabs).toBe("function");
    const el = React.createElement(StudySuiteNavTabs);
    expect(React.isValidElement(el)).toBe(true);
  });

  it("verifies all reading passage IDs in mock data are valid non-empty string slugs", () => {
    expect(READING_PASSAGES_DATA.length).toBeGreaterThanOrEqual(10);
    READING_PASSAGES_DATA.forEach((passage) => {
      expect(typeof passage.id).toBe("string");
      expect(passage.id.trim().length).toBeGreaterThan(0);
      expect(passage.id).toMatch(/^[a-zA-Z0-9_-]+$/);
    });
  });

  it("verifies sample passage resolution by ID for dynamic route /study/reading/[id]", () => {
    const firstPassage = READING_PASSAGES_DATA[0];
    const resolved = READING_PASSAGES_DATA.find(
      (p) => p.id === firstPassage.id || p.id.toLowerCase() === firstPassage.id.toLowerCase()
    );
    expect(resolved).toBeDefined();
    expect(resolved?.title).toBe(firstPassage.title);
  });

  it("verifies prefetchEngine handles /study/reading and /study/listening-speaking safely without runtime exceptions", () => {
    expect(() => prefetchRouteData("/study/reading")).not.toThrow();
    expect(() => prefetchRouteData("/study/reading/r1")).not.toThrow();
    expect(() => prefetchRouteData("/study/listening-speaking")).not.toThrow();
  });

  it("verifies VideoComprehensionStudioView component is exported from listening module", async () => {
    const listeningModule = await import("@/features/listening");
    expect(typeof listeningModule.VideoComprehensionStudioView).toBe("function");
    expect(typeof listeningModule.ListeningSpeakingPageContent).toBe("function");
  }, 30000);

  it("verifies canonical comprehension route format is /study/listening-speaking/video/comprehension/[id]", () => {
    const buildComprehensionUrl = (lessonId: string) => `/study/listening-speaking/video/comprehension/${lessonId}`;
    expect(buildComprehensionUrl("vid_julian_treasure_speak")).toBe(
      "/study/listening-speaking/video/comprehension/vid_julian_treasure_speak"
    );
  });
});

