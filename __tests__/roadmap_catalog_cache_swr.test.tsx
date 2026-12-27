// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/roadmap",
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

import RoadmapPage from "@/app/(dashboard)/roadmap/page";
import {
  ROADMAP_SESSION_KEY,
  ROADMAP_STALE_TIME_MS,
  useRoadmapCatalogStore,
} from "@/stores/roadmapCatalogStore";
import {
  STORAGE_KEY_COMPLETED_STEPS,
  syncRoadmapSessionProgress,
} from "@/features/roadmap/utils/roadmapSessionSync";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

describe("Roadmap 7-Rule SWR Cache (Zustand + sessionStorage + Abort Epoch)", () => {
  let mockLocalMap: Record<string, string> = {};
  let mockSessionMap: Record<string, string> = {};
  let localStorageMock: Storage;
  let sessionStorageMock: Storage;

  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalMap = {};
    mockSessionMap = {};
    localStorageMock = {
      get length() {
        return Object.keys(mockLocalMap).length;
      },
      clear: () => {
        mockLocalMap = {};
      },
      getItem: (k: string) => (k in mockLocalMap ? mockLocalMap[k] : null),
      key: (i: number) => Object.keys(mockLocalMap)[i] ?? null,
      removeItem: (k: string) => {
        delete mockLocalMap[k];
      },
      setItem: (k: string, v: string) => {
        mockLocalMap[k] = String(v);
      },
    };
    sessionStorageMock = {
      get length() {
        return Object.keys(mockSessionMap).length;
      },
      clear: () => {
        mockSessionMap = {};
      },
      getItem: (k: string) => (k in mockSessionMap ? mockSessionMap[k] : null),
      key: (i: number) => Object.keys(mockSessionMap)[i] ?? null,
      removeItem: (k: string) => {
        delete mockSessionMap[k];
      },
      setItem: (k: string, v: string) => {
        mockSessionMap[k] = String(v);
      },
    };
    vi.stubGlobal("localStorage", localStorageMock);
    vi.stubGlobal("sessionStorage", sessionStorageMock);
    useRoadmapCatalogStore.getState().invalidateCache("all");
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    mockLocalMap = {};
    mockSessionMap = {};
    useRoadmapCatalogStore.getState().invalidateCache("all");
  });

  it("Rules 1 & 2: restores immediately from Zustand on revisit and from sessionStorage on F5 with 0 API calls", async () => {
    const userA = { ...DEFAULT_LEARNER_USER, id: "rm_swr_u1", email: "rm1@xp.test" };
    useUserStore.getState().setUserPayload(userA);

    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      void url;
      void init;
      return new Response(
        JSON.stringify({
          success: true,
          persisted: true,
          data: {
            completedStepIds: ["step-1", "step-2"],
            stepSessions: { "step-1": 2, "step-2": 2 },
            checkpointScores: {},
            secretEmail: "should_not_persist@xp.test",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = render(<RoadmapPage />);
    await waitFor(() => {
      expect(screen.getByTitle(/Tiếp tục: Chặng 3/i)).toBeInTheDocument();
    });
    const roadmapCalls = () =>
      fetchMock.mock.calls.filter(([u]) =>
        String(u).includes("/api/roadmap/progress")
      );
    expect(roadmapCalls()).toHaveLength(1);

    // Prefetch while SWR fresh emits 0 calls
    prefetchRouteData("/roadmap");
    expect(roadmapCalls()).toHaveLength(1);

    // Rule 1: Revisit within same app (Zustand instant restore) -> 0 API calls & 0 skeleton
    first.unmount();
    fetchMock.mockClear();

    const revisit = render(<RoadmapPage />);
    expect(revisit.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByTitle(/Tiếp tục: Chặng 3/i)).toBeInTheDocument();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(roadmapCalls()).toHaveLength(0);
    revisit.unmount();

    // Rule 7: Verify sessionStorage payload excludes extraneous/sensitive keys
    const storedRaw = window.sessionStorage.getItem(ROADMAP_SESSION_KEY) || "";
    expect(storedRaw).toContain("step-1");
    expect(storedRaw).not.toContain("should_not_persist");

    // Rule 2: Simulate F5 cold Zustand state + same real user re-hydrating from sessionStorage -> 0 API calls
    useRoadmapCatalogStore.setState({ progressByUser: {}, hasClientHydrated: false });
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
    });
    useUserStore.getState().setUserPayload(userA);
    fetchMock.mockClear();

    const f5View = render(<RoadmapPage />);
    await waitFor(() => {
      expect(screen.getByTitle(/Tiếp tục: Chặng 3/i)).toBeInTheDocument();
    });
    expect(f5View.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    const roadmapF5Calls = fetchMock.mock.calls.filter(([u]) =>
      String(u).includes("/api/roadmap/progress")
    );
    expect(roadmapF5Calls).toHaveLength(0);
  });

  it("Rule 3: keeps stale UI visible after 5-min expiry, revalidates quietly, and handles corrupt/full sessionStorage safely", async () => {
    const userA = { ...DEFAULT_LEARNER_USER, id: "rm_swr_u3", email: "rm3@xp.test" };
    useUserStore.setState({
      user: userA,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    // Inject corrupt sessionStorage first -> gracefully ignored and fetched from API
    window.sessionStorage.setItem(ROADMAP_SESSION_KEY, "{broken_json");

    let mode: "initial" | "fail" | "updated" = "initial";
    const fetchMock = vi.fn(async () => {
      if (mode === "fail") {
        return new Response(JSON.stringify({ success: false, error: "503 DB down" }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          success: true,
          persisted: true,
          data:
            mode === "updated"
              ? {
                  completedStepIds: ["step-1", "step-2", "step-3"],
                  stepSessions: { "step-1": 2, "step-2": 2, "step-3": 2 },
                  checkpointScores: {},
                }
              : {
                  completedStepIds: ["step-1"],
                  stepSessions: { "step-1": 2 },
                  checkpointScores: {},
                },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const view1 = render(<RoadmapPage />);
    await waitFor(() => {
      expect(screen.getByTitle(/Tiếp tục: Chặng 2/i)).toBeInTheDocument();
    });
    view1.unmount();

    // Expire TTL (> 5m) and simulate 503 background failure -> keeps Chặng 2 visible without error alert
    const currEntry = useRoadmapCatalogStore.getState().progressByUser["rm_swr_u3"];
    useRoadmapCatalogStore.setState({
      progressByUser: {
        rm_swr_u3: {
          ...currEntry,
          timestamp: Date.now() - ROADMAP_STALE_TIME_MS - 10_000,
        },
      },
    });
    mode = "fail";

    const view2 = render(<RoadmapPage />);
    expect(view2.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByTitle(/Tiếp tục: Chặng 2/i)).toBeInTheDocument();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(screen.queryByRole("alert")).toBeNull();
    view2.unmount();

    // Background revalidation recovers with updated step-3
    mode = "updated";
    const view3 = render(<RoadmapPage />);
    await waitFor(() => {
      expect(screen.getByTitle(/Tiếp tục: Chặng 4/i)).toBeInTheDocument();
    });
    view3.unmount();

    // Rule 7: QuotaExceededError when writing sessionStorage never crashes fetch
    const origSetItem = sessionStorageMock.setItem;
    sessionStorageMock.setItem = vi.fn(() => {
      throw new Error("QuotaExceededError");
    });
    await expect(
      useRoadmapCatalogStore.getState().fetchRoadmapProgress({
        userId: "rm_swr_u3",
        forceRefresh: true,
      })
    ).resolves.toMatchObject({ fromCache: false });
    sessionStorageMock.setItem = origSetItem;
  });

  it("Rules 4, 5 & 6: hides guest progress while auth pending, aborts & purges on account switch, and marks stale on completion", async () => {
    // Seed guest progress in localStorage
    window.localStorage.setItem(STORAGE_KEY_COMPLETED_STEPS, JSON.stringify(["step-1", "step-2"]));

    // Rule 4: Pending auth holds skeleton instead of reading/showing guest progress
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: true,
    });
    const pendingView = render(<RoadmapPage />);
    expect(pendingView.container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(1);
    pendingView.unmount();

    // Rule 5: Aborts in-flight fetch on account switch & clears previous user cache
    const userA = { ...DEFAULT_LEARNER_USER, id: "rm_acc_A", email: "a@xp.test" };
    const userB = { ...DEFAULT_LEARNER_USER, id: "rm_acc_B", email: "b@xp.test" };
    useUserStore.setState({
      user: userA,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    let abortedSignals = 0;
    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      if (String(url).includes("/api/roadmap/progress") && init?.method !== "POST") {
        const uid = useUserStore.getState().user?.id;
        if (uid === "rm_acc_A") {
          return await new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              abortedSignals += 1;
              const err = new Error("Aborted");
              err.name = "AbortError";
              reject(err);
            });
          });
        }
        return new Response(
          JSON.stringify({
            success: true,
            persisted: true,
            data: { completedStepIds: ["step-1"], stepSessions: { "step-1": 2 } },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ success: true, persisted: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const viewA = render(<RoadmapPage />);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    act(() => {
      useUserStore.getState().setUserPayload(userB);
    });

    await waitFor(() => {
      expect(abortedSignals).toBeGreaterThanOrEqual(1);
      expect(screen.getByTitle(/Tiếp tục: Chặng 2/i)).toBeInTheDocument();
    });
    expect(useRoadmapCatalogStore.getState().progressByUser["rm_acc_A"]).toBeUndefined();
    viewA.unmount();

    // Rule 6: Completing a step marks userB SWR entry stale (timestamp: 0) and updates on return
    const callsBeforeMutation = fetchMock.mock.calls.length;
    act(() => {
      syncRoadmapSessionProgress({
        unitNumber: 1,
        skillType: "MATCH",
        completedPart: 2,
        totalParts: 2,
      });
    });
    const staleSnap = useRoadmapCatalogStore.getState().getCachedRoadmapSnapshot("rm_acc_B");
    expect(staleSnap?.isStale).toBe(true);

    const viewReturn = render(<RoadmapPage />);
    await waitFor(() => {
      expect(screen.getByTitle(/Tiếp tục: Chặng 3/i)).toBeInTheDocument();
    });
    expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBeforeMutation);
    viewReturn.unmount();
  });
});
