// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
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

describe("MyVideo (/myvideo) Staged Framed Skeleton & Top-Down Hydration", () => {
  const origHydrate = useVideoStore.getState().hydrateUserVideos;

  beforeEach(() => {
    useVideoStore.setState({
      activeUserId: "guest",
      savedVideos: PRESET_YOUTUBE_VIDEOS,
      isHydratingVideos: false,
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
});
