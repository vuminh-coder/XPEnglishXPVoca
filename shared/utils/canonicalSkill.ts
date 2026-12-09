import { formatCleanName } from "@/shared/utils/formatName";

/** Canonical 5 practice skills rendered on Analytics & Dashboard skill charts. */
export const PRACTICE_SKILLS = [
  "dictation",
  "shadowing",
  "speaking",
  "vocab",
  "writing",
] as const;

export type PracticeSkillKey = (typeof PRACTICE_SKILLS)[number];
export type CanonicalAnalyticsBucket = PracticeSkillKey | "reading" | "system_bonus";

/**
 * Maps raw DailySkillPractice.skill values into explicit analytics buckets
 * so system rewards/reading/unknown tags do not inflate `perSkill.vocab`.
 */
export function normalizeAnalyticsSkillBucket(
  rawSkill: string | undefined | null
): CanonicalAnalyticsBucket {
  if (!rawSkill) return "system_bonus";
  const s = rawSkill.toLowerCase().trim();
  if (!s) return "system_bonus";

  if (
    s === "checkin" ||
    s === "placement" ||
    s === "roadmap_chest_claimed" ||
    s.startsWith("challenge_claim_") ||
    s.includes("bonus") ||
    s.includes("quest")
  ) {
    return "system_bonus";
  }

  if (s === "reading" || s.includes("reading")) {
    return "reading";
  }

  if (s === "ai_ask" || s.includes("speaking") || s.includes("nói")) {
    return "speaking";
  }

  if (s.includes("dictation") || s.includes("nghe") || s.includes("listening")) {
    return "dictation";
  }

  if (s.includes("shadowing") || s.includes("nhại")) {
    return "shadowing";
  }

  if (
    s.includes("writing") ||
    s.includes("viết") ||
    s.includes("grammar") ||
    s.includes("sentence")
  ) {
    return "writing";
  }

  if (
    s === "vocab" ||
    s.includes("vocab") ||
    s.includes("từ vựng") ||
    s === "pvp" ||
    s === "game"
  ) {
    return "vocab";
  }

  return "system_bonus";
}

/** Checks whether a canonical bucket belongs to one of the 5 tracked practice skills. */
export function isPracticeSkillKey(
  bucket: CanonicalAnalyticsBucket
): bucket is PracticeSkillKey {
  return (PRACTICE_SKILLS as readonly string[]).includes(bucket);
}

/**
 * Produces a privacy-minimized public display name for guest leaderboard responses:
 * uses an explicit user-chosen `leaderboardAlias` when set, otherwise abbreviates
 * multi-part names ("Nguyễn Văn Minh" -> "Nguyễn V. M.") or masks single handles.
 */
export function formatGuestLeaderboardDisplayName(
  rawName: string | null | undefined,
  leaderboardAlias?: string | null
): string {
  const cleanAlias = typeof leaderboardAlias === "string" ? leaderboardAlias.trim() : "";
  if (cleanAlias) {
    return cleanAlias.slice(0, 32);
  }

  const cleaned = formatCleanName(rawName || undefined);
  if (!cleaned || cleaned === "Học viên XP") {
    return "Học viên XP";
  }

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    const single = parts[0];
    if (single.length <= 2) return `${single[0]}*`;
    return `${single[0]}${"*".repeat(Math.min(4, single.length - 1))}`;
  }

  return parts
    .map((part, idx) => (idx === 0 ? part : `${part.charAt(0).toUpperCase()}.`))
    .join(" ");
}

/** Reads validated privacy settings from Profile.preferences JSON. */
export function extractLeaderboardPrivacy(preferences: unknown): {
  hideFromLeaderboard: boolean;
  leaderboardAlias: string | null;
} {
  if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
    return { hideFromLeaderboard: false, leaderboardAlias: null };
  }
  const obj = preferences as Record<string, unknown>;
  const hideFromLeaderboard = obj.hideFromLeaderboard === true;
  const rawAlias = typeof obj.leaderboardAlias === "string" ? obj.leaderboardAlias.trim() : "";
  return {
    hideFromLeaderboard,
    leaderboardAlias: rawAlias ? rawAlias.slice(0, 32) : null,
  };
}
