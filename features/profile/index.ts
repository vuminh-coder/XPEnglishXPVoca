export { useProfileManager } from "./hooks/useProfileManager";
export {
  AVAILABLE_EMOJIS,
  EMPTY_SKILL_MINUTES,
  EQUIPPED_COSMETIC_EMOJI,
  SHOP_COSMETIC_CATALOG,
  TOTAL_VOCAB_TARGET,
  aggregateSkillMinutes,
  buildShopInventory,
  buildTitleProgression,
  evaluateAchievements,
  normalizeSkillKey,
} from "./services/achievementCatalog";
export { ProfileWorkspaceHeader } from "./components/shared/ProfileWorkspaceHeader";
export { ProfileHeroCard } from "./components/hero/ProfileHeroCard";
export { ProfileMetricsBar } from "./components/metrics/ProfileMetricsBar";
export { ProfileEditDrawer } from "./components/settings/ProfileEditDrawer";
export { ProfileSkillBreakdown } from "./components/skills/ProfileSkillBreakdown";
export {
  ProfileAchievementsSection,
  AchievementIcon,
} from "./components/achievements/ProfileAchievementsSection";
export { ProfileInventorySection } from "./components/inventory/ProfileInventorySection";
export { ProfileTitleProgression } from "./components/progression/ProfileTitleProgression";
export { ProfileQuickLinks } from "./components/shortcuts/ProfileQuickLinks";
export {
  ProfileEditorialSkeleton,
  ProfileHeroSkeletonSection,
  ProfileMetricsSkeletonSection,
  ProfileDeskSplitSkeletonSection,
  AchievementsPageSkeleton,
  AchievementsLedgerSkeletonSection,
  SettingsPageSkeleton,
} from "./components/ProfileSkeletons";
export type * from "./types";
