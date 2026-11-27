// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPush, mockAddToast } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockAddToast: vi.fn(),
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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("@/stores/notificationStore", () => ({
  useNotificationStore: () => ({ addToast: mockAddToast }),
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <main className={className}>{children}</main>,
  MotionItem: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
}));

import OnboardingPage from "@/app/(dashboard)/onboarding/page";
import OnboardingLoading from "@/app/(dashboard)/onboarding/loading";
import { metadata as onboardingMetadata } from "@/app/(dashboard)/onboarding/layout";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import { PUBLIC_PLACEMENT_QUESTIONS } from "@/features/onboarding/data/placementQuestions";

describe("Onboarding Workspace End-to-End UI & Store Sync", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    const storageMock: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, "localStorage", { writable: true, value: storageMock });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: storageMock });

    vi.clearAllMocks();
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "usr_real_1", totalXp: 50, level: 1 },
      isAuthenticated: true,
    });
    useStudyPlanStore.setState({ plan: null, isLoading: false });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("exports proper route metadata title and renders matching Unboxed skeleton", () => {
    expect(onboardingMetadata.title).toBe("Đánh Giá Năng Lực & Lộ Trình Học");
    const { container } = render(<OnboardingLoading />);
    expect(container.querySelectorAll('[class*="animate-shimmer"], .animate-pulse').length).toBeGreaterThan(0);
  });

  it("completes 10 placement questions with jump navigation, goal configuration, server submission, and diagnostic explanations", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes("/api/onboarding/status")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: { existingPlan: null, hasCompletedPlacement: false, placementRecord: null },
          }),
        };
      }
      if (String(url).includes("/api/onboarding/complete")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              mode: "placement",
              xpAwarded: 95,
              isRetake: false,
              profile: { totalXp: 145, level: 2, title: "Tập Sự", coins: 300 },
              studyPlan: {
                id: "plan_db_1",
                userId: "usr_real_1",
                targetExam: "IELTS",
                targetScore: 7,
                targetDate: new Date().toISOString(),
                currentLevel: "Intermediate",
                weeklyHours: 8,
                dailyTasks: [
                  {
                    id: "task_1",
                    planId: "plan_db_1",
                    date: new Date().toISOString(),
                    taskType: "speaking",
                    description: "Ngày 1: Luyện nói IELTS Speaking Part 1 & 2.",
                    isCompleted: false,
                    xpReward: 30,
                  },
                ],
              },
              evaluation: {
                score: 13,
                maxScore: 20,
                correctCount: 7,
                totalQuestions: 10,
                percentage: 70,
                levelCode: "Intermediate",
                cefrRange: "B1 / B2",
                labelVn: "Trung Cấp (B1–B2)",
                summaryVn: "Nền tảng ngữ pháp và vốn từ khá tốt.",
                recommendedStartPath: "/study/dictation",
                recommendedStartLabel: "Luyện nghe Dictation & Từ vựng B2",
                rawXpEarned: 95,
                breakdown: PUBLIC_PLACEMENT_QUESTIONS.map((q, idx) => ({
                  id: q.id,
                  text: q.text,
                  topic: q.topic,
                  difficulty: q.difficulty,
                  options: q.options,
                  selectedIndex: idx === 9 ? 0 : 1,
                  correctIndex: 1,
                  isCorrect: idx !== 9,
                  explanationVn: `Giải thích chuẩn cho câu ${q.id}.`,
                })),
              },
            },
          }),
        };
      }
      return { ok: false, json: async () => ({ success: false }) };
    });
    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    render(<OnboardingPage />);

    expect(screen.getByRole("heading", { level: 1, name: /Đánh Giá Năng Lực & Lộ Trình Học/i })).toBeInTheDocument();
    expect(screen.getByText("0/10 đã chọn")).toBeInTheDocument();
    expect(screen.queryByText(/\(\d+%\)/)).not.toBeInTheDocument();

    const optionsGroup = screen.getByRole("radiogroup", { name: /Các lựa chọn cho câu 1/i });
    expect(optionsGroup.className).toContain("sm:grid-cols-2");

    // Answer all 10 questions
    for (let i = 0; i < PUBLIC_PLACEMENT_QUESTIONS.length; i++) {
      const q = PUBLIC_PLACEMENT_QUESTIONS[i];
      const optionBtns = screen.getAllByRole("radio");
      fireEvent.click(optionBtns[1]);
      if (i === 1) {
        // Test navigating back to question 1 via "Câu trước" and jumping back
        fireEvent.click(screen.getByRole("button", { name: /Câu trước/i }));
        expect(screen.getByText(/Câu 1 \/ 10/i)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /Câu 2 \(đã chọn\)/i }));
      }
      if (i < PUBLIC_PLACEMENT_QUESTIONS.length - 1) {
        fireEvent.click(screen.getByRole("button", { name: /Câu tiếp theo/i }));
      } else {
        expect(q.id).toBe(10);
        fireEvent.click(screen.getByRole("button", { name: /Tiếp tục chọn mục tiêu/i }));
      }
    }

    // Goal Configuration Stage
    expect(screen.getByRole("heading", { level: 2, name: /Thiết lập mục tiêu/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Chứng chỉ IELTS/i }));
    fireEvent.click(screen.getByRole("button", { name: "8 giờ/tuần" }));
    fireEvent.click(screen.getByRole("button", { name: /Chấm Điểm & Tạo Lộ Trình/i }));

    // Result Stage + Store Sync Verification
    expect(await screen.findByText(/Trình độ hiện tại: Trung Cấp \(B1–B2\)/i)).toBeInTheDocument();
    expect(screen.getByText(/\+95 XP Khởi Đầu/i)).toBeInTheDocument();
    expect(screen.getByText(/Mục tiêu: IELTS Band 7\.0/i)).toBeInTheDocument();
    expect(screen.getByText(/Ngày 1: Luyện nói IELTS Speaking Part 1 & 2\./i)).toBeInTheDocument();

    expect(useStudyPlanStore.getState().plan?.targetExam).toBe("IELTS");
    expect(useUserStore.getState().user?.totalXp).toBe(145);

    // Filter wrong answers only
    fireEvent.click(screen.getByRole("button", { name: /Câu cần ôn \(1\)/i }));
    expect(screen.getByText(/Giải thích chuẩn cho câu 10\./i)).toBeInTheDocument();
    expect(screen.queryByText(/Giải thích chuẩn cho câu 1\./i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalled();
    });
  });

  it("supports quick_goal skip mode and displays inline server errors gracefully", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes("/api/onboarding/status")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: { existingPlan: null, hasCompletedPlacement: false },
          }),
        };
      }
      return {
        ok: false,
        status: 500,
        json: async () => ({ success: false, error: "Máy chủ bận, vui lòng thử lại." }),
      };
    });
    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    render(<OnboardingPage />);

    fireEvent.click(screen.getByRole("button", { name: /Tự chọn trình độ/i }));
    fireEvent.click(screen.getByRole("radio", { name: /Nâng Cao \(C1–C2\)/i }));
    fireEvent.click(screen.getByRole("radio", { name: /Giao tiếp & Thực chiến/i }));
    fireEvent.click(screen.getByRole("button", { name: /Lưu Mục Tiêu & Tạo Lộ Trình/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Máy chủ bận, vui lòng thử lại.");
  });
});
