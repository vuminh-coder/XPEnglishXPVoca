// @vitest-environment jsdom
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

describe("UserAvatar Skeleton Shimmer, Legacy Cleanup & Monogram Fallback", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();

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
  });

  it("renders circular skeleton shimmer when loading prop is true", () => {
    render(<UserAvatar loading={true} name="Minh Vũ" size="md" />);
    const skeleton = screen.getByRole("status", { name: /Đang tải ảnh đại diện/i });
    expect(skeleton).toBeInTheDocument();
    expect(skeleton.className).toContain("animate-pulse");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("rejects legacy cropped minh.png fallback and renders monogram or minimal guest icon", () => {
    const { rerender } = render(
      <UserAvatar avatarUrl="/images/characters/minh.png" name="Minh Vũ" size="md" />
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("MV")).toBeInTheDocument();

    rerender(
      <UserAvatar avatarUrl="/images/characters/minh.png" name="Học viên XP Voca" size="md" />
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Học viên XP Voca")).toBeInTheDocument();
  });

  it("shows skeleton while remote image is downloading, fades in on load, and falls back to monogram on error", () => {
    render(<UserAvatar avatarUrl="https://cdn.example.com/avatar.jpg" name="Trần An" size="lg" />);

    const img = screen.getByRole("img", { name: "Trần An" });
    expect(img.className).toContain("opacity-0");

    fireEvent.load(img);
    expect(img.className).toContain("opacity-100");

    fireEvent.error(img);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("TA")).toBeInTheDocument();
  });

  it("sanitizes cached legacy minh.png from localStorage in setLocalUser and sets hasCheckedSession", () => {
    expect(DEFAULT_LEARNER_USER.avatarUrl).toBe("");
    expect(DEFAULT_LEARNER_USER.avatarEmoji).toBe("");

    localStorage.setItem("xp_voca_active_userId", "local_user");
    localStorage.setItem(
      "xp_voca_user_local_user",
      JSON.stringify({
        id: "local_user",
        fullName: "Học viên XP Voca",
        avatarUrl: "/images/characters/minh.png",
        imageUrl: "/images/characters/minh.png",
        avatar: "/images/characters/minh.png",
        avatarEmoji: "🎓",
      })
    );

    act(() => {
      useUserStore.getState().setLocalUser();
    });

    const state = useUserStore.getState();
    expect(state.hasCheckedSession).toBe(true);
    expect(state.user?.avatarUrl).toBe("");
    expect(state.user?.avatarEmoji).toBe("");
  });

  it("ignores legacy owl emoji and character portraits for unauthenticated guests", () => {
    render(
      <UserAvatar
        avatarUrl="/images/characters/linh.png"
        emoji="🦉"
        name="Học viên XP Voca"
        size="md"
      />
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText("🦉")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Học viên XP Voca")).toBeInTheDocument();

    localStorage.setItem("xp_voca_active_userId", "local_user");
    localStorage.setItem(
      "xp_voca_user_local_user",
      JSON.stringify({
        id: "local_user",
        fullName: "Học viên XP Voca",
        avatarUrl: "/images/characters/nam.png",
        avatarEmoji: "🦉",
      })
    );

    act(() => {
      useUserStore.getState().setLocalUser();
    });

    const healed = useUserStore.getState();
    expect(healed.user?.avatarEmoji).toBe("");
    expect(healed.user?.avatarUrl).toBe("");
    expect(localStorage.getItem("xp_voca_user_local_user")).toContain('"avatarEmoji":""');
  });
});
