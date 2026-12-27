// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/myvideo",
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

import MyVideoLoading from "@/app/(dashboard)/myvideo/loading";
import MyVideoPage from "@/app/(dashboard)/myvideo/page";
import {
  MyVideoHeaderSkeleton,
  MyVideoWorkspaceSkeleton,
  MyVideoLibrarySkeleton,
  VideoLibraryGrid,
} from "@/features/myvideo";
import { PRESET_YOUTUBE_VIDEOS, useVideoStore } from "@/stores/videoStore";
import { useUserStore } from "@/stores/userStore";

describe("MyVideo (/myvideo) Staged Framed Skeleton & Top-Down Hydration", () => {
  const origHydrate = useVideoStore.getState().hydrateUserVideos;

  beforeEach(() => {
    useVideoStore.getState().invalidateCache("all");
    useVideoStore.getState().resetForUser(null);
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
    });
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    useVideoStore.setState({
      hydrateUserVideos: origHydrate,
      savedVideos: PRESET_YOUTUBE_VIDEOS,
      isHydratingVideos: false,
    });
    useVideoStore.getState().invalidateCache("all");
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
    });
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps headings, mobile tabs, YouTube URL border, 3 dock tabs, and library tabs mounted inside MyVideoLoading", () => {
    const { container } = render(<MyVideoLoading />);

    expect(screen.getByRole("heading", { name: "Video của tôi" })).toBeInTheDocument();
    expect(screen.getByText("Phòng Học")).toBeInTheDocument();
    expect(screen.getByText("Thư Viện")).toBeInTheDocument();
    expect(screen.getByText("Nhập Video")).toBeInTheDocument();
    expect(screen.getByText("Phụ Đề")).toBeInTheDocument();
    expect(screen.getByText("Chép Chính Tả")).toBeInTheDocument();
    expect(screen.getByText("Bộ Thẻ AI")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Thư viện bài học" })).toBeInTheDocument();
    expect(screen.getByText("Đang học")).toBeInTheDocument();

    expect(container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(5);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll('[data-testid="myvideo-card-skeleton"]').length).toBe(5);
  });

  it("renders standalone named MyVideo*Skeleton modules cleanly", () => {
    const { unmount: u1 } = render(<MyVideoHeaderSkeleton />);
    expect(screen.getByText("Nhập Video")).toBeInTheDocument();
    u1();

    const { unmount: u2 } = render(<MyVideoWorkspaceSkeleton />);
    expect(screen.getByText("Chép Chính Tả")).toBeInTheDocument();
    u2();

    const { container: c3, unmount: u3 } = render(<MyVideoLibrarySkeleton count={4} />);
    expect(c3.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(4);
    u3();
  });

  it("keeps MyVideoPage header & URL bar mounted while hydrating empty library via topDown", async () => {
    useVideoStore.setState({
      savedVideos: [],
      isHydratingVideos: true,
      hydrateUserVideos: async () => {},
    });

    const { container, rerender } = render(<MyVideoPage />);

    expect(screen.getByRole("heading", { name: "Video của tôi" })).toBeInTheDocument();
    expect(screen.getByText("Phụ Đề")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Thư viện bài học" })).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(3);

    await act(async () => {
      useVideoStore.setState({
        savedVideos: PRESET_YOUTUBE_VIDEOS,
        isHydratingVideos: false,
      });
    });
    rerender(<MyVideoPage />);

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });

  it("fades VideoLibraryGrid thumbnails from opacity-0 to opacity-100 on valid load", () => {
    const { container } = render(
      <VideoLibraryGrid
        videos={PRESET_YOUTUBE_VIDEOS.slice(0, 1)}
        searchQuery=""
        setSearchQuery={() => {}}
        selectedFilter="all"
        setSelectedFilter={() => {}}
        selectedCategory="Tất cả"
        setSelectedCategory={() => {}}
        onSelectVideo={() => {}}
        onToggleFavorite={() => {}}
        onRemoveVideo={() => {}}
      />
    );

    const img = container.querySelector("img") as HTMLImageElement | null;
    expect(img).not.toBeNull();
    expect(img!.className).toContain("opacity-0");

    Object.defineProperty(img!, "naturalWidth", { value: 480, configurable: true });
    fireEvent.load(img!);
    expect(img!.className).toContain("opacity-100");
  });

  it("enforces strict top-down loading via afterAbove (cards never fetch/render before workspace settles)", async () => {
    useUserStore.setState({
      user: { id: "user_seq_1", email: "seq@xp.com", name: "Seq" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    let resolveWs!: (res: Response) => void;
    let cardsRequested = false;

    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("mode=workspace")) {
        return new Promise<Response>((resolve) => {
          resolveWs = resolve;
        });
      }
      cardsRequested = true;
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: [{ ...sampleVid, subtitles: undefined, studySet: undefined }],
          total: 1,
          allTotal: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasMore: false,
        }),
      } as Response);
    });

    render(<MyVideoPage />);

    // Workspace still pending -> Library API MUST NOT have fired yet
    expect(screen.getByTestId("myvideo-workspace-skeleton")).toBeInTheDocument();
    await act(async () => {
      await Promise.resolve();
    });
    expect(cardsRequested).toBe(false);

    // Resolve Workspace -> Library then executes and renders after Workspace
    await act(async () => {
      resolveWs({
        ok: true,
        json: async () => ({
          success: true,
          mode: "workspace",
          video: sampleVid,
          totalCount: 1,
        }),
      } as Response);
    });

    await waitFor(() => {
      expect(cardsRequested).toBe(true);
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.queryByTestId("myvideo-workspace-skeleton")).toBeNull();
  });

  it("isolates library HTTP 500 error with retry CTA while keeping workspace operational, and shows Xem tất cả only when total > 10", async () => {
    useUserStore.setState({
      user: { id: "user_err_1", email: "err@xp.com", name: "Err" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    let cardsFailOnce = true;

    const elevenCards = Array.from({ length: 10 }, (_, idx) => ({
      ...sampleVid,
      id: `vid_${idx}`,
      title: `Card Number ${idx}`,
      subtitles: undefined,
      studySet: undefined,
    }));

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("mode=workspace")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            mode: "workspace",
            video: sampleVid,
            totalCount: 11,
          }),
        } as Response;
      }
      if (cardsFailOnce) {
        cardsFailOnce = false;
        return { ok: false, status: 500, json: async () => ({ error: "DB fail" }) } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: elevenCards,
          total: 11,
          allTotal: 11,
          page: 1,
          limit: 10,
          totalPages: 2,
          hasMore: true,
        }),
      } as Response;
    });

    render(<MyVideoPage />);

    // Workspace renders despite cards failing 500; isolated alert + "Thử lại" appears in Library only
    expect(await screen.findByRole("button", { name: /^Phụ Đề$/i })).toBeInTheDocument();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Không thể tải danh sách video thư viện/i);

    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(10);
      expect(screen.getByTestId("myvideo-library-view-all")).toBeInTheDocument();
    });
  });

  it("aborts in-flight library filter request cleanly when category changes", async () => {
    useUserStore.setState({
      user: { id: "user_abort_1", email: "abort@xp.com", name: "Abort" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    const signals: Array<{ url: string; signal?: AbortSignal }> = [];

    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const url = String(input);
      if (url.includes("mode=workspace")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            mode: "workspace",
            video: sampleVid,
            totalCount: 1,
          }),
        } as Response);
      }
      signals.push({ url, signal: init?.signal as AbortSignal | undefined });
      if (url.includes("category=Business")) {
        return new Promise<Response>(() => {});
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: [{ ...sampleVid, id: "ted_vid", title: "TED Final", category: "TED Talks" }],
          total: 1,
          allTotal: 2,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasMore: false,
        }),
      } as Response);
    });

    render(<MyVideoPage />);
    await waitFor(() => {
      expect(signals.length).toBe(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Kinh doanh" }));
    await waitFor(() => {
      expect(signals.some((s) => s.url.includes("category=Business"))).toBe(true);
    });

    fireEvent.click(screen.getByRole("button", { name: "TED Talks" }));
    await waitFor(() => {
      const bizReq = signals.find((s) => s.url.includes("category=Business"));
      expect(bizReq?.signal?.aborted).toBe(true);
      expect(screen.getByText("TED Final")).toBeInTheDocument();
    });
  });
});
