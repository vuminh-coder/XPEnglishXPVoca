// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockSearchParams } = vi.hoisted(() => ({
  mockSearchParams: { value: new URLSearchParams("") },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams.value,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/study/exam-prep",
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

import ExamPrepLoading from "@/app/(dashboard)/study/exam-prep/loading";
import ExamPrepPage from "@/app/(dashboard)/study/exam-prep/page";
import {
  ExamHubHeaderSkeleton,
  ExamFilterToolbarSkeleton,
  ExamCategoryRowsSkeleton,
  MOCK_EXAM_PAPERS,
} from "@/features/exam-prep";
import { ExamPaperCover } from "@/features/exam-prep/components/hub/ExamPaperCover";
import { useExamCatalogStore } from "@/stores/examCatalogStore";

describe("Exam Prep Staged Framed Skeleton & Top-Down Hydration", () => {
  const origFetchPapers = useExamCatalogStore.getState().fetchExamPapers;
  const origFetchDetail = useExamCatalogStore.getState().fetchExamDetail;

  beforeEach(() => {
    mockSearchParams.value = new URLSearchParams("");
    useExamCatalogStore.getState().invalidateCache("all");
    useExamCatalogStore.getState().quitExamToHub();
    useExamCatalogStore.setState({
      examPapers: MOCK_EXAM_PAPERS,
      isExamPapersLoading: false,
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
    useExamCatalogStore.setState({
      fetchExamPapers: origFetchPapers,
      fetchExamDetail: origFetchDetail,
      examPapers: MOCK_EXAM_PAPERS,
      isExamPapersLoading: false,
    });
    useExamCatalogStore.getState().quitExamToHub();
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps Hub title, CTA, 5 category pills, and 3 section titles mounted with 15 16:10 tiles inside ExamPrepLoading", () => {
    const { container } = render(<ExamPrepLoading />);

    expect(screen.getByRole("heading", { name: "Thi thử đề chuẩn" })).toBeInTheDocument();
    expect(screen.getByText("Tạo Đề Mới AI")).toBeInTheDocument();
    expect(screen.getByText("Tất cả bộ đề")).toBeInTheDocument();
    expect(screen.getByText("TOEIC L&R")).toBeInTheDocument();
    expect(screen.getByText("ETS TOEIC Nghe & Đọc")).toBeInTheDocument();
    expect(screen.getByText("IELTS Academic & General Full Test")).toBeInTheDocument();
    expect(screen.getByText("Luyện Nói & Viết AI Chuẩn Quốc Tế")).toBeInTheDocument();

    expect(container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(15);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
  });

  it("renders standalone named Exam*Skeleton components cleanly", () => {
    const { unmount: u1 } = render(<ExamHubHeaderSkeleton />);
    expect(screen.getByText("Thi thử đề chuẩn")).toBeInTheDocument();
    u1();

    const { container: c2, unmount: u2 } = render(<ExamFilterToolbarSkeleton />);
    expect(c2.querySelector('[aria-busy="true"]')).not.toBeNull();
    u2();

    const { container: c3, unmount: u3 } = render(<ExamCategoryRowsSkeleton />);
    expect(c3.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(15);
    u3();
  });

  it("fades ExamPaperCover artwork smoothly from opacity-0 to opacity-100 on load", () => {
    const { container } = render(<ExamPaperCover exam={MOCK_EXAM_PAPERS[0]} />);
    const img = container.querySelector("img") as HTMLImageElement | null;
    expect(img).not.toBeNull();
    expect(img!.className).toContain("opacity-0");

    fireEvent.load(img!);
    expect(img!.className).toContain("opacity-100");
  });

  it("keeps header & filter toolbar framed while loading empty catalog, then reveals papers cleanly", async () => {
    useExamCatalogStore.setState({
      examPapers: [],
      isExamPapersLoading: true,
      fetchExamPapers: async () => [],
    });

    const { container, rerender } = render(<ExamPrepPage />);

    expect(screen.getByRole("heading", { name: "Thi thử đề chuẩn" })).toBeInTheDocument();
    expect(screen.getByText("Tất cả bộ đề")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(3);

    await act(async () => {
      useExamCatalogStore.setState({
        examPapers: MOCK_EXAM_PAPERS,
        isExamPapersLoading: false,
      });
    });
    rerender(<ExamPrepPage />);

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(screen.getByText(MOCK_EXAM_PAPERS[0].title)).toBeInTheDocument();
  });

  it("prioritizes active ?id= exam detail strictly before catalog revalidation via afterAbove", async () => {
    mockSearchParams.value = new URLSearchParams(`id=${MOCK_EXAM_PAPERS[0].id}`);
    let resolveDetail!: (paper: (typeof MOCK_EXAM_PAPERS)[0] | null) => void;
    const callOrder: string[] = [];

    useExamCatalogStore.setState({
      fetchExamDetail: () => {
        callOrder.push("detail");
        return new Promise((resolve) => {
          resolveDetail = resolve;
        });
      },
      fetchExamPapers: async () => {
        callOrder.push("papers");
        return MOCK_EXAM_PAPERS;
      },
    });

    render(<ExamPrepPage />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(callOrder).toEqual(["detail"]);

    await act(async () => {
      resolveDetail(null);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(callOrder).toEqual(["detail", "papers"]);
  });
});
