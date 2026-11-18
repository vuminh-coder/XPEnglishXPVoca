// Types
export * from "./types";

// Data generators & curated pathway
export * from "./data/roadmapGenerators";
export * from "./data/curatedRoadmapPathway";

// Active Ziczac Components
export * from "./components/ziczac/ZiczacStepNode";
export * from "./components/ziczac/ZiczacMilestoneCheckpoint";
export * from "./components/ziczac/ZiczacRoadmapPathway";
export * from "./components/ziczac/ZiczacUnitHeader";

/**
 * @deprecated Legacy / unused roadmap components isolated under `components/_legacy`.
 * Retained in barrel solely for backward compatibility with legacy test assertions;
 * production routes MUST use direct imports to active modules.
 */
export * from "./components/_legacy/shared/RoadmapSkillBadge";
export * from "./components/_legacy/shared/RoadmapHeroBanner";
export * from "./components/_legacy/pathway/LessonTaskItem";
export * from "./components/_legacy/pathway/PhaseRoadmapCard";
export * from "./components/_legacy/pathway/PhaseCarouselSwiper";
export * from "./components/_legacy/pathway/LessonInspectorCard";
export * from "./components/_legacy/goal-setting/GoalSelectionForm";
export * from "./components/_legacy/goal-setting/AiBlueprintPreview";
export * from "./components/_legacy/ziczac/ZiczacCompanionInspector";
export * from "./components/_legacy/ziczac/ZiczacNodePopover";
export * from "./components/_legacy/duolingo-sidebar/RoadmapDuolingoSidebar";

// Hooks
export * from "./hooks/useRoadmapManager";
export * from "./hooks/useLegacyGoalPlanner";

// Utils
export * from "./utils/roadmapSessionSync";
export * from "./utils/roadmapVocabBridge";
export * from "./utils/unitScrollSpy";
export * from "./utils/roadmapStepLabel";
export * from "./utils/roadmapNavigation";
