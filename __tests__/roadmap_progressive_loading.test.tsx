// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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

import RoadmapLoading from "@/app/(dashboard)/roadmap/loading";
import RoadmapPage from "@/app/(dashboard)/roadmap/page";
import {
  RoadmapToolbarSkeleton,
  RoadmapPathwaySkeleton,
} from "@/features/roadmap";
import { useAuthStore } from "@/stores/authStore";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";
import { DEFAULT_LEARNER_USER } from "@/stores/userStore";

describe("Roadmap (/roadmap) Framed Skeletons & Top-Down Sync", () => {
  let mockStore: Record<string, string> = {};

  beforeEach(() => {
    vi.clearAllMocks();
    mockStore = {};
    const storageMock: Storage = {
      get length() {
        return Object.keys(mockStore).length;
      },
      clear: () => {
        mockStore = {};
      },
      getItem: (key: string) => mockStore[key] ?? null,
      key: (index: number) => Object.keys(mockStore)[index] ?? null,
      removeItem: (key: string) => {
        delete mockStore[key];
      },
      setItem: (key: string, val: string) => {
        mockStore[key] = String(val);
      },
    };
    vi.stubGlobal("localStorage", storageMock);
    if (typeof window !== "undefined") {
      window.sessionStorage.clear();
    }
    useRoadmapCatalogStore.getState().invalidateCache("all");
    useAuthStore.setState({ user: null, hasCheckedSession: false, isCheckingSession: false });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    if (typeof window !== "undefined") {
      window.sessionStorage.clear();
    }
    useRoadmapCatalogStore.getState().invalidateCache("all");
    useAuthStore.setState({ user: null, hasCheckedSession: false, isCheckingSession: false });
  });

  it("keeps Unit 1 & Unit 2 framed headers, CTA outline, and zero h1 inside RoadmapLoading", () => {
    const { container } = render(<RoadmapLoading />);

    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.getByText("Unit 1")).toBeInTheDocument();
    expect(screen.getByText("Chào Hỏi & Giao Tiếp Lịch Sự")).toBeInTheDocument();
    expect(screen.getByText("Unit 2")).toBeInTheDocument();
    expect(screen.getByText("Học tiếp: Chặng 1")).toBeInTheDocument();
    expect(screen.getAllByText("HƯỚNG DẪN").length).toBe(2);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);
  });

  it("renders standalone RoadmapToolbarSkeleton & RoadmapPathwaySkeleton exports cleanly", () => {
    const { container: c1, unmount: u1 } = render(<RoadmapToolbarSkeleton />);
    expect(c1.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByText("Học tiếp: Chặng 1")).toBeInTheDocument();
    u1();

    const { container: c2 } = render(<RoadmapPathwaySkeleton />);
    expect(c2.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByText("Giới Thiệu Bản Thân & Đại Từ")).toBeInTheDocument();
  });

  it("renders guest RoadmapPage immediately with zero aria-busy elements and .animate-section-reveal", () => {
    const { container } = render(<RoadmapPage />);

    expect(screen.getByLabelText(/Tìm kiếm bài học, chủ đề/i)).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
    expect(container.querySelector(".animate-section-reveal")).not.toBeNull();
  });

  it("keeps toolbar/search mounted and shows RoadmapPathwaySkeleton only while syncing cold authenticated progress", async () => {
    useAuthStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "usr_rm_prog", email: "rm@xp.test" },
    });

    let resolveFetch!: (res: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    const { container } = render(<RoadmapPage />);

    expect(screen.getByLabelText(/Tìm kiếm bài học, chủ đề/i)).toBeInTheDocument();
    expect(screen.getByTitle(/Tiếp tục: Chặng/i)).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(1);

    // Search input stays interactive immediately even during cold server sync
    fireEvent.change(screen.getByLabelText(/Tìm kiếm bài học, chủ đề/i), {
      target: { value: "zzzz_nomatch" },
    });
    expect(await screen.findByRole("button", { name: "Xóa bộ lọc tìm kiếm" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc tìm kiếm" }));

    resolveFetch(
      new Response(
        JSON.stringify({
          success: true,
          data: { completedStepIds: ["step-1"], stepSessions: { "step-1": 3 } },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
    });
    expect(container.querySelector(".animate-section-reveal")).not.toBeNull();
  });

  it("renders inline role=alert with Thử lại button on HTTP 503 outage and recovers when clicked", async () => {
    useAuthStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "usr_rm_503", email: "rm503@xp.test" },
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    let callCount = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        callCount += 1;
        if (callCount === 1) {
          return new Response(
            JSON.stringify({ success: false, error: "CSDL Lộ trình tạm gián đoạn." }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            persisted: true,
            data: { completedStepIds: ["step-1"], stepSessions: { "step-1": 2 } },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    render(<RoadmapPage />);

    const retryBtn = await screen.findByRole("button", { name: "Thử lại" });
    expect(screen.getByText(/Chưa đồng bộ được lộ trình từ máy chủ/i)).toBeInTheDocument();

    fireEvent.click(retryBtn);

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Thử lại" })).toBeNull();
      expect(callCount).toBe(2);
    });
  });

  it("frames requested ?unit=15 section directly in RoadmapPathwaySkeleton and includes checkpoint side labels", () => {
    const { container } = render(<RoadmapPathwaySkeleton startUnitNumber={15} />);

    expect(screen.getByText("Unit 15")).toBeInTheDocument();
    expect(screen.getByText("Unit 16")).toBeInTheDocument();
    expect(screen.queryByText("Unit 1")).toBeNull();
    expect(container.querySelectorAll('[data-testid="roadmap-node-skeleton-row"]')).toHaveLength(12);
    expect(container.querySelectorAll('[role="status"]')).toHaveLength(1);
  });
});
