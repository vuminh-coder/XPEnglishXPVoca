// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("framer-motion", () => ({
  MotionConfig: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        const Comp = ({
          children,
          ...rest
        }: {
          children?: React.ReactNode;
          [k: string]: unknown;
        }) => {
          const {
            initial,
            animate,
            exit,
            transition,
            whileTap,
            whileHover,
            layoutId,
            ...domProps
          } = rest;
          void initial;
          void animate;
          void exit;
          void transition;
          void whileTap;
          void whileHover;
          void layoutId;
          return React.createElement(prop, domProps, children);
        };
        return Comp;
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("next/dynamic", () => ({
  default: () => () => null,
}));

vi.mock("@/stores/authStore", () => ({
  useAuthStore: (selector?: (s: { checkSession: () => void }) => unknown) => {
    const state = { checkSession: vi.fn() };
    return selector ? selector(state) : state;
  },
}));

import { auditAllThemes } from "../../scripts/check-contrast.mjs";
import { THEME_INIT_SCRIPT } from "@/shared/utils/themeInitScript";
import ClientAuthWrapper from "@/shared/components/providers/ClientAuthWrapper";
import {
  DEFAULT_THEME_PREFERENCE,
  THEME_MODES,
  THEME_PALETTES,
  THEME_STORAGE_KEY,
  applyThemePreferenceToDocument,
  parseThemePreference,
  readAndMigrateThemePreference,
  resolveThemeAttributes,
  serializeThemePreference,
  useUiStore,
} from "@/stores/uiStore";
import {
  ThemeMenuSublist,
  ThemePopoverButton,
  ThemeVisualCardsGrid,
} from "@/shared/components/feedback/ThemeSelector";
import ThemeToggle from "@/shared/components/feedback/ThemeToggle";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function createMatchMediaController(initialDark = false, reducedMotion = false) {
  let darkMatches = initialDark;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mqlDark = {
    media: "(prefers-color-scheme: dark)",
    get matches() {
      return darkMatches;
    },
    onchange: null,
    addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.add(cb);
    },
    removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.delete(cb);
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  };

  const mqlReduced = {
    media: "(prefers-reduced-motion: reduce)",
    matches: reducedMotion,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  };

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn((query: string) =>
      query.includes("prefers-reduced-motion") ? mqlReduced : mqlDark
    ),
  });

  return {
    setDarkOS(nextDark: boolean) {
      darkMatches = nextDark;
      const evt = {
        matches: nextDark,
        media: "(prefers-color-scheme: dark)",
      } as MediaQueryListEvent;
      listeners.forEach((cb) => cb(evt));
    },
  };
}

describe("2-Layer Multi-Palette Theme System (Mode x Palette)", () => {
  beforeEach(() => {
    cleanup();
    const memStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });
    createMatchMediaController(false, false);

    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-theme-id");
    document.documentElement.removeAttribute("data-palette");
    document.documentElement.classList.remove("theme-switching");
    document.documentElement.style.colorScheme = "";

    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"][data-xp-theme-color]'
    );
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      meta.setAttribute("data-xp-theme-color", "true");
      document.head.appendChild(meta);
    }

    useUiStore.setState({
      mode: DEFAULT_THEME_PREFERENCE.mode,
      palette: DEFAULT_THEME_PREFERENCE.palette,
      resolvedTheme: "light",
      theme: "system",
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("passes WCAG contrast (>=4.5:1 text, >=3:1 UI) and hue/ΔE separation across all 8 theme combinations", () => {
    const report = auditAllThemes();
    expect(report.hasFailures).toBe(false);
    expect(report.contrastResults.length).toBeGreaterThanOrEqual(260);
    const pairChecks = report.distanceResults.filter((row) =>
      row.combo.endsWith(":PAIR_CHECK")
    );
    expect(pairChecks).toHaveLength(2);
    for (const pairCheck of pairChecks) {
      expect(pairCheck.purpleBlueHue ?? 0).toBeGreaterThanOrEqual(35);
      expect(pairCheck.pinkDangerHue ?? 0).toBeGreaterThanOrEqual(30);
      expect(pairCheck.pinkDangerDeltaE ?? 0).toBeGreaterThanOrEqual(30);
    }
  });

  it("defines 3 modes and 4 palettes with default { mode: 'system', palette: 'blue' } and exact legacy migration", () => {
    expect(DEFAULT_THEME_PREFERENCE).toEqual({ mode: "system", palette: "blue" });
    expect(THEME_MODES.map((m) => m.id)).toEqual(["light", "dark", "system"]);
    expect(THEME_PALETTES.map((p) => p.id)).toEqual([
      "blue",
      "purple",
      "pink",
      "neutral",
    ]);

    const legacyCases: Array<[string, { mode: string; palette: string }]> = [
      ["blue-light", { mode: "light", palette: "blue" }],
      ["blue-dark", { mode: "dark", palette: "blue" }],
      ["purple-light", { mode: "light", palette: "purple" }],
      ["purple-dark", { mode: "dark", palette: "purple" }],
      ["pink-light", { mode: "light", palette: "pink" }],
      ["pink-dark", { mode: "dark", palette: "pink" }],
      ["light", { mode: "light", palette: "neutral" }],
      ["dark", { mode: "dark", palette: "neutral" }],
      ["system", { mode: "system", palette: "blue" }],
    ];

    for (const [legacyKey, expected] of legacyCases) {
      expect(parseThemePreference(legacyKey)).toEqual(expected);
      localStorage.setItem(THEME_STORAGE_KEY, legacyKey);
      expect(readAndMigrateThemePreference()).toEqual(expected);
      expect(JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "{}")).toEqual(
        expected
      );
    }

    // Malformed / invalid values fall back cleanly and persist canonical default
    localStorage.setItem(THEME_STORAGE_KEY, "{broken-json");
    expect(readAndMigrateThemePreference()).toEqual({
      mode: "system",
      palette: "blue",
    });
    expect(JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "{}")).toEqual({
      mode: "system",
      palette: "blue",
    });

    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ mode: "dark", palette: "sage-invalid" })
    );
    expect(readAndMigrateThemePreference()).toEqual({
      mode: "system",
      palette: "blue",
    });

    // Blocked localStorage falls back safely without throwing
    const getItemSpy = vi
      .spyOn(window.localStorage, "getItem")
      .mockImplementation(() => {
        throw new Error("SecurityError");
      });
    expect(() => readAndMigrateThemePreference()).not.toThrow();
    expect(readAndMigrateThemePreference()).toEqual({
      mode: "system",
      palette: "blue",
    });
    getItemSpy.mockRestore();
  });

  it("executes pre-hydration THEME_INIT_SCRIPT cleanly across 8 storage/OS/error scenarios", () => {
    const runInitScript = () => {
      new Function(THEME_INIT_SCRIPT)();
    };

    // 1. Empty storage + Light OS -> light + blue
    createMatchMediaController(false, false);
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("blue");

    // 2. Empty storage + Dark OS -> dark + blue
    createMatchMediaController(true, false);
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("blue");

    // 3. Canonical JSON {"mode":"dark","palette":"purple"}
    localStorage.setItem(
      THEME_STORAGE_KEY,
      serializeThemePreference({ mode: "dark", palette: "purple" })
    );
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("purple");
    expect(
      document
        .querySelector('meta[name="theme-color"][data-xp-theme-color]')
        ?.getAttribute("content")
    ).toBe("#100e1b");

    // 4. Legacy string 'pink-dark'
    localStorage.setItem(THEME_STORAGE_KEY, "pink-dark");
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("pink");

    // 5. Legacy string 'light' -> light + neutral
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("neutral");

    // 6. Malformed JSON falls back to default (dark OS -> dark + blue)
    localStorage.setItem(THEME_STORAGE_KEY, "{not-json");
    createMatchMediaController(true, false);
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("blue");

    // 7. Missing matchMedia with mode: 'system' -> light fallback
    localStorage.removeItem(THEME_STORAGE_KEY);
    Object.defineProperty(window, "matchMedia", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    runInitScript();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("blue");

    // 8. Throwing localStorage.getItem -> safe light + blue fallback
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("Blocked storage");
    });
    expect(() => runInitScript()).not.toThrow();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("blue");
  });

  it("tracks OS prefers-color-scheme changes in real time and syncs across browser tabs via storage event", () => {
    const mm = createMatchMediaController(false, false);
    localStorage.setItem(
      THEME_STORAGE_KEY,
      serializeThemePreference({ mode: "system", palette: "purple" })
    );

    render(
      <ClientAuthWrapper>
        <div>App Child</div>
      </ClientAuthWrapper>
    );

    expect(useUiStore.getState().mode).toBe("system");
    expect(useUiStore.getState().palette).toBe("purple");
    expect(useUiStore.getState().resolvedTheme).toBe("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("purple");

    // OS switches to dark while user follows system
    act(() => {
      mm.setDarkOS(true);
    });
    expect(useUiStore.getState().resolvedTheme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("purple");

    // Another tab updates localStorage -> syncs store & DOM immediately
    act(() => {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        serializeThemePreference({ mode: "light", palette: "pink" })
      );
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: serializeThemePreference({ mode: "light", palette: "pink" }),
        })
      );
    });
    expect(useUiStore.getState().mode).toBe("light");
    expect(useUiStore.getState().palette).toBe("pink");
    expect(useUiStore.getState().resolvedTheme).toBe("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-palette")).toBe("pink");
  });

  it("toggleTheme flips light <-> dark while preserving active palette and toggles .theme-switching class", async () => {
    vi.useFakeTimers();
    try {
      useUiStore.getState().setThemePreference({ mode: "light", palette: "pink" });
      expect(document.documentElement.classList.contains("theme-switching")).toBe(true);
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
      expect(document.documentElement.getAttribute("data-palette")).toBe("pink");

      vi.advanceTimersByTime(100);
      expect(document.documentElement.classList.contains("theme-switching")).toBe(false);

      useUiStore.getState().toggleTheme();
      expect(useUiStore.getState().mode).toBe("dark");
      expect(useUiStore.getState().palette).toBe("pink");
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
      expect(document.documentElement.getAttribute("data-palette")).toBe("pink");

      const resolvedAttrs = resolveThemeAttributes(
        JSON.stringify({ mode: "dark", palette: "neutral" })
      );
      expect(resolvedAttrs).toEqual({
        themeId: "dark",
        mode: "dark",
        palette: "neutral",
        themeColor: "#111318",
      });

      applyThemePreferenceToDocument({ mode: "light", palette: "blue" });
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
      expect(document.documentElement.getAttribute("data-palette")).toBe("blue");
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders accessible Mode + Palette selectors across Sidebar/Header menu, Settings cards, Landing bar, and ThemeToggle", () => {
    // 1. ThemeMenuSublist
    const { unmount: unmountMenu } = render(<ThemeMenuSublist compact />);
    fireEvent.click(screen.getByRole("radio", { name: "Tím" }));
    expect(useUiStore.getState().palette).toBe("purple");
    fireEvent.click(screen.getByRole("radio", { name: "Tối" }));
    expect(useUiStore.getState().mode).toBe("dark");
    expect(useUiStore.getState().palette).toBe("purple");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("purple");
    unmountMenu();

    // 2. ThemeVisualCardsGrid (/settings)
    const { unmount: unmountGrid } = render(<ThemeVisualCardsGrid />);
    fireEvent.click(screen.getByRole("radio", { name: "Theo thiết bị" }));
    expect(useUiStore.getState().mode).toBe("system");
    fireEvent.click(screen.getByRole("radio", { name: "Hồng" }));
    expect(useUiStore.getState().palette).toBe("pink");
    expect(document.documentElement.getAttribute("data-palette")).toBe("pink");
    unmountGrid();

    // 3. ThemePopoverButton (Landing /)
    const { unmount: unmountPopover } = render(
      <ThemePopoverButton size="sm" variant="surface" />
    );
    fireEvent.click(screen.getByRole("radio", { name: "Chế độ Sáng" }));
    expect(useUiStore.getState().mode).toBe("light");
    expect(useUiStore.getState().palette).toBe("pink");
    fireEvent.click(screen.getByRole("button", { name: /Màu chủ đạo/i }));
    fireEvent.click(screen.getByRole("radio", { name: "Trung tính" }));
    expect(useUiStore.getState().palette).toBe("neutral");
    unmountPopover();

    // 4. ThemeToggle quick button
    render(<ThemeToggle />);
    const toggleBtn = screen.getByRole("button", {
      name: "Chuyển sang chế độ tối",
    });
    fireEvent.click(toggleBtn);
    expect(useUiStore.getState().resolvedTheme).toBe("dark");
    expect(useUiStore.getState().palette).toBe("neutral");
    expect(
      screen.getByRole("button", { name: "Chuyển sang chế độ sáng" })
    ).toBeInTheDocument();
  });

  it("contains zero hardcoded hex or fixed Tailwind color utilities in scoped theme UI components", () => {
    const rawColorPattern =
      /#[0-9a-fA-F]{3,8}\b|\b(?:bg|text|border|ring|fill|stroke|from|via|to)-(?:(?:slate|gray|zinc|neutral|stone|red|rose|pink|fuchsia|purple|violet|indigo|blue|sky|cyan|teal|emerald|green|lime|yellow|amber|orange)-\d+|white|black)\b/;

    const scopedFiles = [
      "app/page.tsx",
      "app/(dashboard)/dashboard/page.tsx",
      "app/(dashboard)/profile/page.tsx",
      "app/(dashboard)/profile/achievements/page.tsx",
      "app/(dashboard)/settings/page.tsx",
      "features/profile/components/shared/ProfileWorkspaceHeader.tsx",
      "features/profile/components/shared/AvatarEmblemIcon.tsx",
      "features/profile/components/hero/ProfileHeroCard.tsx",
      "features/profile/components/metrics/ProfileMetricsBar.tsx",
      "features/profile/components/skills/ProfileSkillBreakdown.tsx",
      "features/profile/components/achievements/ProfileAchievementsSection.tsx",
      "features/profile/components/inventory/ProfileInventorySection.tsx",
      "features/profile/components/progression/ProfileTitleProgression.tsx",
      "features/profile/components/settings/ProfileEditDrawer.tsx",
      "shared/components/layout/nav-tabs/ProfileSuiteNavTabs.tsx",
      "app/(dashboard)/ai/conversation/page.tsx",
      "app/(dashboard)/ai/conversation/result/page.tsx",
      "shared/components/layout/Sidebar.tsx",
      "shared/components/layout/AppTopHeader.tsx",
      "shared/components/feedback/ThemeSelector.tsx",
      "shared/components/feedback/ThemeToggle.tsx",
      "shared/components/ui/Toast.tsx",
      "shared/components/ui/TTSSettingsModal.tsx",
      "shared/components/feedback/UserAvatar.tsx",
      "features/landing/components/LandingShowcaseDeck.tsx",
      "features/landing/components/HeroQuickStudyCard.tsx",
      "features/dashboard/components/DashboardSkillChartCard.tsx",
      "features/dashboard/components/DashboardAiTutorWidget.tsx",
      "features/dashboard/components/DashboardDailyQuestsCard.tsx",
      "features/dashboard/components/DashboardLeaderboardCard.tsx",
      "features/dashboard/components/DashboardMissionDeck.tsx",
      "features/dashboard/components/DashboardStreakStudio.tsx",
      "features/ai/conversation/components/AiConversationChatStream.tsx",
      "features/ai/conversation/components/AiConversationHistoryDrawer.tsx",
      "features/ai/conversation/components/AiConversationInputDock.tsx",
      "features/ai/conversation/components/AiConversationInspectorDock.tsx",
      "features/ai/conversation/components/AiConversationScoreCard.tsx",
      "features/ai/conversation/components/AiConversationShareModal.tsx",
      "features/ai/conversation/components/AiConversationTopBar.tsx",
      "features/ai/conversation/components/AiConversationTopicPicker.tsx",
      "features/ai/conversation/components/WordLookupModal.tsx",
      "features/ai/conversation/data/aiTopics.ts",
      "features/ai/conversation/utils/evaluation.ts",
      "features/listening/components/DictationWorkspace.tsx",
      "features/listening/components/EditorialMediaCatalog.tsx",
      "features/listening/components/InteractiveTranscriptSidebar.tsx",
      "features/listening/components/ListeningModals.tsx",
      "features/listening/components/ListeningSpeakingPageContent.tsx",
      "features/listening/components/LoadingSkeletons.tsx",
      "features/listening/components/ShadowingInteractionDeck.tsx",
      "features/listening/components/StudioHelperPanels.tsx",
      "features/listening/components/StudioMobileTabBar.tsx",
      "features/listening/components/StudioSentenceMetaBar.tsx",
      "features/listening/components/StudioSentenceToolbar.tsx",
      "features/listening/components/StudioTimerBadge.tsx",
      "features/listening/components/StudioTopHeader.tsx",
      "features/listening/components/StudioWaveformCard.tsx",
      "features/listening/components/StudioWordDictionarySection.tsx",
      "features/listening/components/StudyAmbienceDock.tsx",
      "features/listening/components/UnifiedCompletionScreen.tsx",
      "features/listening/components/UnifiedListeningSpeakingHub.tsx",
      "features/listening/components/UnifiedListeningSpeakingStudio.tsx",
      "features/listening/components/VideoCatalogBrowseView.tsx",
      "features/listening/components/VideoCategoryIcon.tsx",
      "features/listening/components/VideoCinemaFrame.tsx",
      "features/listening/components/VideoComprehensionQuizModal.tsx",
      "features/listening/components/VideoComprehensionStudioView.tsx",
      "features/shadowing/components/ShadowingActionDeck.tsx",
      "features/shadowing/components/ShadowingEvaluationStrip.tsx",
      "features/shadowing/components/LoadingSkeletons.tsx",
      "features/myvideo/components/modals/SubtitleExportModal.tsx",
      "app/(dashboard)/study/reading/page.tsx",
      "app/(dashboard)/study/reading/[id]/page.tsx",
      "features/reading/components/LoadingSkeletons.tsx",
      "features/reading/components/ReadingCatalogView.tsx",
      "features/reading/components/ReadingPracticeStudio.tsx",
      "app/(dashboard)/vocabulary/layout.tsx",
      "app/(dashboard)/vocabulary/loading.tsx",
      "app/(dashboard)/vocabulary/page.tsx",
      "app/(dashboard)/vocabulary/VocabularyThemesClientList.tsx",
      "app/(dashboard)/vocabulary/[id]/layout.tsx",
      "app/(dashboard)/vocabulary/[id]/page.tsx",
      "app/(dashboard)/vocabulary/[id]/loading.tsx",
      "app/(dashboard)/myvocab/layout.tsx",
      "app/(dashboard)/myvocab/loading.tsx",
      "app/(dashboard)/myvocab/page.tsx",
      "app/(dashboard)/review/layout.tsx",
      "app/(dashboard)/review/loading.tsx",
      "app/(dashboard)/review/page.tsx",
      "features/vocabulary/components/shared/ThemeCardItem.tsx",
      "features/vocabulary/components/shared/VocabCardItem.tsx",
      "features/vocabulary/components/theme-detail/AiCoachPane.tsx",
      "features/vocabulary/components/theme-detail/FlashcardStudioPane.tsx",
      "features/vocabulary/components/theme-detail/QuizArenaPane.tsx",
      "features/vocabulary/components/theme-detail/ThemeDetailHeaderBanner.tsx",
      "features/vocabulary/components/theme-detail/VocabularyListPane.tsx",
      "features/vocabulary/utils/themeSemanticIcons.tsx",
      "features/review/components/ReviewSkeleton.tsx",
      "features/review/components/ReviewWorkspace.tsx",
      "app/(dashboard)/roadmap/page.tsx",
      "app/(dashboard)/roadmap/loading.tsx",
      "features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx",
      "features/roadmap/components/ziczac/ZiczacUnitHeader.tsx",
      "features/roadmap/components/ziczac/ZiczacStepNode.tsx",
      "features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint.tsx",
      "app/(dashboard)/community/page.tsx",
      "app/(dashboard)/community/loading.tsx",
      "app/(dashboard)/community/error.tsx",
      "app/(dashboard)/community/layout.tsx",
      "app/(dashboard)/community/friends/page.tsx",
      "app/(dashboard)/community/friends/loading.tsx",
      "app/(dashboard)/community/friends/layout.tsx",
      "app/(dashboard)/community/groups/page.tsx",
      "app/(dashboard)/community/groups/loading.tsx",
      "app/(dashboard)/community/groups/layout.tsx",
      "app/(dashboard)/community/leaderboard/page.tsx",
      "app/(dashboard)/community/leaderboard/loading.tsx",
      "app/(dashboard)/community/leaderboard/layout.tsx",
      "features/community/components/CommunityHub.tsx",
      "features/community/components/CommunitySkeletonParts.tsx",
      "features/community/components/shared/CommunityWorkspaceHeader.tsx",
      "features/community/components/feed/CommunityFeedView.tsx",
      "features/community/components/feed/CommunitySidebar.tsx",
      "features/community/components/feed/CreatePostBox.tsx",
      "features/community/components/feed/FeedCategoryFilter.tsx",
      "features/community/components/feed/PostCard.tsx",
      "features/community/components/friends/ActiveFriendsList.tsx",
      "features/community/components/friends/CommunityFriendsView.tsx",
      "features/community/components/friends/FriendSearchBar.tsx",
      "features/community/components/friends/FriendsSubTabNav.tsx",
      "features/community/components/friends/FriendSuggestionsList.tsx",
      "features/community/components/friends/PendingRequestsList.tsx",
      "features/community/components/friends/StudyBuddyCardWidget.tsx",
      "features/community/components/groups/CommunityGroupsView.tsx",
      "features/community/components/groups/GroupCardItem.tsx",
      "features/community/components/groups/GroupCreatorPerkWidget.tsx",
      "features/community/components/groups/GroupDetailModal.tsx",
      "features/community/components/groups/GroupFilterNav.tsx",
      "features/community/components/groups/GroupListGrid.tsx",
      "features/community/components/groups/MyJoinedGroupsWidget.tsx",
      "features/community/components/leaderboard/CommunityLeaderboardView.tsx",
      "features/community/components/leaderboard/LeaderboardPeriodFilter.tsx",
      "features/community/components/leaderboard/LeaderboardPodiumTop3.tsx",
      "features/community/components/leaderboard/LeaderboardRanksTable.tsx",
      "features/community/components/leaderboard/LeaderboardUserStatusWidget.tsx",
      "features/community/components/leaderboard/LeaderboardWeeklyRewardsWidget.tsx",
      "features/community/components/leaderboard/SeasonRankCard.tsx",
      "app/(dashboard)/study/exam-prep/layout.tsx",
      "app/(dashboard)/study/exam-prep/loading.tsx",
      "app/(dashboard)/study/exam-prep/page.tsx",
      "app/(dashboard)/study/exam-prep/result/layout.tsx",
      "app/(dashboard)/study/exam-prep/result/loading.tsx",
      "app/(dashboard)/study/exam-prep/result/page.tsx",
      "features/exam-prep/components/ExamPrepSkeleton.tsx",
      "features/exam-prep/components/FormattedExplanation.tsx",
      "features/exam-prep/components/ListeningWorkspace.tsx",
      "features/exam-prep/components/ReadingWorkspace.tsx",
      "features/exam-prep/components/SpeakingStudioWorkspace.tsx",
      "features/exam-prep/components/WritingStudioWorkspace.tsx",
      "features/exam-prep/components/hub/ExamConfiguratorBanner.tsx",
      "features/exam-prep/components/hub/ExamFilterToolbar.tsx",
      "features/exam-prep/components/hub/ExamPaperCard.tsx",
      "features/exam-prep/components/hub/ExamPaperCover.tsx",
      "features/exam-prep/components/result/ResultAiDiagnosticTab.tsx",
      "features/exam-prep/components/result/ResultMicroHeroBar.tsx",
      "features/exam-prep/components/result/ResultQuestionReviewTab.tsx",
      "features/exam-prep/components/result/ResultScoreOverviewTab.tsx",
      "features/exam-prep/components/shared/ExamSubmitConfirmModal.tsx",
      "features/exam-prep/components/workspace/ExamAnswerSheet.tsx",
      "features/exam-prep/components/workspace/ExamMobileThumbBar.tsx",
      "features/exam-prep/components/workspace/ExamQuestionWorkspace.tsx",
      "features/exam-prep/components/workspace/ExamWorkspaceTopBar.tsx",
      "app/(dashboard)/study/grammar/page.tsx",
      "app/(dashboard)/study/grammar/loading.tsx",
      "app/(dashboard)/study/grammar/[id]/page.tsx",
      "app/(dashboard)/study/grammar/[id]/loading.tsx",
      "features/grammar/components/GrammarTopicIcon.tsx",
      "features/grammar/components/catalog/GrammarStudioToolbar.tsx",
      "features/grammar/components/catalog/GrammarTopicCard.tsx",
      "features/grammar/components/catalog/GrammarTopicGrid.tsx",
      "features/grammar/components/detail/GrammarAiCompanion.tsx",
      "features/grammar/components/detail/GrammarPracticeStudio.tsx",
      "features/grammar/components/detail/GrammarQuizCard.tsx",
      "features/grammar/components/detail/GrammarResultReview.tsx",
      "features/grammar/components/detail/GrammarTheoryStudio.tsx",
      "features/grammar/components/detail/GrammarTopicHero.tsx",
      "app/(dashboard)/study/practice/page.tsx",
      "app/(dashboard)/study/practice/loading.tsx",
      "app/(dashboard)/study/word-link/WordLinkClient.tsx",
      "app/(dashboard)/study/sentence-builder/SentenceBuilderClient.tsx",
      "app/(dashboard)/study/match/MatchPairsClient.tsx",
      "features/practice/components/PracticeBottomBar.tsx",
      "features/practice/components/PracticeCompanionSpeech.tsx",
      "features/practice/components/PracticeFlashcardArena.tsx",
      "features/practice/components/PracticeQuizArena.tsx",
      "features/practice/components/PracticeScoreCard.tsx",
      "features/practice/components/PracticeSkeletons.tsx",
      "features/practice/components/PracticeSpeakingArena.tsx",
      "features/practice/components/PracticeSubModeBar.tsx",
      "features/practice/components/PracticeWritingArena.tsx",
      "features/practice/components/UnifiedVocabSentenceStudio.tsx",
      "features/practice/components/VocabSentenceCatalogHub.tsx",
      "app/(dashboard)/study/games/layout.tsx",
      "app/(dashboard)/study/games/loading.tsx",
      "app/(dashboard)/study/games/page.tsx",
      "app/(dashboard)/study/pvp/layout.tsx",
      "app/(dashboard)/study/pvp/loading.tsx",
      "app/(dashboard)/study/pvp/page.tsx",
      "app/(dashboard)/study/rooms/layout.tsx",
      "app/(dashboard)/study/rooms/loading.tsx",
      "app/(dashboard)/study/rooms/page.tsx",
      "features/games/components/audio/AudioEarGame.tsx",
      "features/games/components/blitz/SpeedBlitzGame.tsx",
      "features/games/components/catalog/GameCatalogGrid.tsx",
      "features/games/components/hero/GameHeroBanner.tsx",
      "features/games/components/memory/MemoryMatchGame.tsx",
      "features/games/components/picture/PictureWordGame.tsx",
      "features/games/components/scramble/WordScrambleGame.tsx",
      "features/games/components/sentence/SentenceBuilderGame.tsx",
      "features/games/components/shared/ConfettiEffect.tsx",
      "features/games/components/shared/GameDeckSelector.tsx",
      "features/games/components/shared/GameResultScreen.tsx",
      "features/games/components/wordle/WordleEnglishGame.tsx",
      "features/games/components/wordlink/WordLinkGame.tsx",
      "features/games/data/characterRoster.ts",
      "features/pvp/components/PvPArena.tsx",
      "features/pvp/components/PvPLobby.tsx",
      "features/pvp/components/PvPMatchmaking.tsx",
      "features/pvp/components/PvPResults.tsx",
      "features/study-rooms/components/VoiceControlPanel.tsx",
      "app/(dashboard)/myvideo/layout.tsx",
      "app/(dashboard)/myvideo/loading.tsx",
      "app/(dashboard)/myvideo/page.tsx",
      "features/myvideo/components/InteractiveStudyDock.tsx",
      "features/myvideo/components/VideoLibraryGrid.tsx",
      "features/myvideo/components/VideoPlayerStudio.tsx",
      "features/myvideo/components/YouTubeImportDeck.tsx",
      "features/myvideo/components/modals/SrtImportModal.tsx",
      "features/myvideo/components/modals/XpSubExtractorModal.tsx",
      "features/myvideo/components/shared/WordLookupCard.tsx",
      "features/myvideo/components/study-dock/DictationTabPane.tsx",
      "features/myvideo/components/study-dock/StudySetTabPane.tsx",
      "features/myvideo/components/study-dock/SubtitlesTabPane.tsx",
    ];

    const violations: string[] = [];
    for (const relPath of scopedFiles) {
      const absPath = path.join(process.cwd(), relPath);
      const lines = fs.readFileSync(absPath, "utf8").split(/\r?\n/);
      lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("{/*")) return;
        if (rawColorPattern.test(line)) {
          violations.push(`${relPath}:${index + 1}: ${trimmed}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
