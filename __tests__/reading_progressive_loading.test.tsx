// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/study/reading",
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

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    unoptimized: _unopt,
    sizes: _sizes,
    ...rest
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    unoptimized?: boolean;
    sizes?: string;
  }) => <img src={typeof src === "string" ? src : ""} alt={alt || ""} {...rest} />,
}));

import ReadingLoading from "@/app/(dashboard)/study/reading/loading";
import ReadingPracticeLoading from "@/app/(dashboard)/study/reading/[id]/loading";
import {
  ReadingCatalogView,
  ReadingHeaderSkeleton,
  ReadingRowsSkeleton,
  ReadingStudioWorkspaceSkeleton,
  ReadingDictionarySkeleton,
} from "@/features/reading";
import { useReadingCatalogStore } from "@/stores/readingCatalogStore";

describe("Reading Staged Framed Skeleton & Top-Down Hydration", () => {
  const originalFetchPassages = useReadingCatalogStore.getState().fetchPassages;
  const originalFetchProgress = useReadingCatalogStore.getState().fetchReadingProgress;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    useReadingCatalogStore.setState({
      fetchPassages: originalFetchPassages,
      fetchReadingProgress: originalFetchProgress,
    });
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps Reading title, bordered pills, section headings, and arrow controls mounted inside ReadingListingSkeleton", () => {
    const { container } = render(<ReadingLoading />);

    expect(screen.getByRole("heading", { name: "Đọc hiểu" })).toBeInTheDocument();
    expect(screen.getByText("Tất cả bài đọc")).toBeInTheDocument();
    expect(screen.getByText("Cơ bản (A1-A2)")).toBeInTheDocument();
    expect(screen.getByText("Bài đọc cơ bản & giao tiếp")).toBeInTheDocument();
    expect(screen.getByText("Bài đọc học thuật & chuyên sâu")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
  });

  it("keeps Studio 3-tab mobile capsule, Back button, and right dock tabs visible inside ReadingStudioSkeleton", () => {
    const { container } = render(<ReadingPracticeLoading />);

    expect(screen.getByText("Bài đọc")).toBeInTheDocument();
    expect(screen.getByText("Câu hỏi")).toBeInTheDocument();
    expect(screen.getByText("Tra từ")).toBeInTheDocument();
    expect(screen.getByText("Quay lại")).toBeInTheDocument();
    expect(screen.getByText("Câu hỏi trắc nghiệm")).toBeInTheDocument();
    expect(screen.getByText("Tra từ điển")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);
  });

  it("renders standalone named Reading*Skeleton components cleanly", () => {
    const { unmount: u1 } = render(<ReadingHeaderSkeleton />);
    expect(screen.getByText("Đọc hiểu")).toBeInTheDocument();
    u1();

    const { unmount: u2 } = render(<ReadingRowsSkeleton />);
    expect(screen.getByText("A1 - A2")).toBeInTheDocument();
    u2();

    const { container: c3, unmount: u3 } = render(<ReadingStudioWorkspaceSkeleton />);
    expect(c3.innerHTML).toContain("grid-cols-3");
    u3();

    const { container: c4, unmount: u4 } = render(<ReadingDictionarySkeleton />);
    expect(c4.querySelector('[aria-busy="true"]')).not.toBeNull();
    u4();
  });

  it("chains fetchPassages -> fetchReadingProgress strictly top-down via afterAbove", async () => {
    let resolvePassages!: (val: ReturnType<typeof useReadingCatalogStore.getState>["passages"]) => void;
    const callOrder: string[] = [];

    useReadingCatalogStore.setState({
      fetchPassages: () => {
        callOrder.push("passages");
        return new Promise((resolve) => {
          resolvePassages = resolve;
        });
      },
      fetchReadingProgress: async () => {
        callOrder.push("progress");
        return [];
      },
    });

    render(<ReadingCatalogView />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(callOrder).toEqual(["passages"]);

    await act(async () => {
      resolvePassages(useReadingCatalogStore.getState().passages);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(callOrder).toEqual(["passages", "progress"]);
  });

  it("fades passage cover images from opacity-0 to opacity-100 on load without CLS", async () => {
    useReadingCatalogStore.setState({
      fetchPassages: async () => useReadingCatalogStore.getState().passages,
      fetchReadingProgress: async () => [],
    });

    const { container } = render(<ReadingCatalogView />);
    const firstImg = container.querySelector("img") as HTMLImageElement | null;
    expect(firstImg).not.toBeNull();
    expect(firstImg!.className).toContain("opacity-0");

    fireEvent.load(firstImg!);
    expect(firstImg!.className).toContain("opacity-100");
  });
});
