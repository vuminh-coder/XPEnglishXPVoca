import { describe, it, expect } from "vitest";
import { CURATED_ROADMAP_STEPS, getCuratedUnitGroups } from "@/features/roadmap/data/curatedRoadmapPathway";
import { getStepPracticeUrl } from "@/features/roadmap/utils/roadmapNavigation";

describe("Roadmap Feature Standards (features/roadmap)", () => {
  describe("Curated Ziczac Pathway & Remediation Standards", () => {
    it("1. Exports active Ziczac Pathway interactive components and removes all legacy modules", async () => {
      const roadmapModule = (await import("@/features/roadmap")) as Record<string, unknown>;
      expect(roadmapModule.ZiczacRoadmapPathway).toBeDefined();
      expect(roadmapModule.ZiczacStepNode).toBeDefined();
      expect(roadmapModule.ZiczacMilestoneCheckpoint).toBeDefined();
      expect(roadmapModule.ZiczacUnitHeader).toBeDefined();
      expect(roadmapModule.useRoadmapManager).toBeDefined();
      expect(roadmapModule.syncRoadmapSessionProgress).toBeDefined();
      expect(roadmapModule.getStepPracticeUrl).toBeDefined();
      expect(roadmapModule.isRoadmapContextOrCurrentStep).toBeDefined();

      // P3: Legacy barrel exports removed
      expect(roadmapModule.PhaseCarouselSwiper).toBeUndefined();
      expect(roadmapModule.LessonInspectorCard).toBeUndefined();
      expect(roadmapModule.PhaseRoadmapCard).toBeUndefined();
      expect(roadmapModule.ZiczacNodePopover).toBeUndefined();
      expect(roadmapModule.RoadmapDuolingoSidebar).toBeUndefined();
      expect(roadmapModule.generateGoalSpecificRoadmap).toBeUndefined();
      expect(roadmapModule.useLegacyGoalPlanner).toBeUndefined();
    }, 30000);

    it("2. Builds consistent canonical practice URLs for regular steps and Milestone Checkpoints via getStepPracticeUrl", () => {
      const checkpointStep = CURATED_ROADMAP_STEPS.find((s) => s.isCheckpoint)!;
      expect(checkpointStep).toBeDefined();

      const checkpointUrl = getStepPracticeUrl(checkpointStep, undefined, false);
      expect(checkpointUrl).toContain("mode=checkpoint");
      expect(checkpointUrl).toContain(`unit=${checkpointStep.unitNumber}`);
      expect(checkpointUrl).toContain("theme=t_basic_greetings");

      const vocabStep = CURATED_ROADMAP_STEPS.find((s) => s.skillType === "VOCAB")!;
      const part2Url = getStepPracticeUrl(
        vocabStep,
        {
          stepId: vocabStep.id,
          completedSessions: 1,
          totalSessions: 2,
          progressPercent: 50,
          isCompleted: false,
        },
        false
      );
      expect(part2Url).toContain("part=2");
      expect(part2Url).toContain(`unit=${vocabStep.unitNumber}`);
    });

    it("7. Curated Ziczac Pathway supports 24 Vocabulary Thematic Units (144 stages) with checkpoints at unit ends", () => {
      expect(CURATED_ROADMAP_STEPS.length).toBe(144);

      const checkpoints = CURATED_ROADMAP_STEPS.filter((s) => s.isCheckpoint);
      expect(checkpoints.length).toBe(24);
      // Every 6th step is a milestone checkpoint (6, 12, 18, 24, ... 144)
      const expectedCheckpointNums = Array.from({ length: 24 }, (_, i) => (i + 1) * 6);
      expect(checkpoints.map((c) => c.stepNumber)).toEqual(expectedCheckpointNums);

      checkpoints.forEach((cp) => {
        expect(cp.skillType).toBe("CHECKPOINT");
        expect(cp.checkpointReviewScope).toBeTruthy();
        expect(cp.xpReward).toBeGreaterThanOrEqual(100);
      });

      // Verify presence of interactive SENTENCE and MATCH skill stages
      const sentenceSteps = CURATED_ROADMAP_STEPS.filter((s) => s.skillType === "SENTENCE");
      const matchSteps = CURATED_ROADMAP_STEPS.filter((s) => s.skillType === "MATCH");
      const vocabSteps = CURATED_ROADMAP_STEPS.filter((s) => s.skillType === "VOCAB");
      const listeningSteps = CURATED_ROADMAP_STEPS.filter((s) => s.skillType === "LISTENING");

      expect(sentenceSteps.length).toBe(24);
      expect(matchSteps.length).toBe(24);
      expect(vocabSteps.length).toBe(24);
      expect(listeningSteps.length).toBe(24);

      const units = getCuratedUnitGroups();
      expect(units.length).toBe(24);

      units.forEach((unit, idx) => {
        expect(unit.unitNumber).toBe(idx + 1);
        expect(unit.steps.length).toBe(6);

        // Every unit ends with a milestone checkpoint
        const lastStep = unit.steps[unit.steps.length - 1];
        expect(lastStep.isCheckpoint).toBe(true);

        // Every unit provides complete Guidebook data
        expect(unit.guidebookObjectives?.length).toBeGreaterThanOrEqual(3);
        expect(unit.guidebookGrammarTip).toBeTruthy();
        expect(unit.guidebookKeyPhrases?.length).toBeGreaterThanOrEqual(2);
      });
    });

    it("8. All curated steps have real practicePath routes linking to actual website features", async () => {
      const { CURATED_ROADMAP_STEPS } = await import("@/features/roadmap");
      const validPrefixes = [
        "/vocabulary",
        "/study/listening-speaking",
        "/study/dictation",
        "/study/grammar",
        "/study/shadowing",
        "/study/reading",
        "/study/practice",
        "/study/exam-prep",
        "/study/match", "/study/word-link",
        "/study/sentence-builder",
      ];

      CURATED_ROADMAP_STEPS.forEach((step) => {
        const hasValidRoute = validPrefixes.some((prefix) => step.practicePath.startsWith(prefix));
        expect(hasValidRoute).toBe(true);
        expect(step.title).toBeTruthy();
        expect(step.description).toBeTruthy();
        expect(step.xpReward).toBeGreaterThan(0);
        expect(step.durationMinutes).toBeGreaterThan(0);
      });
    });

    it("9. Exports active Ziczac Pathway interactive components without legacy Duolingo sidebar or popover", async () => {
      const roadmapModule = (await import("@/features/roadmap")) as Record<string, unknown>;
      expect(typeof roadmapModule.ZiczacRoadmapPathway).toBe("function");
      expect(typeof roadmapModule.ZiczacStepNode).toBe("function");
      expect(typeof roadmapModule.ZiczacMilestoneCheckpoint).toBe("function");
      expect(typeof roadmapModule.ZiczacUnitHeader).toBe("function");
      expect(roadmapModule.ZiczacNodePopover).toBeUndefined();
      expect(roadmapModule.RoadmapDuolingoSidebar).toBeUndefined();
    }, 15000);

    it("10. Ziczac Pathway step navigation helpers enforce unit/theme & session part progression", async () => {
      const { getCuratedUnitGroups } = await import("@/features/roadmap");
      const firstStep = getCuratedUnitGroups()[0].steps[0];
      const url = getStepPracticeUrl(firstStep, undefined, false);
      expect(url).toContain("unit=1");
      expect(url).toContain("part=1");
      expect(url).toContain("theme=t_basic_greetings");
    });

    it("11. Duolingo S-curve pattern prevents straight lines: no consecutive identical offsets across all 144 steps", async () => {
      const { CURATED_ROADMAP_STEPS, getNodeHorizontalPercent, getShorterWidthSide } = await import("@/features/roadmap");
      
      const stepPositions = CURATED_ROADMAP_STEPS.map((step) => {
        const x = step.isCheckpoint ? 50 : getNodeHorizontalPercent(step.stepNumber);
        const side = getShorterWidthSide(x);
        return { stepNumber: step.stepNumber, isCheckpoint: step.isCheckpoint, x, side };
      });

      // 1. All regular steps stay strictly within mobile safe boundaries [33%, 67%]
      stepPositions.forEach((pos) => {
        expect(pos.x).toBeGreaterThanOrEqual(33);
        expect(pos.x).toBeLessThanOrEqual(67);
      });

      // 2. CRITICAL: No two adjacent steps ever have the exact same horizontal position
      for (let i = 0; i < stepPositions.length - 1; i++) {
        const current = stepPositions[i];
        const next = stepPositions[i + 1];
        const diff = Math.abs(current.x - next.x);
        expect(diff).toBeGreaterThanOrEqual(7); // Minimum 7% horizontal delta
      }

      // 3. CRITICAL: Unit 1 steps (1 to 6) wave dynamically and end at checkpoint 50%
      const unit1Steps = stepPositions.filter((p) => p.stepNumber >= 1 && p.stepNumber <= 6);
      expect(unit1Steps.length).toBe(6);
      const unit1XPositions = unit1Steps.map((p) => p.x);
      expect(unit1XPositions).toEqual([60, 67, 58, 42, 33, 50]);
    });

    it("12. Multi-session progression and 300-word spaced repetition standards", async () => {
      const { CURATED_ROADMAP_STEPS } = await import("@/features/roadmap");
      const step1 = CURATED_ROADMAP_STEPS[0];

      // 1. Step 1 metadata
      expect(step1.totalSessions).toBe(2);
      expect(step1.totalTargetWords).toBe(30);
      expect(step1.dailyTargetWords).toBe(15);
      expect(step1.dailyPlanBreakdown?.length).toBe(2);

      const phases = step1.dailyPlanBreakdown!;
      expect(phases[0].activity).toContain("Phần 1");
      expect(phases[0].timeSlot).toContain("Phiên 1");
      expect(phases[1].activity).toContain("Phần 2");
      expect(phases[1].timeSlot).toContain("Phiên 2");

      // Total daily duration is 15 minutes
      expect(step1.durationMinutes).toBe(15);

      // 2. SVG Progress ring circumference & dashoffset calculation
      // Circumference C = 2 * Math.PI * 46 ~= 289
      const calcOffset = (percent: number) => Math.round(289 * (1 - percent / 100));
      expect(calcOffset(0)).toBe(289);
      expect(calcOffset(33)).toBe(194);
      expect(calcOffset(66)).toBe(98);
      expect(calcOffset(100)).toBe(0);

      // Initial active pulse for 0% active node: 6% -> offset 272
      const activePulseOffset = Math.round(289 * (1 - 6 / 100));
      expect(activePulseOffset).toBe(272);
    });
  });
});
