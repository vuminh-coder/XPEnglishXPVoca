"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { Sparkles, Trophy } from "lucide-react";
import { ZiczacPathStep, ZiczacStepState, ZiczacStepProgress } from "../../types";
import { getCuratedUnitGroups } from "../../data/curatedRoadmapPathway";
import {
  buildUnitRoadmapUrl,
  getHeaderDockOffset,
  getStickyActivationOffset,
  parseInitialUnitNumber,
  resolveActiveUnitNumber,
} from "../../utils/unitScrollSpy";
import { ZiczacStepNode } from "./ZiczacStepNode";
import { ZiczacMilestoneCheckpoint } from "./ZiczacMilestoneCheckpoint";
import { ZiczacUnitHeader } from "./ZiczacUnitHeader";

interface ZiczacRoadmapPathwayProps {
  steps: ZiczacPathStep[];
  selectedStepId?: string;
  completedStepIds: Set<string>;
  stepSessions?: Record<string, number>;
  getStepProgress?: (stepId: string) => ZiczacStepProgress;
  onSelectStep: (step: ZiczacPathStep) => void;
  onLockedStepClick?: (step: ZiczacPathStep) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
  initialUnitNumber?: number;
  onActiveUnitChange?: (unitNumber: number) => void;
}

/**
 * Duolingo S-curve horizontal offset (%) for each step.
 * Uses a true 6-point alternating serpentine wave [60, 67, 58, 42, 33, 40]
 * guaranteeing that:
 * 1. No two consecutive nodes ever share the same horizontal coordinate (minimum 7% delta).
 * 2. Nodes never get stuck in a vertical straight line at 50%.
 * 3. Side titles alternate naturally between Left (<50%) and Right (>50%) on the shorter width side.
 * 4. Stays strictly within mobile safe boundaries [33%, 67%] to prevent title clipping.
 */
export const getNodeHorizontalPercent = (stepNumber: number): number => {
  const pattern = [60, 67, 58, 42, 33, 40];
  const idx = (stepNumber - 1) % pattern.length;
  return pattern[idx];
};

/**
 * Determine which side of the node has shorter width to the boundary
 * (User rule: "xem bên width nào ngắn hơn thì xuất hiện bên đó (bên phải hoặc trái nút )")
 */
export const getShorterWidthSide = (xPercent: number): "left" | "right" => {
  const distanceToLeft = xPercent;
  const distanceToRight = 100 - xPercent;
  return distanceToRight <= distanceToLeft ? "right" : "left";
};

export const ZiczacRoadmapPathway: React.FC<ZiczacRoadmapPathwayProps> = ({
  steps,
  selectedStepId,
  completedStepIds,
  getStepProgress,
  onSelectStep,
  onLockedStepClick,
  searchQuery,
  onClearSearch,
  initialUnitNumber,
  onActiveUnitChange,
}) => {
  const units = useMemo(() => {
    const all = getCuratedUnitGroups();
    if (!searchQuery?.trim()) return all;
    const q = searchQuery.toLowerCase().trim();
    return all.filter((u) => {
      const titleMatch = u.unitTitle.toLowerCase().includes(q);
      const subMatch = u.unitSubtitle.toLowerCase().includes(q);
      const stepMatch = u.steps.some(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.skillType.toLowerCase().includes(q)
      );
      return titleMatch || subMatch || stepMatch;
    });
  }, [searchQuery]);
  const sectionRefs = useRef<Map<number, HTMLElement>>(new Map());
  const lastSyncedUnitRef = useRef<number | null>(null);
  const hasAppliedInitialScrollRef = useRef(false);
  const autoScrollLockUntilRef = useRef(0);

  const applyActiveUnit = useCallback(
    (activeUnit: number, syncUrl: boolean) => {
      if (typeof window === "undefined") return;

      if (lastSyncedUnitRef.current !== activeUnit) {
        lastSyncedUnitRef.current = activeUnit;
        onActiveUnitChange?.(activeUnit);
      }

      if (!syncUrl || searchQuery?.trim()) {
        return;
      }

      const nextUrl = buildUnitRoadmapUrl(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        activeUnit
      );
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentUrl !== nextUrl) {
        window.history.replaceState(null, "", nextUrl);
      }
    },
    [onActiveUnitChange, searchQuery]
  );

  const shouldSyncUrlNow = useCallback(() => {
    if (typeof window === "undefined") return false;
    if (searchQuery?.trim()) return false;
    const hasExistingUnitParam = Boolean(
      initialUnitNumber ||
        window.location.search.includes("unit=") ||
        window.location.hash.startsWith("#unit-")
    );
    return window.scrollY > 0 || hasExistingUnitParam;
  }, [initialUnitNumber, searchQuery]);

  const syncActiveUnitToUrl = useCallback(
    (allowUrlReplace?: boolean) => {
      if (typeof window === "undefined") return;
      if (Date.now() < autoScrollLockUntilRef.current) return;

      const measurements = units
        .map((u) => {
          const el = sectionRefs.current.get(u.unitNumber);
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          return {
            unitNumber: u.unitNumber,
            top: rect.top,
            bottom: rect.bottom,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      const activationOffset = getStickyActivationOffset(window.innerWidth);
      const activeUnit = resolveActiveUnitNumber(measurements, activationOffset);
      if (activeUnit === null) return;

      const allowSync = allowUrlReplace !== undefined ? allowUrlReplace : shouldSyncUrlNow();
      applyActiveUnit(activeUnit, allowSync);
    },
    [units, applyActiveUnit, shouldSyncUrlNow]
  );

  // Support deep-linking directly to `/roadmap?unit=N` or `#unit-N` on initial mount
  useEffect(() => {
    if (typeof window === "undefined" || hasAppliedInitialScrollRef.current) return;

    const resolvedInitialUnit =
      initialUnitNumber ?? parseInitialUnitNumber(null, window.location.hash);

    if (!resolvedInitialUnit) {
      hasAppliedInitialScrollRef.current = true;
      syncActiveUnitToUrl(false);
      return;
    }

    const targetEl = sectionRefs.current.get(resolvedInitialUnit);
    if (!targetEl) return;

    if (resolvedInitialUnit === units[0]?.unitNumber) {
      hasAppliedInitialScrollRef.current = true;
      syncActiveUnitToUrl(true);
      return;
    }

    autoScrollLockUntilRef.current = Date.now() + 500;
    lastSyncedUnitRef.current = resolvedInitialUnit;
    onActiveUnitChange?.(resolvedInitialUnit);

    const scrollToTargetUnit = () => {
      const el = sectionRefs.current.get(resolvedInitialUnit) || targetEl;
      const headerOffset = getHeaderDockOffset(window.innerWidth);
      const targetY = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, targetY),
        behavior: "instant" as ScrollBehavior,
      });
    };

    const frameId = window.requestAnimationFrame(scrollToTargetUnit);
    // Re-apply once after Next.js App Router Link default scroll-reset cycle settles,
    // and only mark initial scroll complete if cleanup (e.g. StrictMode double-invoke) didn't cancel it.
    const settleTimer = window.setTimeout(() => {
      hasAppliedInitialScrollRef.current = true;
      scrollToTargetUnit();
      autoScrollLockUntilRef.current = 0;
      syncActiveUnitToUrl(true);
    }, 150);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(settleTimer);
    };
  }, [initialUnitNumber, units, onActiveUnitChange, syncActiveUnitToUrl]);

  // Track sticky Unit via IntersectionObserver (zero forced layout reflow on scroll)
  useEffect(() => {
    if (typeof window === "undefined" || units.length === 0) return;

    if (typeof IntersectionObserver === "undefined") {
      syncActiveUnitToUrl();
      return;
    }

    let observer: IntersectionObserver | null = null;
    let resizeRafId: number | null = null;
    const intersectingUnits = new Set<number>();

    const connectObserver = () => {
      observer?.disconnect();
      intersectingUnits.clear();

      const activationOffset = getStickyActivationOffset(window.innerWidth);
      const bottomMargin = Math.max(0, window.innerHeight - activationOffset);

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const unitAttr = (entry.target as HTMLElement).dataset.unitNumber;
            const unitNum = unitAttr ? Number.parseInt(unitAttr, 10) : NaN;
            if (!Number.isFinite(unitNum)) continue;
            if (entry.isIntersecting) {
              intersectingUnits.add(unitNum);
            } else {
              intersectingUnits.delete(unitNum);
            }
          }

          if (Date.now() < autoScrollLockUntilRef.current) return;

          let resolvedUnit: number | null = null;
          for (const u of units) {
            if (intersectingUnits.has(u.unitNumber)) {
              resolvedUnit = u.unitNumber;
            }
          }
          if (resolvedUnit === null && window.scrollY < 120) {
            resolvedUnit = units[0]?.unitNumber ?? null;
          }
          if (resolvedUnit !== null) {
            applyActiveUnit(resolvedUnit, shouldSyncUrlNow());
          }
        },
        {
          root: null,
          rootMargin: `0px 0px -${bottomMargin}px 0px`,
          threshold: 0,
        }
      );

      for (const u of units) {
        const el = sectionRefs.current.get(u.unitNumber);
        if (el) observer.observe(el);
      }
    };

    connectObserver();

    const handleResize = () => {
      if (resizeRafId !== null) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = null;
        connectObserver();
      });
    };

    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      if (resizeRafId !== null) window.cancelAnimationFrame(resizeRafId);
    };
  }, [units, applyActiveUnit, syncActiveUnitToUrl, shouldSyncUrlNow]);

  // R3: O(1) step lookup Map & memoized first unfinished step index
  const firstUnfinishedIndex = useMemo(() => {
    return steps.findIndex((s) => !completedStepIds.has(s.id));
  }, [steps, completedStepIds]);

  const stepIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    steps.forEach((s, idx) => map.set(s.id, idx));
    return map;
  }, [steps]);

  // Determine step state in O(1)
  const getStepState = useCallback(
    (stepId: string, index: number): ZiczacStepState => {
      if (completedStepIds.has(stepId)) {
        return "COMPLETED";
      }
      if (firstUnfinishedIndex === index || (firstUnfinishedIndex === -1 && index === 0)) {
        return "CURRENT";
      }
      return "LOCKED";
    },
    [completedStepIds, firstUnfinishedIndex]
  );

  return (
    <div className="w-full relative pt-0 pb-2 sm:py-2 select-none animate-section-reveal">
      <div className="space-y-6 sm:space-y-10">
        {units.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-surface-input border border-theme text-muted-theme mx-auto flex items-center justify-center">
              <Sparkles className="w-6 h-6 stroke-[1.8] text-amber-500" />
            </div>
            <p className="text-sm font-bold text-main">
              Không tìm thấy chủ đề hoặc chặng nào khớp với &quot;{searchQuery}&quot;
            </p>
            <p className="text-xs text-sub font-sans">
              Hãy thử tìm theo tên chủ đề (VD: Giao tiếp, Ẩm thực, Sân bay) hoặc số Unit.
            </p>
            {onClearSearch && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="h-10 px-5 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold text-main hover:bg-surface hover:border-brand/40 cursor-pointer transition-colors"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              </div>
            )}
          </div>
        ) : (
          units.map((unit) => {
            const completedInUnit = unit.steps.reduce(
              (acc, s) => acc + (completedStepIds.has(s.id) ? 1 : 0),
              0
            );
            const activeStepObj =
              firstUnfinishedIndex >= 0 ? steps[firstUnfinishedIndex] : undefined;
            const isActiveUnit = activeStepObj?.unitNumber === unit.unitNumber;

            return (
              <section
                key={`unit-${unit.unitNumber}`}
                id={`unit-${unit.unitNumber}`}
                data-unit-number={unit.unitNumber}
                ref={(el) => {
                  if (el) sectionRefs.current.set(unit.unitNumber, el);
                  else sectionRefs.current.delete(unit.unitNumber);
                }}
                aria-label={unit.unitTitle}
                className="relative scroll-mt-[56px] lg:scroll-mt-4"
              >
                {/* 1. STICKY FOLIO UNIT HEADER BANNER */}
                <ZiczacUnitHeader
                  unit={unit}
                  isActiveUnit={isActiveUnit}
                  completedInUnitCount={completedInUnit}
                />

                {/* 2. DUOLINGO S-CURVE PATHWAY STEPS */}
                <div className="relative w-full max-w-sm sm:max-w-md mx-auto min-h-[26rem] sm:min-h-[27.5rem] pt-9 sm:pt-10 pb-5 sm:pb-8">
                  <div className="space-y-8 sm:space-y-10 relative z-10">
                    {unit.steps.map((step) => {
                      const stepIndex = stepIndexMap.get(step.id) ?? 0;
                      const state = getStepState(step.id, stepIndex);
                      const isSelected = selectedStepId === step.id;
                      const stepProg = getStepProgress ? getStepProgress(step.id) : undefined;

                      // Milestone Checkpoint Trophy: Centered with identical vertical rhythm & button size
                      if (step.isCheckpoint) {
                        return (
                          <div
                            key={step.id}
                            className="relative w-full flex items-center justify-center min-h-[6rem] z-10"
                          >
                            <ZiczacMilestoneCheckpoint
                              step={step}
                              state={state}
                              isSelected={isSelected}
                              stepProgress={stepProg}
                              onSelect={onSelectStep}
                              onLockedClick={onLockedStepClick}
                            />
                          </div>
                        );
                      }

                      // Regular Steps: Alternating S-Curve offset
                      const xPercent = getNodeHorizontalPercent(step.stepNumber);
                      const side = getShorterWidthSide(xPercent);

                      return (
                        <div
                          key={step.id}
                          className="relative w-full flex items-center min-h-[6rem] z-10"
                        >
                          <div
                            className="absolute transform -translate-x-1/2 z-10"
                            style={{ left: `${xPercent}%` }}
                          >
                            <ZiczacStepNode
                              step={step}
                              state={state}
                              isSelected={isSelected}
                              stepProgress={stepProg}
                              onSelect={onSelectStep}
                              onLockedClick={onLockedStepClick}
                              side={side}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Finishing Line Monument (hidden when filtering/searching or 0 matches — RM-05) */}
      {!searchQuery?.trim() && units.length > 0 && (
        <div className="mt-6 sm:mt-10 mb-2 sm:mb-4 pb-16 lg:pb-8 text-center space-y-2 border-t border-theme pt-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-tint border border-amber-accent/35 text-amber-text text-xs font-semibold font-display">
            <Trophy className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
            <span>ĐÍCH ĐẾN: HOÀN THÀNH TOÀN DIỆN {steps.length} CHẶNG HỌC TẬP</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
          </div>
          <p className="hidden sm:block text-xs text-sub font-sans">
            Bạn sẽ sẵn sàng bước vào kỳ thi chuẩn hóa quốc tế hoặc giao tiếp công sở tự tin.
          </p>
        </div>
      )}
    </div>
  );
};
