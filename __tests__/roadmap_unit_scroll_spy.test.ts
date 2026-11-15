import { describe, it, expect } from "vitest";
import {
  buildUnitRoadmapUrl,
  getHeaderDockOffset,
  getStickyActivationOffset,
  parseInitialUnitNumber,
  resolveActiveUnitNumber,
  UnitRectMeasurement,
} from "@/features/roadmap/utils/unitScrollSpy";

describe("Roadmap Sticky Unit Scroll-Spy Utilities", () => {
  it("calculates viewport dock offsets accurately for Mobile, Tablet, and Desktop", () => {
    expect(getHeaderDockOffset(390)).toBe(50);
    expect(getHeaderDockOffset(768)).toBe(56);
    expect(getHeaderDockOffset(1024)).toBe(0);
    expect(getHeaderDockOffset(1440)).toBe(0);

    expect(getStickyActivationOffset(390)).toBe(122);
    expect(getStickyActivationOffset(768)).toBe(128);
    expect(getStickyActivationOffset(1440)).toBe(72);
  });

  it("resolves active Unit monotonically across downward and upward scrolling", () => {
    const activationOffset = 72;

    expect(resolveActiveUnitNumber([], activationOffset)).toBeNull();

    // Landing at top of page (Unit 1 not yet scrolled to 0)
    const atTop: UnitRectMeasurement[] = [
      { unitNumber: 1, top: 88, bottom: 920 },
      { unitNumber: 2, top: 960, bottom: 1800 },
      { unitNumber: 3, top: 1840, bottom: 2680 },
    ];
    expect(resolveActiveUnitNumber(atTop, activationOffset)).toBe(1);

    // Mid-way scrolling inside Unit 1 steps (Unit 1 stuck, Unit 2 still below threshold)
    const midUnit1: UnitRectMeasurement[] = [
      { unitNumber: 1, top: -480, bottom: 350 },
      { unitNumber: 2, top: 390, bottom: 1230 },
      { unitNumber: 3, top: 1270, bottom: 2110 },
    ];
    expect(resolveActiveUnitNumber(midUnit1, activationOffset)).toBe(1);

    // Reaching Unit 2 sticky handoff
    const atUnit2: UnitRectMeasurement[] = [
      { unitNumber: 1, top: -820, bottom: 20 },
      { unitNumber: 2, top: 60, bottom: 900 },
      { unitNumber: 3, top: 940, bottom: 1780 },
    ];
    expect(resolveActiveUnitNumber(atUnit2, activationOffset)).toBe(2);

    // Reaching Unit 3 sticky handoff
    const atUnit3: UnitRectMeasurement[] = [
      { unitNumber: 1, top: -1700, bottom: -860 },
      { unitNumber: 2, top: -820, bottom: 20 },
      { unitNumber: 3, top: 64, bottom: 904 },
    ];
    expect(resolveActiveUnitNumber(atUnit3, activationOffset)).toBe(3);

    // Works identically when filtered to non-contiguous search units
    const filteredUnits: UnitRectMeasurement[] = [
      { unitNumber: 4, top: -300, bottom: 520 },
      { unitNumber: 9, top: 65, bottom: 890 },
    ];
    expect(resolveActiveUnitNumber(filteredUnits, activationOffset)).toBe(9);
  });

  it("builds updated roadmap URL cleanly with ?unit= parameter", () => {
    expect(buildUnitRoadmapUrl("/roadmap", "", "", 1)).toBe("/roadmap?unit=1");
    expect(buildUnitRoadmapUrl("/roadmap", "?unit=1", "", 4)).toBe("/roadmap?unit=4");
    expect(buildUnitRoadmapUrl("/roadmap", "?foo=bar&unit=2", "", 7)).toBe(
      "/roadmap?foo=bar&unit=7"
    );
    expect(buildUnitRoadmapUrl("/roadmap", "", "#unit-2", 5)).toBe("/roadmap?unit=5");
    expect(buildUnitRoadmapUrl("/roadmap", "", "#section", 5)).toBe("/roadmap?unit=5#section");
  });

  it("parses valid positive Unit numbers from query or hash safely", () => {
    expect(parseInitialUnitNumber("4")).toBe(4);
    expect(parseInitialUnitNumber("24")).toBe(24);
    expect(parseInitialUnitNumber("0")).toBeUndefined();
    expect(parseInitialUnitNumber("-2")).toBeUndefined();
    expect(parseInitialUnitNumber("abc")).toBeUndefined();
    expect(parseInitialUnitNumber(null, "#unit-8")).toBe(8);
    expect(parseInitialUnitNumber(null, "#invalid")).toBeUndefined();
  });
});
