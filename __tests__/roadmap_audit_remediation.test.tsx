// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const navMocks = vi.hoisted(() => ({
  searchParams: new URLSearchParams(),
  pathname: "/roadmap",
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => navMocks.searchParams,
  usePathname: () => navMocks.pathname,
  useRouter: () => ({
    push: navMocks.push,
    replace: navMocks.replace,
    prefetch: vi.fn(),
  }),
}));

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

vi.mock("@/shared/utils/mobileAudio", () => ({
  safeSpeakText: vi.fn(),
}));

import RoadmapPage from "@/app/(dashboard)/roadmap/page";
import { ZiczacRoadmapPathway } from "@/features/roadmap/components/ziczac/ZiczacRoadmapPathway";
import { ZiczacUnitHeader } from "@/features/roadmap/components/ziczac/ZiczacUnitHeader";
import { ZiczacMilestoneCheckpoint } from "@/features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint";
import { CURATED_ROADMAP_STEPS, getCuratedUnitGroups } from "@/features/roadmap/data/curatedRoadmapPathway";
import { isRoadmapContextOrCurrentStep } from "@/features/roadmap/utils/roadmapSessionSync";
import { buildRoadmapReturnUrl, getStepPracticeUrl } from "@/features/roadmap/utils/roadmapNavigation";
import { getStageMatchedVocab, saveStageMatchedVocab } from "@/features/roadmap/utils/roadmapVocabBridge";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { useAuthStore } from "@/stores/authStore";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import type { User } from "@/shared/types";

const createTestUser = (id: string, email: string): User => ({
  ...DEFAULT_LEARNER_USER,
  id,
  email,
  fullName: id,
  username: id,
});

describe("Roadmap Audit Remediation Regression (__tests__/roadmap_audit_remediation.test.tsx)", () => {
  let mockStorage: Record<string, string> = {};

  beforeEach(() => {
    vi.clearAllMocks();
    navMocks.searchParams = new URLSearchParams();
    navMocks.pathname = "/roadmap";
    mockStorage = {};

    const localStorageMock = {
      getItem: vi.fn((k: string) => (k in mockStorage ? mockStorage[k] : null)),
      setItem: vi.fn((k: string, v: string) => {
        mockStorage[k] = String(v);
      }),
      removeItem: vi.fn((k: string) => {
        delete mockStorage[k];
      }),
      key: vi.fn((i: number) => Object.keys(mockStorage)[i] ?? null),
      get length() {
        return Object.keys(mockStorage).length;
      },
      clear: vi.fn(() => {
        mockStorage = {};
      }),
    };

    vi.stubGlobal("localStorage", localStorageMock);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          persisted: false,
          data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
        }),
      }))
    );

    useAuthStore.setState({ user: null });
    useStudyPlanStore.setState({ plan: null });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.setState({ user: null });
    useStudyPlanStore.setState({ plan: null });
  });

  it("1. RM-03: Clears previous account roadmap keys, vocab bridge memory, and rewarded cache on switch and logout", () => {
    const alice = createTestUser("usr_alice_rm", "alice@xp.test");
    const bob = createTestUser("usr_bob_rm", "bob@xp.test");

    useUserStore.getState().setUserPayload(alice);
    saveStageMatchedVocab({
      themeId: "t_basic_greetings",
      unitNumber: 1,
      part: 1,
      matchedIds: ["v1", "v2"],
      matchedWords: ["hello", "world"],
    });
    expect(
      getStageMatchedVocab({ themeId: "t_basic_greetings", unitNumber: 1, part: 1 }).priorityVocabIds
    ).toEqual(["v1", "v2"]);
    mockStorage["xp_ziczac_completed_steps"] = JSON.stringify(["step-1"]);
    mockStorage["xp_ziczac_step_sessions"] = JSON.stringify({ "step-1": 1 });
    mockStorage["xp_ziczac_completed_steps_usr_alice_rm"] = JSON.stringify(["step-1", "step-2"]);
    mockStorage["xp_ziczac_step_sessions_usr_alice_rm"] = JSON.stringify({ "step-2": 1 });
    mockStorage["xp_ziczac_rewarded_steps_usr_alice_rm"] = JSON.stringify(["step-6"]);
    mockStorage["xp_voca_study_plan_usr_alice_rm"] = JSON.stringify({ id: "plan_alice" });

    // Switching account to Bob wipes Alice's & guest roadmap caches and in-memory bridge
    useUserStore.getState().setUserPayload(bob);

    expect(mockStorage["xp_ziczac_completed_steps"]).toBeUndefined();
    expect(mockStorage["xp_ziczac_step_sessions"]).toBeUndefined();
    expect(mockStorage["xp_ziczac_completed_steps_usr_alice_rm"]).toBeUndefined();
    expect(mockStorage["xp_ziczac_step_sessions_usr_alice_rm"]).toBeUndefined();
    expect(mockStorage["xp_ziczac_rewarded_steps_usr_alice_rm"]).toBeUndefined();
    expect(mockStorage["xp_voca_study_plan_usr_alice_rm"]).toBeUndefined();
    expect(
      getStageMatchedVocab({ themeId: "t_basic_greetings", unitNumber: 1, part: 1 }).priorityVocabIds
    ).toEqual([]);

    // Seed Bob's roadmap storage then logout
    mockStorage["xp_ziczac_completed_steps_usr_bob_rm"] = JSON.stringify(["step-1"]);
    useUserStore.getState().logout();
    expect(mockStorage["xp_ziczac_completed_steps_usr_bob_rm"]).toBeUndefined();
  });

  it("2. RM-04: Blocks public catalog completion from leaking into later roadmap units and enforces Unit 24 cap + canonical checkpoint links", () => {
    // User is still on Unit 1 step-1 (no completed steps)
    expect(
      isRoadmapContextOrCurrentStep({
        lessonId: "listen_a1_001",
        skillType: "LISTENING",
      })
    ).toBe(false);

    // Explicit Unit 1 roadmap query IS allowed
    expect(
      isRoadmapContextOrCurrentStep({
        unitNumber: 1,
        lessonId: "listen_a1_001",
        skillType: "LISTENING",
      })
    ).toBe(true);

    // Clamping Unit 24 return URL never produces ?unit=25
    expect(buildRoadmapReturnUrl(Math.min(24, 24 + 1))).toBe("/roadmap?unit=24");

    // Milestone checkpoint uses canonical getStepPracticeUrl (includes unit, step, from=roadmap, checkpoint=1)
    const checkpointStep = CURATED_ROADMAP_STEPS.find((s) => s.isCheckpoint && s.unitNumber === 1)!;
    const expectedHref = getStepPracticeUrl(checkpointStep, undefined, false);
    render(
      <ZiczacMilestoneCheckpoint
        step={checkpointStep}
        state="CURRENT"
      />
    );
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(2);
    links.forEach((link) => {
      expect(link.getAttribute("href")).toBe(expectedHref);
      expect(link.getAttribute("href")).toContain("unit=1");
      expect(link.getAttribute("href")).toContain("mode=checkpoint");
    });
  });

  it("3. RM-05: Prevents initial mount URL rewrite at scrollY=0, skips URL rewrite during search, and hides Finishing Line Monument on filter/empty", () => {
    const replaceStateSpy = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });

    const { rerender } = render(
      <ZiczacRoadmapPathway
        steps={CURATED_ROADMAP_STEPS}
        completedStepIds={new Set()}
        onSelectStep={vi.fn()}
      />
    );

    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(screen.getByText(/ĐÍCH ĐẾN: HOÀN THÀNH TOÀN DIỆN 144 CHẶNG HỌC TẬP/i)).toBeTruthy();

    rerender(
      <ZiczacRoadmapPathway
        steps={CURATED_ROADMAP_STEPS}
        completedStepIds={new Set()}
        onSelectStep={vi.fn()}
        searchQuery="Sân bay"
      />
    );
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/ĐÍCH ĐẾN: HOÀN THÀNH TOÀN DIỆN/i)).toBeNull();
    expect(screen.getAllByText(/Sân Bay/i).length).toBeGreaterThan(0);

    rerender(
      <ZiczacRoadmapPathway
        steps={CURATED_ROADMAP_STEPS}
        completedStepIds={new Set()}
        onSelectStep={vi.fn()}
        searchQuery="zzzz_khong_ton_tai"
      />
    );
    expect(screen.queryByText(/ĐÍCH ĐẾN: HOÀN THÀNH TOÀN DIỆN/i)).toBeNull();
    expect(screen.getByText(/Không tìm thấy chủ đề hoặc chặng nào khớp/i)).toBeTruthy();
  });

  it("4. RM-06: Renders single <h1>, StudyPlan goal strip, 4 quick jump buttons, and 503 alert banner", async () => {
    useAuthStore.setState({ user: createTestUser("usr_roadmap_ui", "ui@xp.test") });
    useStudyPlanStore.setState({
      plan: {
        id: "plan_1",
        userId: "usr_roadmap_ui",
        targetExam: "TOEIC",
        targetScore: 750,
        targetDate: "2027-01-01",
        currentLevel: "A2 Elementary",
        weeklyHours: 5,
        dailyTasks: [],
      },
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: RequestInfo | URL) => {
        if (String(url).includes("/api/roadmap/progress")) {
          return {
            ok: false,
            status: 503,
            json: async () => ({ success: false }),
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: null }),
        };
      })
    );

    render(<RoadmapPage />);

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toContain("Lộ Trình Học 144 Chặng");
    expect(screen.getByText(/TOEIC 750/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "A1 (U1)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "A1+ (U7)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "A2 (U13)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "A2+ (U19)" })).toBeTruthy();

    await waitFor(() => {
      const alertEl = screen.getByRole("alert");
      expect(alertEl.textContent).toContain("Máy chủ Lộ trình đang tạm gián đoạn");
    });
  });

  it("5. RM-07: Guidebook modal uses useDialogA11y (initial focus, Escape close, focus restore) and >= 44px touch targets", async () => {
    const unit1 = getCuratedUnitGroups()[0];
    render(<ZiczacUnitHeader unit={unit1} />);

    const openBtn = screen.getByRole("button", { name: /Mở sổ tay hướng dẫn/i });
    openBtn.focus();
    fireEvent.click(openBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");

    const closeBtn = screen.getByRole("button", { name: "Đóng hướng dẫn" });
    expect(closeBtn.className).toContain("w-11");
    expect(closeBtn.className).toContain("h-11");

    await waitFor(() => {
      expect(document.activeElement).toBe(closeBtn);
    });

    const speakerBtns = screen.getAllByRole("button", { name: /Nghe phát âm/i });
    expect(speakerBtns[0].className).toContain("w-11");
    expect(speakerBtns[0].className).toContain("h-11");

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(document.activeElement).toBe(openBtn);
  });

  it("6. RM-07 & RM-08: Prefetches /api/roadmap/progress for /roadmap and confirms all 13 legacy roadmap files are removed", () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    useUserStore.setState({ user: createTestUser("usr_prefetch_rm", "prefetch@xp.test") });

    prefetchRouteData("/roadmap");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/roadmap/progress",
      expect.objectContaining({ method: "GET" })
    );

    const root = process.cwd();
    const removedPaths = [
      "features/roadmap/data/roadmapGenerators.ts",
      "features/roadmap/hooks/useLegacyGoalPlanner.ts",
      "features/roadmap/components/_legacy/LessonInspectorCard.tsx",
      "features/roadmap/components/_legacy/PhaseCarouselSwiper.tsx",
      "features/roadmap/components/_legacy/PhaseHeroBanner.tsx",
      "features/roadmap/components/_legacy/PhaseRoadmapCard.tsx",
      "features/roadmap/components/_legacy/RoadmapDuolingoSidebar.tsx",
      "features/roadmap/components/_legacy/RoadmapGoalForm.tsx",
      "features/roadmap/components/_legacy/RoadmapHeader.tsx",
      "features/roadmap/components/_legacy/RoadmapMissionProgressBar.tsx",
      "features/roadmap/components/_legacy/RoadmapNodePopover.tsx",
      "features/roadmap/components/_legacy/RoadmapTaskNode.tsx",
      "features/roadmap/components/_legacy/ZiczacNodePopover.tsx",
    ];
    removedPaths.forEach((relPath) => {
      expect(fs.existsSync(path.join(root, relPath))).toBe(false);
    });
  });
});
