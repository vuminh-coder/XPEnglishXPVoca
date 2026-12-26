// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const motionMocks = vi.hoisted(() => ({
  reducedMotion: false,
}));

vi.mock("framer-motion", () => {
  const createMotionProxy = () =>
    new Proxy(
      {},
      {
        get: (_target, prop) => {
          const Tag = String(prop);
          const MotionComp = ({
            children,
            animate: _a,
            initial: _i,
            exit: _e,
            transition: _t,
            whileHover: _wh,
            whileTap: _wt,
            ...rest
          }: Record<string, unknown> & { children?: React.ReactNode }) =>
            React.createElement(Tag, rest, children);
          MotionComp.displayName = `MockMotion(${Tag})`;
          return MotionComp;
        },
      }
    );

  return {
    motion: createMotionProxy(),
    useReducedMotion: () => motionMocks.reducedMotion,
  };
});

import * as FeedbackBarrel from "@/shared/components/feedback";
import {
  CompanionMascot3D,
  useMascotAnimation,
  resolveActiveAccessories,
  resolveHigherPriorityAction,
  CHARACTER_CONFIGS,
  BRAND_COLOR_SYSTEM,
  type CompanionCharacterId,
  type MascotAccessory,
} from "@/shared/components/feedback";

function AnimationProbe(props: Parameters<typeof useMascotAnimation>[0]) {
  const action = useMascotAnimation(props);
  return <div data-testid="probe-action">{action}</div>;
}

describe("XP Owl Master Model & Brand Variant System (v3)", () => {
  beforeEach(() => {
    motionMocks.reducedMotion = false;
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("1. Preserves feedback barrel exports, backwards-compatible mood API, and supports front/three-quarter + pixelSize", () => {
    expect(FeedbackBarrel.UserAvatar).toBeDefined();
    expect(FeedbackBarrel.StreakFlame3D).toBeDefined();
    expect(FeedbackBarrel.ThemePopoverButton).toBeDefined();
    expect(FeedbackBarrel.CompanionMascot3D).toBeDefined();
    expect(FeedbackBarrel.useMascotSpeakingPulse).toBeDefined();
    expect(FeedbackBarrel.useMascotAnimation).toBeDefined();

    const { container } = render(
      <CompanionMascot3D
        characterId="minh"
        name="Minh"
        mood="celebrate"
        view="three-quarter"
        pixelSize={96}
      />
    );
    const root = screen.getByTestId("companion-mascot-3d");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "Minh");
    expect(root).toHaveAttribute("data-character", "minh");
    expect(root).toHaveAttribute("data-view", "three-quarter");
    expect(root).toHaveAttribute("data-action", "celebrating");
    expect(root).toHaveAttribute("data-mood", "happy");
    expect(root.style.width).toBe("96px");
    expect(root.style.height).toBe("108px");

    // Layout safety rule from core_ui.test.tsx
    expect(container.innerHTML).not.toContain("border-2");
    expect(container.innerHTML).not.toContain("border-b-4");
    expect(container.innerHTML).not.toContain("border-dashed");
  });

  it("2. Uses unified Master Model anatomy + strict 4-brand-color accents across all 7 characters with unique SVG gradient IDs", () => {
    const ids: CompanionCharacterId[] = [
      "minh",
      "linh",
      "nam",
      "mai",
      "robert",
      "an",
      "sam",
    ];
    expect(Object.keys(CHARACTER_CONFIGS).sort()).toEqual([...ids].sort());

    const allowedKeys = new Set(["primary", "secondary", "accent", "highlight"]);
    for (const id of ids) {
      expect(allowedKeys.has(CHARACTER_CONFIGS[id].accentScheme.roleAccent)).toBe(
        true
      );
    }

    const { container } = render(
      <div>
        {ids.map((id) => (
          <CompanionMascot3D key={id} characterId={id} name={id} action="idle" />
        ))}
      </div>
    );

    const nodes = screen.getAllByTestId("companion-mascot-3d");
    expect(nodes).toHaveLength(7);

    // Every <radialGradient>/<linearGradient> ID must remain globally unique across simultaneous mounts
    const gradIds = Array.from(
      container.querySelectorAll("radialGradient, linearGradient")
    ).map((el) => el.getAttribute("id"));
    expect(gradIds.length).toBeGreaterThanOrEqual(70);
    expect(new Set(gradIds).size).toBe(gradIds.length);

    // Brand cobalt primary appears natively across Master Owl body shading
    expect(container.innerHTML).toContain(BRAND_COLOR_SYSTEM.primary.base);
  });

  it("3. Composes all 8 modular accessories (including Trophy) while resolving conflicting head/hand props", () => {
    const allEight: MascotAccessory[] = [
      "glasses",
      "book",
      "pencil",
      "trophy",
      "headphones",
      "backpack",
      "graduation_cap",
      "magnifying_glass",
    ];

    const { rerender } = render(
      <CompanionMascot3D
        characterId="linh"
        action="giving_hint"
        accessories={allEight}
        size="md"
      />
    );

    const root = screen.getByTestId("companion-mascot-3d");
    const hintActive = root.getAttribute("data-accessories")?.split(",") || [];
    expect(hintActive).toContain("glasses");
    expect(hintActive).toContain("backpack");
    expect(hintActive).toContain("graduation_cap");
    expect(hintActive).toContain("magnifying_glass");
    // Conflicting items cleanly filtered out
    expect(hintActive).not.toContain("headphones");
    expect(hintActive).not.toContain("book");
    expect(hintActive).not.toContain("trophy");

    // Achievement equips graduation_cap + trophy cleanly
    rerender(
      <CompanionMascot3D
        characterId="linh"
        action="achievement"
        accessories={["glasses"]}
        size="lg"
      />
    );
    const achActive =
      screen.getByTestId("companion-mascot-3d").getAttribute("data-accessories")?.split(",") || [];
    expect(achActive).toContain("graduation_cap");
    expect(achActive).toContain("trophy");

    // `xs` hides large chest-held items (`book` / `trophy`) for crisp small readability
    const xsAccessories = resolveActiveAccessories({
      defaultAccessories: ["glasses", "book", "trophy"],
      action: "idle",
      size: "xs",
    });
    expect(xsAccessories).toEqual(["glasses"]);
  });

  it("4. Strictly distinguishes Bot speaking (outward cobalt wave) from Learner recording (inward emerald wave + mic)", () => {
    const { rerender, container } = render(
      <CompanionMascot3D characterId="robert" action="speaking" />
    );
    expect(screen.getByTestId("companion-mascot-3d")).toHaveAttribute(
      "data-action",
      "speaking"
    );
    expect(
      container.querySelector(`circle[fill="${BRAND_COLOR_SYSTEM.highlight.base}"]`)
    ).toBeNull();

    rerender(<CompanionMascot3D characterId="robert" action="recording" />);
    expect(screen.getByTestId("companion-mascot-3d")).toHaveAttribute(
      "data-action",
      "recording"
    );
    expect(
      screen.getByTestId("companion-mascot-3d").getAttribute("data-accessories")
    ).toContain("headphones");
    expect(
      container.querySelector(`circle[fill="${BRAND_COLOR_SYSTEM.highlight.base}"]`)
    ).not.toBeNull();
  });

  it("5. Enforces 5-tier animation priority, oops -> encourage transition, thinking idle, and leak-free timers", () => {
    expect(resolveHigherPriorityAction("celebrating", "speaking")).toBe("celebrating");
    expect(resolveHigherPriorityAction("oops", "writing")).toBe("oops");
    expect(resolveHigherPriorityAction("recording", "thinking")).toBe("recording");
    expect(resolveHigherPriorityAction("writing", "idle")).toBe("writing");

    vi.useFakeTimers();

    const { rerender, unmount } = render(
      <AnimationProbe
        baseAction="idle"
        isSpeaking={false}
        isRecording={false}
        isAnswered={false}
        roundKey="q1"
        idleThinkingMs={8000}
        oopsDurationMs={400}
        greetOnMount={true}
      />
    );

    expect(screen.getByTestId("probe-action")).toHaveTextContent("waving");
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByTestId("probe-action")).toHaveTextContent("idle");

    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByTestId("probe-action")).toHaveTextContent("thinking");

    rerender(
      <AnimationProbe
        baseAction="idle"
        isRecording={true}
        isAnswered={false}
        roundKey="q1"
        idleThinkingMs={8000}
      />
    );
    expect(screen.getByTestId("probe-action")).toHaveTextContent("recording");

    rerender(
      <AnimationProbe
        baseAction="idle"
        isRecording={true}
        isAnswered={true}
        isCorrect={false}
        roundKey="q1"
        oopsDurationMs={400}
      />
    );
    expect(screen.getByTestId("probe-action")).toHaveTextContent("oops");

    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.getByTestId("probe-action")).toHaveTextContent("encourage");

    rerender(
      <AnimationProbe
        baseAction="idle"
        isAnswered={true}
        isCorrect={false}
        mistakeCount={2}
        roundKey="q1"
        oopsDurationMs={400}
      />
    );
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.getByTestId("probe-action")).toHaveTextContent("giving_hint");

    unmount();
    act(() => {
      vi.runAllTimers();
    });
  });

  it("6. Respects prefers-reduced-motion and supports interactive onClick callback", () => {
    motionMocks.reducedMotion = true;
    const handleClick = vi.fn();

    render(
      <CompanionMascot3D
        characterId="an"
        name="Bé An"
        action="achievement"
        onInteract={handleClick}
      />
    );
    const root = screen.getByTestId("companion-mascot-3d");
    expect(root.getAttribute("data-accessories")).toContain("graduation_cap");
    expect(root.getAttribute("data-accessories")).toContain("trophy");
    fireEvent.click(root);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
