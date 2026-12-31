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
    window.history.replaceState(null, "", "/");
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

  it("isolates library HTTP 500 error with retry CTA while keeping workspace operational, lazy-loads 15+15 horizontally, and expands full grid when > 15", async () => {
    useUserStore.setState({
      user: { id: "user_err_1", email: "err@xp.com", name: "Err" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    const requestedUrls: string[] = [];
    let cardsFailOnce = true;

    const twentyVideos = Array.from({ length: 20 }, (_, idx) => ({
      ...sampleVid,
      id: `vid_${idx}`,
      title: `Card Number ${idx}`,
      subtitles: undefined,
      studySet: undefined,
    }));

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url.includes("mode=workspace")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            mode: "workspace",
            video: sampleVid,
            totalCount: 20,
          }),
        } as Response;
      }
      if (cardsFailOnce) {
        cardsFailOnce = false;
        return { ok: false, status: 500, json: async () => ({ error: "DB fail" }) } as Response;
      }
      const parsed = new URL(url, "http://localhost");
      const page = Math.max(1, Number(parsed.searchParams.get("page") || "1"));
      const limit = Number(parsed.searchParams.get("limit") || "15");
      const start = (page - 1) * limit;
      const sliced = twentyVideos.slice(start, start + limit);

      return {
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: sliced,
          total: twentyVideos.length,
          allTotal: twentyVideos.length,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(twentyVideos.length / limit)),
          hasMore: start + sliced.length < twentyVideos.length,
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
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(15);
      expect(screen.getByTestId("myvideo-library-view-all")).toBeInTheDocument();
      expect(screen.getByText("1/4")).toBeInTheDocument();
    });

    // Must NOT call page=2 before horizontal carousel interaction
    expect(requestedUrls.some((u) => u.includes("mode=cards") && u.includes("page=2"))).toBe(
      false
    );

    // Click right on carousel -> triggers page=2 lazy-load & appends remaining 5 videos (20 total)
    fireEvent.click(screen.getByRole("button", { name: /Lướt phải thư viện video/i }));
    expect(screen.getByText("2/4")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        requestedUrls.some((u) => u.includes("mode=cards") && u.includes("page=2"))
      ).toBe(true);
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(20);
    });
    expect(screen.getByTestId("myvideo-library-view-all")).toBeInTheDocument();

    // Clicking "Xem tất cả" expands full 5-col grid while "Thu gọn" returns to carousel
    fireEvent.click(screen.getByTestId("myvideo-library-view-all"));
    await waitFor(() => {
      expect(document.querySelector('[data-myvideo-layout="grid"]')).toBeTruthy();
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(20);
    });
    fireEvent.click(screen.getByTestId("myvideo-library-view-all"));
    await waitFor(() => {
      expect(document.querySelector('[data-myvideo-layout="carousel"]')).toBeTruthy();
    });
  });

  it("isolates horizontal tail loadMore error with Retry and restores multi-page SWR chain at 0ms", async () => {
    useUserStore.setState({
      user: { id: "user_swr_2d", email: "swr2d@xp.com", name: "SWR2D" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    let failPage2Once = true;
    let cardApiCalls = 0;

    const twentyVideos = Array.from({ length: 20 }, (_, idx) => ({
      ...sampleVid,
      id: `swr_vid_${idx}`,
      title: `SWR Card ${idx}`,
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
            totalCount: 20,
          }),
        } as Response;
      }
      cardApiCalls += 1;
      const parsed = new URL(url, "http://localhost");
      const page = Math.max(1, Number(parsed.searchParams.get("page") || "1"));
      const limit = Number(parsed.searchParams.get("limit") || "15");
      if (page >= 2 && failPage2Once) {
        failPage2Once = false;
        return { ok: false, status: 500, json: async () => ({ error: "Tail fail" }) } as Response;
      }
      const start = (page - 1) * limit;
      const sliced = twentyVideos.slice(start, start + limit);
      return {
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: sliced,
          total: twentyVideos.length,
          allTotal: twentyVideos.length,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(twentyVideos.length / limit)),
          hasMore: start + sliced.length < twentyVideos.length,
        }),
      } as Response;
    });

    const first = render(<MyVideoPage />);
    await waitFor(() => {
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(15);
    });

    fireEvent.click(screen.getByRole("button", { name: /Lướt phải thư viện video/i }));
    const tailAlert = await screen.findByRole("alert");
    expect(tailAlert).toHaveTextContent("Chưa tải thêm được video tiếp theo.");

    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(20);
    });

    const callsBeforeRemount = cardApiCalls;
    first.unmount();
    render(<MyVideoPage />);
    await waitFor(() => {
      expect(screen.getAllByTestId("editorial-card-thumb").length).toBe(20);
    });
    expect(cardApiCalls).toBe(callsBeforeRemount);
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

  it("updates browser URL to /myvideo/watch?v=<id> when selecting a card or importing a YouTube URL", async () => {
    window.history.replaceState(null, "", "/myvideo");
    const sampleVid = PRESET_YOUTUBE_VIDEOS[0];
    const secondVid = PRESET_YOUTUBE_VIDEOS[1] || {
      ...sampleVid,
      id: "XFYhwRAKuQc",
      youtubeUrl: "https://www.youtube.com/watch?v=XFYhwRAKuQc",
      title: "Selected Lesson XFY",
    };

    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: true,
      isCheckingSession: false,
    });
    useVideoStore.setState({
      savedVideos: [sampleVid, secondVid],
      isHydratingVideos: false,
    });

    render(<MyVideoPage />);

    await waitFor(() => {
      expect(screen.getByText(secondVid.title)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(secondVid.title));
    await waitFor(() => {
      expect(`${window.location.pathname}${window.location.search}`).toBe(
        `/myvideo/watch?v=${secondVid.id}`
      );
    });

    // Submitting a pasted URL for an existing or newly imported video also updates URL to /myvideo/watch?v=<id>
    const input = screen.getByPlaceholderText(/Dán link YouTube/i);
    fireEvent.change(input, {
      target: { value: `https://www.youtube.com/watch?v=${sampleVid.id}` },
    });
    fireEvent.submit(input.closest("form")!);

    await waitFor(() => {
      expect(`${window.location.pathname}${window.location.search}`).toBe(
        `/myvideo/watch?v=${sampleVid.id}`
      );
    });
  });
});
