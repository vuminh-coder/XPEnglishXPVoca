// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/dashboard",
}));

import {
  AppTopHeaderSkeleton,
  ShimmerCircle,
} from "@/shared/components/feedback/SkeletonLoaders";
import AiLoading from "@/app/(dashboard)/ai/loading";
import AiTutorLoading from "@/app/(dashboard)/ai/tutor/loading";
import AiConversationLoading from "@/app/(dashboard)/ai/conversation/loading";
import AiConversationResultLoading from "@/app/(dashboard)/ai/conversation/result/loading";
import AiTutorResultLoading from "@/app/(dashboard)/ai/tutor/result/loading";
import AdminLoading from "@/app/(dashboard)/admin/loading";
import ProfileLoading from "@/app/(dashboard)/profile/loading";
import AchievementsLoading from "@/app/(dashboard)/profile/achievements/loading";
import SettingsLoading from "@/app/(dashboard)/settings/loading";
import ShopLoading from "@/app/(dashboard)/shop/loading";
import MyVideoLoading from "@/app/(dashboard)/myvideo/loading";
import MyVocabLoading from "@/app/(dashboard)/myvocab/loading";
import GrammarLoading from "@/app/(dashboard)/study/grammar/loading";
import GrammarDetailLoading from "@/app/(dashboard)/study/grammar/[id]/loading";
import MatchPairsLoading from "@/app/(dashboard)/study/match/loading";
import { ReviewSkeleton } from "@/features/review/components/ReviewSkeleton";
import {
  ExamHubSkeleton,
  ReadingWorkspaceSkeleton,
  SpeakingWorkspaceSkeleton,
  WritingWorkspaceSkeleton,
  ExamResultSkeleton,
} from "@/features/exam-prep/components/ExamPrepSkeleton";
import {
  QuestionBentoCardSkeleton,
  VideoComprehensionStudioSkeleton,
} from "@/features/listening/components/LoadingSkeletons";
import {
  PracticeCatalogHubSkeleton,
  PracticeWordLinkSkeleton,
  PracticeSentenceBuilderSkeleton,
} from "@/features/practice/components/PracticeSkeletons";
import { ReadingStudioSkeleton } from "@/features/reading/components/LoadingSkeletons";
import HomeLoading from "@/app/loading";
import LoginLoading from "@/app/(auth)/login/loading";
import RegisterLoading from "@/app/(auth)/register/loading";
import ForgotPasswordLoading from "@/app/(auth)/forgot-password/loading";
import VerifyEmailLoading from "@/app/(auth)/verify-email/loading";

const WORKSPACE_ROOT = path.resolve(__dirname, "..");

describe("Loading & Skeleton Parity Suite (All 55 Routes)", () => {
  it("1. tokens.css defines --xp-border so all divide/ring utilities resolve", () => {
    const tokensCss = fs.readFileSync(
      path.join(WORKSPACE_ROOT, "app/styles/core/tokens.css"),
      "utf8"
    );
    expect(tokensCss).toContain("--xp-border:");
  });

  it("2. ShimmerCircle suppresses default w-10 h-10 when explicit size class is passed", () => {
    const { container } = render(<ShimmerCircle className="w-8.5 h-8.5" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("w-8.5");
    expect(el.className).toContain("h-8.5");
    expect(el.className).not.toContain("w-10");
    expect(el.className).not.toContain("h-10");
  });

  it("3. AppTopHeaderSkeleton matches responsive 50px/56px navbar contract", () => {
    const { container } = render(
      <AppTopHeaderSkeleton
        pillVariant="underline"
        tabWidths={["w-20", "w-24"]}
        showGamificationStats={false}
      />
    );
    const header = container.firstElementChild as HTMLElement;
    expect(header).toBeTruthy();
    expect(header.className).toContain("h-[50px]");
    expect(header.className).toContain("sm:h-14");
    expect(header.className).toContain("bg-navbar");
    expect(header.className).toContain("sticky");
  });

  it("4. AI routes use Hub hero/grid, 4-section inspector rail, and share redirect skeletons cleanly", () => {
    const aiHub = render(<AiLoading />);
    expect(aiHub.container.firstElementChild?.className).toContain("bg-canvas");
    expect(aiHub.container.innerHTML).toContain("var(--gradient-hero)");

    const conv = render(<AiConversationLoading />);
    const tutor = render(<AiTutorLoading />);
    expect(tutor.container.innerHTML).toBe(conv.container.innerHTML);
    expect(conv.container.innerHTML).not.toContain("var(--xp-canvas)");

    const res1 = render(<AiConversationResultLoading />);
    const res2 = render(<AiTutorResultLoading />);
    expect(res2.container.innerHTML).toBe(res1.container.innerHTML);
  });

  it("5. Grammar catalog skeleton gives explicit widths to level tabs and renders 3 curated rows", () => {
    const { container } = render(<GrammarLoading />);
    const styledTabBars = container.querySelectorAll('[style*="width"]');
    expect(styledTabBars.length).toBeGreaterThanOrEqual(5);

    const rows = container.querySelectorAll(".aspect-\\[16\\/10\\]");
    expect(rows.length).toBe(15); // 3 rows x 5 cards

    const detail = render(<GrammarDetailLoading />);
    expect(detail.container.firstElementChild?.className).toContain("bg-canvas");
  });

  it("6. ExamPrep skeletons match unboxed Workspaces and Unboxed Result metrics", () => {
    const hub = render(<ExamHubSkeleton />);
    expect(hub.container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(15); // 3 rows x 5

    const reading = render(<ReadingWorkspaceSkeleton />);
    expect(reading.container.firstElementChild?.className).toContain("gap-5");

    const writing = render(<WritingWorkspaceSkeleton />);
    expect(writing.container.firstElementChild?.className).toContain("lg:grid-cols-12");

    const speaking = render(<SpeakingWorkspaceSkeleton />);
    expect(speaking.container.innerHTML).not.toContain("animate-ping");

    const result = render(<ExamResultSkeleton />);
    expect(result.container.firstElementChild?.className).toContain("bg-canvas");
    expect(result.container.innerHTML).not.toContain("bg-slate-50/70");
  });

  it("7. VideoComprehension skeleton is unboxed and leaks zero literal placeholder strings", () => {
    const card = render(<QuestionBentoCardSkeleton />);
    expect(card.container.firstElementChild?.className).not.toContain("rounded-2xl");
    expect(card.container.textContent).not.toContain("QUESTION 1 OF 3");
    expect(card.container.textContent).not.toContain("Check Answer");

    const studio = render(<VideoComprehensionStudioSkeleton />);
    const text = studio.container.textContent || "";
    expect(text).not.toContain("B2");
    expect(text).not.toContain("0/10");
    expect(text).not.toContain("#1/10");
  });

  it("8. Shop, Profile, Admin, MyVideo, MyVocab, Review, Reading, and Practice skeletons render cleanly", () => {
    const shop = render(<ShopLoading />);
    expect(shop.container.firstElementChild?.className).toContain("bg-canvas");

    const profile = render(<ProfileLoading />);
    expect(profile.container.firstElementChild?.className).toContain("bg-canvas");
    render(<AchievementsLoading />);
    render(<SettingsLoading />);
    render(<AdminLoading />);
    render(<MyVideoLoading />);
    const myvocab = render(<MyVocabLoading />);
    expect(myvocab.container.innerHTML).not.toContain("xs:block");

    const review = render(<ReviewSkeleton />);
    expect(review.container.innerHTML).not.toContain("xs:block");

    const readingStudio = render(<ReadingStudioSkeleton />);
    expect(readingStudio.container.innerHTML).toContain("grid-cols-3");

    const hub = render(<PracticeCatalogHubSkeleton />);
    expect(hub.container.querySelector(".bg-navbar")).toBeTruthy();
    expect(hub.container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBeGreaterThanOrEqual(10);
    render(<PracticeWordLinkSkeleton />);
    render(<PracticeSentenceBuilderSkeleton />);
    render(<MatchPairsLoading />);
  });

  it("9. Next.js App Router invariant: no app/**/loading.tsx file exports non-default symbols", () => {
    const walk = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) files.push(...walk(full));
        else if (e.isFile() && e.name === "loading.tsx") files.push(full);
      }
      return files;
    };

    const loadingFiles = walk(path.join(WORKSPACE_ROOT, "app"));
    expect(loadingFiles.length).toBeGreaterThanOrEqual(55);

    for (const file of loadingFiles) {
      const content = fs.readFileSync(file, "utf8");
      const namedExports = content.match(
        /^\s*export\s+(?!default\b)(const|function|class|type|interface|\{)/gm
      );
      expect(namedExports, `Extra export found in ${file}`).toBeNull();
    }
  });

  it("10. Landing (/) and Auth (/login, /register, /forgot-password, /verify-email) skeletons match 1:1 layout without white shimmer blocks", () => {
    const home = render(<HomeLoading />);
    expect(home.container.firstElementChild?.className).toContain("bg-canvas");
    // SM-2 curve uses SVG hairline gridlines instead of solid h-24 rounded-xl block
    expect(home.container.querySelector("svg[viewBox='0 0 360 90']")).toBeTruthy();
    // HeroQuickStudyCard unboxed border-y divide-y structure
    expect(home.container.querySelector(".border-y.border-theme.divide-y")).toBeTruthy();
    // No shimmer element carries bg-surface or bg-surface-input directly
    const homeShimmers = Array.from(home.container.querySelectorAll('[class*="animate-shimmer"]'));
    expect(homeShimmers.length).toBeGreaterThan(0);
    for (const el of homeShimmers) {
      expect(el.className).not.toMatch(/\bbg-surface(?:-input)?\b/);
    }
    home.unmount();

    const login = render(<LoginLoading />);
    expect(login.container.querySelectorAll(".rounded-full.bg-surface-input").length).toBe(2);
    expect(login.container.querySelectorAll(".rounded-full.bg-surface.border-theme").length).toBe(2);
    for (const el of Array.from(login.container.querySelectorAll('[class*="animate-shimmer"]'))) {
      expect(el.className).not.toMatch(/\bbg-surface(?:-input)?\b/);
    }
    login.unmount();

    const register = render(<RegisterLoading />);
    expect(register.container.querySelectorAll(".rounded-full.bg-surface-input").length).toBe(4);
    expect(register.container.querySelectorAll(".rounded-full.bg-surface.border-theme").length).toBe(2);
    register.unmount();

    const forgot = render(<ForgotPasswordLoading />);
    expect(forgot.container.querySelectorAll(".rounded-xl.bg-surface-input").length).toBe(1);
    expect(forgot.container.querySelectorAll(".rounded-full.bg-surface.border-theme").length).toBe(0);
    forgot.unmount();

    const verify = render(<VerifyEmailLoading />);
    expect(verify.container.querySelectorAll(".rounded-full.bg-surface-input").length).toBe(1);
    expect(verify.container.querySelectorAll(".rounded-full.bg-surface.border-theme").length).toBe(0);
    verify.unmount();
  });

  it("11. Audited route & feature skeletons have zero solid white/pale shimmer blocks and preserve 1:1 structural wrappers", async () => {
    const assertCleanShimmers = (container: HTMLElement, label: string) => {
      const shimmers = Array.from(container.querySelectorAll('[class*="animate-shimmer"]'));
      expect(shimmers.length, `${label} should render shimmer bones`).toBeGreaterThan(0);
      for (const el of shimmers) {
        expect(el.className, `${label} leaked pale surface fill onto shimmer`).not.toMatch(
          /\bbg-(?:surface(?:-input|-hover)?|canvas-subtle|brand-tint|amber-tint|crimson-tint)\b/
        );
        expect(el.className, `${label} leaked opaque bg-white onto shimmer`).not.toMatch(
          /\bbg-white(?!\/)/
        );
      }
    };

    const [
      { default: GamesLoading },
      { default: PvpLoading },
      { default: RoomsLoading },
      { default: MyVocabLoadingPage },
      { default: OnboardingLoading },
      { default: AdminLoading },
      { default: ShopLoading },
      { default: PremiumLoading },
      { default: PremiumCheckoutLoading },
      { default: PremiumPrivacyLoading },
      { default: PremiumTermsLoading },
      { default: PrivacyLoading },
      { default: TermsLoading },
      { default: CommunityLoading },
      { default: FriendsLoading },
      { default: GroupsLoading },
      { default: LeaderboardLoading },
      { default: DashboardLoading },
      { default: ProfileLoading },
      { default: AchievementsLoading },
      { default: SettingsLoading },
      { default: AnalyticsLoading },
      { default: RoadmapLoading },
      { default: StudyLoading },
      { default: ReviewLoading },
      { default: VocabDetailLoading },
      { default: VocabularyResultLoading },
      { default: GrammarLoading },
      { default: GrammarDetailLoading },
      { default: ReadingLoading },
      { default: ReadingPracticeLoading },
      { default: AiHubLoading },
      { default: AiConvLoading },
      { default: AiResultLoading },
      { default: LoadingSpinner },
      { DictationWorkspaceLoadingSkeleton },
      { ShadowingSentenceLoadingSkeleton },
      { ReadingDictionarySkeleton },
      { LeaderboardAsideSkeleton },
      { ExamPrepSkeleton },
    ] = await Promise.all([
      import("@/app/(dashboard)/study/games/loading"),
      import("@/app/(dashboard)/study/pvp/loading"),
      import("@/app/(dashboard)/study/rooms/loading"),
      import("@/app/(dashboard)/myvocab/loading"),
      import("@/app/(dashboard)/onboarding/loading"),
      import("@/app/(dashboard)/admin/loading"),
      import("@/app/(dashboard)/shop/loading"),
      import("@/app/(dashboard)/premium/loading"),
      import("@/app/(dashboard)/premium/checkout/loading"),
      import("@/app/(dashboard)/premium/privacy/loading"),
      import("@/app/(dashboard)/premium/terms/loading"),
      import("@/app/privacy/loading"),
      import("@/app/terms/loading"),
      import("@/app/(dashboard)/community/loading"),
      import("@/app/(dashboard)/community/friends/loading"),
      import("@/app/(dashboard)/community/groups/loading"),
      import("@/app/(dashboard)/community/leaderboard/loading"),
      import("@/app/(dashboard)/dashboard/loading"),
      import("@/app/(dashboard)/profile/loading"),
      import("@/app/(dashboard)/profile/achievements/loading"),
      import("@/app/(dashboard)/settings/loading"),
      import("@/app/(dashboard)/analytics/loading"),
      import("@/app/(dashboard)/roadmap/loading"),
      import("@/app/(dashboard)/study/loading"),
      import("@/app/(dashboard)/review/loading"),
      import("@/app/(dashboard)/vocabulary/[id]/loading"),
      import("@/app/(dashboard)/vocabulary/result/loading"),
      import("@/app/(dashboard)/study/grammar/loading"),
      import("@/app/(dashboard)/study/grammar/[id]/loading"),
      import("@/app/(dashboard)/study/reading/loading"),
      import("@/app/(dashboard)/study/reading/[id]/loading"),
      import("@/app/(dashboard)/ai/loading"),
      import("@/app/(dashboard)/ai/conversation/loading"),
      import("@/app/(dashboard)/ai/conversation/result/loading"),
      import("@/shared/components/feedback/LoadingSpinner"),
      import("@/features/listening/components/LoadingSkeletons"),
      import("@/features/shadowing/components/LoadingSkeletons"),
      import("@/features/reading/components/skeletons/ReadingStudioWorkspaceSkeleton"),
      import("@/features/community/components/skeletons/LeaderboardAsideSkeleton"),
      import("@/features/exam-prep/components/ExamPrepSkeleton"),
    ]);

    const games = render(<GamesLoading />);
    expect(games.container.querySelector("dl.grid-cols-2.sm\\:grid-cols-4")).toBeTruthy();
    expect(games.container.querySelector(".bg-surface-input")).toBeTruthy();
    assertCleanShimmers(games.container, "GamesLoading");
    games.unmount();

    const shop = render(<ShopLoading />);
    expect(shop.container.innerHTML).toContain("2xl:max-w-[1760px]");
    expect(shop.container.querySelector(".h-8.w-56")).toBeNull();
    assertCleanShimmers(shop.container, "ShopLoading");
    shop.unmount();

    const myvocab = render(<MyVocabLoadingPage />);
    expect(myvocab.container.querySelector(".bg-surface-input")).toBeTruthy();
    assertCleanShimmers(myvocab.container, "MyVocabLoading");
    myvocab.unmount();

    for (const [label, node] of [
      ["CommunityLoading", <CommunityLoading key="comm" />],
      ["FriendsLoading", <FriendsLoading key="fr" />],
      ["GroupsLoading", <GroupsLoading key="grp" />],
      ["LeaderboardLoading", <LeaderboardLoading key="lb" />],
    ] as const) {
      const rendered = render(node);
      expect(rendered.container.querySelector(".bg-navbar.sticky.lg\\:hidden")).toBeTruthy();
      assertCleanShimmers(rendered.container, label);
      rendered.unmount();
    }

    for (const [label, node] of [
      ["PvpLoading", <PvpLoading key="pvp" />],
      ["RoomsLoading", <RoomsLoading key="rooms" />],
      ["OnboardingLoading", <OnboardingLoading key="onb" />],
      ["AdminLoading", <AdminLoading key="adm" />],
      ["PremiumLoading", <PremiumLoading key="prem" />],
      ["PremiumCheckoutLoading", <PremiumCheckoutLoading key="pchk" />],
      ["PremiumPrivacyLoading", <PremiumPrivacyLoading key="ppriv" />],
      ["PremiumTermsLoading", <PremiumTermsLoading key="pterm" />],
      ["PrivacyLoading", <PrivacyLoading key="priv" />],
      ["TermsLoading", <TermsLoading key="terms" />],
      ["DashboardLoading", <DashboardLoading key="dash" />],
      ["ProfileLoading", <ProfileLoading key="prof" />],
      ["AchievementsLoading", <AchievementsLoading key="ach" />],
      ["SettingsLoading", <SettingsLoading key="set" />],
      ["AnalyticsLoading", <AnalyticsLoading key="ana" />],
      ["RoadmapLoading", <RoadmapLoading key="road" />],
      ["StudyLoading", <StudyLoading key="study" />],
      ["ReviewLoading", <ReviewLoading key="rev" />],
      ["VocabDetailLoading", <VocabDetailLoading key="vd" />],
      ["VocabularyResultLoading", <VocabularyResultLoading key="vres" />],
      ["GrammarLoading", <GrammarLoading key="gram" />],
      ["GrammarDetailLoading", <GrammarDetailLoading key="gramd" />],
      ["ReadingLoading", <ReadingLoading key="read" />],
      ["ReadingPracticeLoading", <ReadingPracticeLoading key="readp" />],
      ["AiHubLoading", <AiHubLoading key="ai" />],
      ["AiConvLoading", <AiConvLoading key="aic" />],
      ["AiResultLoading", <AiResultLoading key="air" />],
      ["LoadingSpinner", <LoadingSpinner key="spin" />],
      ["DictationWorkspaceLoadingSkeleton", <DictationWorkspaceLoadingSkeleton key="dict" />],
      ["ShadowingSentenceLoadingSkeleton", <ShadowingSentenceLoadingSkeleton key="shad" />],
      ["ReadingDictionarySkeleton", <ReadingDictionarySkeleton key="rdict" />],
      ["LeaderboardAsideSkeleton", <LeaderboardAsideSkeleton key="lba" />],
      ["ExamWorkspaceSpeaking", <ExamPrepSkeleton key="exsp" mode="WORKSPACE" skill="SPEAKING" />],
      ["ExamWorkspaceWriting", <ExamPrepSkeleton key="exwr" mode="WORKSPACE" skill="WRITING" />],
      ["ExamResultSkeleton", <ExamPrepSkeleton key="exres" mode="REPORT" />],
    ] as const) {
      const rendered = render(node);
      assertCleanShimmers(rendered.container, label);
      rendered.unmount();
    }
  });
});
