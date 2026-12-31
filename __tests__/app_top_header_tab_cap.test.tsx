// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import { VocabSuiteNavTabs } from "@/shared/components/layout/nav-tabs/VocabSuiteNavTabs";
import { GameSuiteNavTabs } from "@/shared/components/layout/nav-tabs/GameSuiteNavTabs";
import { AiSuiteNavTabs } from "@/shared/components/layout/nav-tabs/AiSuiteNavTabs";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProfileSuiteNavTabs";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ShopSuiteNavTabs";
import { VideoSuiteNavTabs } from "@/shared/components/layout/nav-tabs/VideoSuiteNavTabs";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProgressSuiteNavTabs";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/study/dictation",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("AppTopHeader Maximum 4 Tabs Architectural Rule (<= 4 tabs per header)", () => {
  it("verifies StudySuiteNavTabs renders exactly 4 tabs in standard reading/study mode", () => {
    const el = StudySuiteNavTabs({ showPracticeTab: false });
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(4);
  });

  it("verifies StudySuiteNavTabs renders exactly 4 tabs in vocabulary practice mode", () => {
    const el = StudySuiteNavTabs({ showPracticeTab: true });
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(4);
  });

  it("verifies VocabSuiteNavTabs renders exactly 4 tabs", () => {
    const el = VocabSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(4);
  });

  it("verifies GameSuiteNavTabs renders exactly 4 tabs", () => {
    const el = GameSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(4);
  });

  it("verifies AiSuiteNavTabs renders <= 4 tabs (3 tabs)", () => {
    const el = AiSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(3);
  });

  it("verifies ProfileSuiteNavTabs renders <= 4 tabs (3 tabs)", () => {
    const el = ProfileSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(3);
  });

  it("verifies ShopSuiteNavTabs renders <= 4 tabs (3 tabs)", () => {
    const el = ShopSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(3);
  });

  it("verifies VideoSuiteNavTabs renders <= 4 tabs (3 tabs)", () => {
    const el = VideoSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(3);
  });

  it("verifies ProgressSuiteNavTabs renders <= 4 tabs (3 tabs for TIẾN ĐỘ suite)", () => {
    const el = ProgressSuiteNavTabs({});
    expect(React.isValidElement(el)).toBe(true);
    const children = el.props.children;
    expect(React.Children.count(children)).toBeLessThanOrEqual(4);
    expect(React.Children.count(children)).toBe(3);
  });

  it("renders streamlined AppTopHeader mobile account menu with only profile & settings and larger concentric radius", () => {
    render(<AppTopHeader />);
    const menuTrigger = screen.getByRole("button", { name: "Menu tài khoản" });
    expect(menuTrigger.getAttribute("aria-haspopup")).toBeNull();

    fireEvent.click(menuTrigger);
    const region = screen.getByRole("region", { name: "Menu tài khoản" });
    expect(region.className).toContain("rounded-[1.25rem]");
    expect(region.querySelector(".bg-canvas-subtle.border")).toBeNull();

    const profileLink = screen.getByRole("link", { name: "Hồ sơ cá nhân" });
    const settingsLink = screen.getByRole("link", { name: "Cài đặt tài khoản" });
    expect(profileLink.getAttribute("href")).toBe("/profile");
    expect(settingsLink.getAttribute("href")).toBe("/settings");
    expect(profileLink.className).toContain("rounded-[0.875rem]");

    expect(screen.queryByText("Giao diện")).toBeNull();
    expect(screen.queryByText("Trợ lý XP Mentor")).toBeNull();
    expect(screen.queryByRole("button", { name: "Đăng xuất" })).toBeNull();
    cleanup();
  });
});
