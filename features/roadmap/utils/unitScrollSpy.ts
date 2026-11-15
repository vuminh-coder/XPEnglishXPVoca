export interface UnitRectMeasurement {
  unitNumber: number;
  top: number;
  bottom: number;
}

/**
 * Returns the fixed top chrome height under which a sticky Unit banner docks.
 * Desktop (`>= 1024px`) hides AppTopHeader (`0px`), Tablet (`640..1023px`) is `56px`,
 * and Mobile (`< 640px`) is `50px`.
 */
export function getHeaderDockOffset(viewportWidth: number): number {
  if (viewportWidth >= 1024) return 0;
  if (viewportWidth >= 640) return 56;
  return 50;
}

/**
 * Computes the viewport Y threshold at which a scrolled Unit section takes over
 * as the active Unit in the URL (aligned with CSS sticky banner replacement).
 */
export function getStickyActivationOffset(viewportWidth: number): number {
  return getHeaderDockOffset(viewportWidth) + 72;
}

/**
 * Resolves the active Unit number from vertical viewport measurements.
 * Selects the last rendered Unit whose top edge has reached or crossed the
 * sticky activation threshold; falls back to the first rendered Unit at top of page.
 */
export function resolveActiveUnitNumber(
  measurements: UnitRectMeasurement[],
  activationOffset: number
): number | null {
  if (measurements.length === 0) return null;

  let activeUnit = measurements[0].unitNumber;
  for (const item of measurements) {
    if (item.top <= activationOffset) {
      activeUnit = item.unitNumber;
    } else {
      break;
    }
  }
  return activeUnit;
}

/**
 * Builds the updated `/roadmap?unit=<unitNumber>` URL while preserving other query params and hash.
 */
export function buildUnitRoadmapUrl(
  pathname: string,
  currentSearch: string,
  currentHash: string,
  unitNumber: number
): string {
  const params = new URLSearchParams(currentSearch.startsWith("?") ? currentSearch.slice(1) : currentSearch);
  params.set("unit", String(unitNumber));
  const queryString = params.toString();
  const normalizedHash = currentHash && !currentHash.startsWith("#unit-") ? currentHash : "";
  return `${pathname}${queryString ? `?${queryString}` : ""}${normalizedHash}`;
}

/**
 * Parses a positive Unit number from `?unit=` query parameter or `#unit-N` hash fallback.
 */
export function parseInitialUnitNumber(unitParam: string | null, hash: string = ""): number | undefined {
  if (unitParam) {
    const parsed = Number.parseInt(unitParam, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const hashMatch = hash.match(/^#unit-(\d+)$/i);
  if (hashMatch) {
    const parsed = Number.parseInt(hashMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return undefined;
}
