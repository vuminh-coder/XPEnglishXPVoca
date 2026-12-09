// lib/store/skillChartStore.ts
import {
  ROLLING_30D_TODAY_INDEX,
  aggregateRolling30DayBuckets,
  buildMonSunHeatmapMatrix,
  getRolling30DayMilestoneDates,
} from "@/features/analytics/utils/months";

export type SkillType = "dictation" | "shadowing" | "speaking" | "vocab" | "writing";

export interface SkillDayData {
  day: string;
  isoDate: string;
  minutes: number;
  isToday?: boolean;
  isFuture?: boolean;
}

export interface SkillConfig {
  id: SkillType;
  label: string;
  iconName: string;
  color: string;
  gradientId: string;
  stopColor: string;
}

export const SKILL_CONFIGS: Record<SkillType, SkillConfig> = {
  dictation: {
    id: "dictation",
    label: "Dictation",
    iconName: "Headphones",
    color: "#1d6ee6",
    gradientId: "gradientDictation",
    stopColor: "#1d6ee6",
  },
  shadowing: {
    id: "shadowing",
    label: "Shadowing",
    iconName: "Mic",
    color: "#06b6d4",
    gradientId: "gradientShadowing",
    stopColor: "#06b6d4",
  },
  speaking: {
    id: "speaking",
    label: "Hội thoại AI",
    iconName: "SpeakingIcon",
    color: "var(--color-accent-ai)",
    gradientId: "gradientSpeaking",
    stopColor: "var(--color-accent-ai)",
  },
  vocab: {
    id: "vocab",
    label: "Từ vựng",
    iconName: "BookOpen",
    color: "#10b981",
    gradientId: "gradientVocab",
    stopColor: "#10b981",
  },
  writing: {
    id: "writing",
    label: "Luyện viết",
    iconName: "Wand2",
    color: "#f59e0b",
    gradientId: "gradientWriting",
    stopColor: "#f59e0b",
  },
};

/**
 * Safely parses and sanitizes a raw JSON map from LocalStorage
 */
function sanitizeMinutesMap(raw: string | null): Record<string, number> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    const cleanMap: Record<string, number> = {};
    for (const key in parsed) {
      if (Object.prototype.hasOwnProperty.call(parsed, key)) {
        // Validate date format YYYY-MM-DD
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;

        const val = Number(parsed[key]);
        if (typeof val === "number" && !isNaN(val) && isFinite(val) && val >= 0) {
          cleanMap[key] = Math.min(1440, Math.round(val)); // Cap max at 1440m (24 hours per day)
        }
      }
    }
    return cleanMap;
  } catch (e) {
    console.warn("Recovering corrupted skill chart storage entry:", e);
    return {};
  }
}

/**
 * Safely formats a Date into local YYYY-MM-DD string in app timezone (Asia/Ho_Chi_Minh)
 */
import {
  formatChartDayLabel,
  getLocalDateString as getSharedLocalDateString,
  getWeekDateRange,
} from "@/shared/utils/dateUtils";

export function getLocalDateString(d: Date = new Date()): string {
  return getSharedLocalDateString(d);
}

/**
 * Gets Mon-Sun (T2-CN, Asia/Ho_Chi_Minh) 7-day practice minutes for a specific skill.
 * Future dates (> todayStr) never carry plotted values.
 */
export function getWeeklySkillMinutes(
  userId: string | undefined,
  skill: SkillType,
  storageProvider?: Storage,
  referenceDate: Date = new Date()
): SkillDayData[] {
  const { weekDates } = getWeekDateRange(referenceDate);
  const todayStr = getLocalDateString(referenceDate);

  let skillMap: Record<string, number> = {};

  if (typeof window !== "undefined" || storageProvider) {
    try {
      const store = storageProvider || localStorage;
      const key = `xp_voca_skill_minutes_${userId || "guest"}_${skill}`;
      skillMap = sanitizeMinutesMap(store.getItem(key));
    } catch (e) {
      console.error(`Error loading skill chart data for ${skill}:`, e);
    }
  }

  return weekDates.map((isoDate) => {
    const isFuture = isoDate > todayStr;
    const isToday = isoDate === todayStr;
    const rawMinutes = isFuture ? 0 : skillMap[isoDate] || 0;
    return {
      day: formatChartDayLabel(isoDate),
      isoDate,
      minutes: Math.max(0, rawMinutes),
      isToday,
      isFuture,
    };
  });
}

/**
 * Map mode display names to SkillType
 */
export type SkillModeName = "Dictation" | "Shadowing" | "Nói" | "Từ vựng" | "Viết";

export function modeNameToSkillType(mode: string): SkillType {
  const normalized = mode.trim().toLowerCase();
  if (normalized === "dictation") return "dictation";
  if (normalized === "shadowing") return "shadowing";
  if (
    normalized === "nói" ||
    normalized === "speaking" ||
    normalized === "luyện nói" ||
    normalized === "hội thoại" ||
    normalized === "hội thoại ai" ||
    normalized === "nói (ai)"
  ) {
    return "speaking";
  }
  if (normalized === "từ vựng" || normalized === "vocab") return "vocab";
  if (normalized === "viết" || normalized === "writing") return "writing";
  return "dictation";
}

/**
 * Record practice minutes AND XP for a specific skill & general user daily tracker
 */
export function addSkillPracticeSession(
  userId: string | undefined,
  skill: SkillType | SkillModeName,
  minutes: number,
  xp: number,
  storageProvider?: Storage
): void {
  const store = storageProvider || (typeof window !== "undefined" ? localStorage : null);
  if (!store) return;

  const validUserId = userId || "guest";
  const skillType = typeof skill === "string" && (skill as any) in SKILL_CONFIGS ? (skill as SkillType) : modeNameToSkillType(skill);
  const todayStr = getLocalDateString(new Date());

  // Keys for per-skill tracker
  const skillMinKey = `xp_voca_daily_minutes_${validUserId}_${skillType}`;
  const skillXpKey = `xp_voca_daily_xp_${validUserId}_${skillType}`;

  // Keys for display mode names (backwards compatibility)
  const modeLabel = SKILL_CONFIGS[skillType]?.label || skill;
  const modeMinKey = `xp_voca_daily_minutes_${validUserId}_${modeLabel}`;
  const modeXpKey = `xp_voca_daily_xp_${validUserId}_${modeLabel}`;

  // Keys for general daily tracker
  const genMinKey = `xp_voca_daily_minutes_${validUserId}`;
  const genXpKey = `xp_voca_daily_xp_${validUserId}`;

  try {
    // 1. Update skill-specific minutes
    if (typeof minutes === "number" && minutes > 0) {
      const minMap = sanitizeMinutesMap(store.getItem(skillMinKey));
      minMap[todayStr] = Math.min(1440, (minMap[todayStr] || 0) + Math.round(minutes));
      store.setItem(skillMinKey, JSON.stringify(minMap));
      store.setItem(modeMinKey, JSON.stringify(minMap));

      const genMinMap = sanitizeMinutesMap(store.getItem(genMinKey));
      genMinMap[todayStr] = Math.min(1440, (genMinMap[todayStr] || 0) + Math.round(minutes));
      store.setItem(genMinKey, JSON.stringify(genMinMap));

      // Also update Legacy skillChartStore key
      const legacyKey = `xp_voca_skill_minutes_${validUserId}_${skillType}`;
      const legacyMap = sanitizeMinutesMap(store.getItem(legacyKey));
      legacyMap[todayStr] = Math.min(1440, (legacyMap[todayStr] || 0) + Math.round(minutes));
      store.setItem(legacyKey, JSON.stringify(legacyMap));
    }

    // 2. Update skill-specific XP
    if (typeof xp === "number" && xp > 0) {
      const xpMap = sanitizeMinutesMap(store.getItem(skillXpKey));
      xpMap[todayStr] = Math.min(10000, (xpMap[todayStr] || 0) + Math.round(xp));
      store.setItem(skillXpKey, JSON.stringify(xpMap));
      store.setItem(modeXpKey, JSON.stringify(xpMap));

      const genXpMap = sanitizeMinutesMap(store.getItem(genXpKey));
      genXpMap[todayStr] = Math.min(10000, (genXpMap[todayStr] || 0) + Math.round(xp));
      store.setItem(genXpKey, JSON.stringify(genXpMap));
    }

    // 3. Sync to PostgreSQL Neon DB in background if user is authenticated
    if (
      typeof window !== "undefined" &&
      validUserId !== "guest" &&
      validUserId !== "local_user" &&
      !validUserId.startsWith("local_user")
    ) {
      const payload: { skill: string; minutes?: number; xp?: number; date: string } = {
        skill: skillType,
        date: todayStr,
      };
      if (typeof minutes === "number" && minutes > 0) payload.minutes = Math.round(minutes);
      if (typeof xp === "number" && xp > 0) payload.xp = Math.round(xp);

      if (payload.minutes || payload.xp) {
        fetch("/api/user/skill-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch((err) => console.error("Error syncing skill practice to DB:", err));
      }
    }
  } catch (e) {
    console.error(`Error saving skill practice session for ${skillType}:`, e);
  }
}

/**
 * Record practice minutes for a specific skill and user
 */
export function addSkillPracticeMinutes(
  userId: string | undefined,
  skill: SkillType,
  minutes: number,
  storageProvider?: Storage
): void {
  addSkillPracticeSession(userId, skill, minutes, 0, storageProvider);
}

/**
 * Hydrates skill practice minutes & XP from backend database into LocalStorage
 */
export async function hydrateSkillMinutesFromBackend(
  userId: string | undefined,
  backendData?: { skills?: any; xpSkills?: any }
): Promise<void> {
  if (typeof window === "undefined") return;
  const effectiveUserId = userId || "local_user";

  try {
    let data = backendData;
    if (!data) {
      const res = await fetch("/api/user/skill-practice", { method: "GET" });
      if (!res.ok) return;
      const json = await res.json();
      if (!json.success || !json.data) return;
      data = json.data;
    }

    if (!data) return;

    // 1. Hydrate Minutes
    if (data.skills) {
      const skillsMap = data.skills as Record<SkillType, Record<string, number>>;
      for (const skillKey of Object.keys(skillsMap) as SkillType[]) {
        const dbDateMap = skillsMap[skillKey];
        const localKey = `xp_voca_skill_minutes_${effectiveUserId}_${skillKey}`;
        const dailyMinKey = `xp_voca_daily_minutes_${effectiveUserId}_${skillKey}`;

        const localMap = sanitizeMinutesMap(localStorage.getItem(localKey));
        const dailyMap = sanitizeMinutesMap(localStorage.getItem(dailyMinKey));

        const mergedMap: Record<string, number> = { ...localMap };
        for (const [dt, mins] of Object.entries(dbDateMap)) {
          if (mins > (mergedMap[dt] || 0)) {
            mergedMap[dt] = mins;
          }
        }
        localStorage.setItem(localKey, JSON.stringify(mergedMap));
        localStorage.setItem(dailyMinKey, JSON.stringify(mergedMap));
      }
    }

    // 2. Hydrate XP
    if (data.xpSkills) {
      const xpSkillsMap = data.xpSkills as Record<SkillType, Record<string, number>>;
      for (const skillKey of Object.keys(xpSkillsMap) as SkillType[]) {
        const dbDateMap = xpSkillsMap[skillKey];
        const dailyXpKey = `xp_voca_daily_xp_${effectiveUserId}_${skillKey}`;
        const localMap = sanitizeMinutesMap(localStorage.getItem(dailyXpKey));

        const mergedMap: Record<string, number> = { ...localMap };
        for (const [dt, xpVal] of Object.entries(dbDateMap)) {
          if (xpVal > (mergedMap[dt] || 0)) {
            mergedMap[dt] = xpVal;
          }
        }
        localStorage.setItem(dailyXpKey, JSON.stringify(mergedMap));
      }
    }
  } catch (e) {
    console.error("Error hydrating skill minutes from backend:", e);
  }
}

/**
 * Get 30-day date series (7 milestones), minutes, and XP for line charts
 */
export function get30DaySkillAnalytics(
  userId: string | undefined,
  skillFilter?: SkillType | SkillModeName,
  storageProvider?: Storage,
  referenceDate: Date = new Date()
): { dates: string[]; minutes: number[]; xp: number[]; todayIndex: number } {
  const store = storageProvider || (typeof window !== "undefined" ? localStorage : null);
  const validUserId = userId || "guest";

  // 7 historical buckets spanning -29..0 in +07:00, ending at Hôm nay (index 6)
  const dates = getRolling30DayMilestoneDates(referenceDate);
  const todayIndex = ROLLING_30D_TODAY_INDEX;

  let skillMinMap: Record<string, number> = {};
  let skillXpMap: Record<string, number> = {};

  const genMinMap = store ? sanitizeMinutesMap(store.getItem(`xp_voca_daily_minutes_${validUserId}`)) : {};
  const genXpMap = store ? sanitizeMinutesMap(store.getItem(`xp_voca_daily_xp_${validUserId}`)) : {};

  if (store && skillFilter) {
    const skillType = typeof skillFilter === "string" && (skillFilter as any) in SKILL_CONFIGS ? (skillFilter as SkillType) : modeNameToSkillType(skillFilter);
    const modeLabel = SKILL_CONFIGS[skillType]?.label || skillFilter;

    const minKey = `xp_voca_daily_minutes_${validUserId}_${skillType}`;
    const modeMinKey = `xp_voca_daily_minutes_${validUserId}_${modeLabel}`;
    const xpKey = `xp_voca_daily_xp_${validUserId}_${skillType}`;
    const modeXpKey = `xp_voca_daily_xp_${validUserId}_${modeLabel}`;

    const rawMin = store.getItem(minKey) || store.getItem(modeMinKey);
    const rawXp = store.getItem(xpKey) || store.getItem(modeXpKey);

    skillMinMap = sanitizeMinutesMap(rawMin);
    skillXpMap = sanitizeMinutesMap(rawXp);
  }

  const minutes = aggregateRolling30DayBuckets(
    skillFilter ? skillMinMap : genMinMap,
    referenceDate
  );
  const xp = aggregateRolling30DayBuckets(
    skillFilter ? skillXpMap : genXpMap,
    referenceDate
  );

  return { dates, minutes, xp, todayIndex };
}

/** Clears cached skill/daily localStorage keys belonging to a user on logout. */
export function clearUserAnalyticsLocalStorage(
  userId: string | undefined | null,
  storageProvider?: Storage
): void {
  const store =
    storageProvider || (typeof window !== "undefined" ? localStorage : null);
  const cleanId = typeof userId === "string" ? userId.trim() : "";
  if (!store || !cleanId) return;

  const keysToRemove = new Set<string>([
    `xp_voca_user_${cleanId}`,
    `xp_voca_daily_minutes_${cleanId}`,
    `xp_voca_daily_xp_${cleanId}`,
  ]);
  (Object.keys(SKILL_CONFIGS) as SkillType[]).forEach((skillKey) => {
    const modeLabel = SKILL_CONFIGS[skillKey].label;
    keysToRemove.add(`xp_voca_skill_minutes_${cleanId}_${skillKey}`);
    keysToRemove.add(`xp_voca_daily_minutes_${cleanId}_${skillKey}`);
    keysToRemove.add(`xp_voca_daily_minutes_${cleanId}_${modeLabel}`);
    keysToRemove.add(`xp_voca_daily_xp_${cleanId}_${skillKey}`);
    keysToRemove.add(`xp_voca_daily_xp_${cleanId}_${modeLabel}`);
  });
  ["Dictation", "Shadowing", "Nói", "Từ vựng", "Viết"].forEach((legacyLabel) => {
    keysToRemove.add(`xp_voca_daily_minutes_${cleanId}_${legacyLabel}`);
    keysToRemove.add(`xp_voca_daily_xp_${cleanId}_${legacyLabel}`);
  });

  if (typeof Object.keys === "function") {
    try {
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (
          key &&
          (key.startsWith(`xp_voca_daily_minutes_${cleanId}`) ||
            key.startsWith(`xp_voca_daily_xp_${cleanId}`) ||
            key.startsWith(`xp_voca_skill_minutes_${cleanId}`) ||
            key.startsWith(`xp_voca_last_active_${cleanId}`))
        ) {
          keysToRemove.add(key);
        }
      }
    } catch {}
  }

  keysToRemove.forEach((k) => {
    try {
      store.removeItem(k);
    } catch {}
  });
}

/**
 * Get 6-month (24 weeks x 7 days T2->CN in +07:00) heatmap contribution matrix data
 */
export interface HeatmapTileData {
  intensity: number; // 0, 1, 2, 3
  count: number;     // Number of activities
  dateStr: string;   // E.g. "Ngày 14 Thg 2, 2026"
  isoDate: string;
  isFuture?: boolean;
}

export function get6MonthHeatmapAnalytics(
  userId: string | undefined,
  storageProvider?: Storage,
  referenceDate: Date = new Date()
): { weeks: HeatmapTileData[][]; totalActivities: number } {
  const store = storageProvider || (typeof window !== "undefined" ? localStorage : null);
  const validUserId = userId || "guest";
  const genMinMap = store ? sanitizeMinutesMap(store.getItem(`xp_voca_daily_minutes_${validUserId}`)) : {};
  const genXpMap = store ? sanitizeMinutesMap(store.getItem(`xp_voca_daily_xp_${validUserId}`)) : {};

  const dailyActivityMap: Record<string, { minutes: number; xp: number }> = {};
  const allDates = new Set([...Object.keys(genMinMap), ...Object.keys(genXpMap)]);
  allDates.forEach((iso) => {
    dailyActivityMap[iso] = {
      minutes: genMinMap[iso] || 0,
      xp: genXpMap[iso] || 0,
    };
  });

  return buildMonSunHeatmapMatrix(dailyActivityMap, referenceDate, 24);
}

