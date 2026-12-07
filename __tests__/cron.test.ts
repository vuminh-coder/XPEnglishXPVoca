import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

interface InMemoryProfile {
  id: string;
  currentStreak: number;
  streakFreezes: number;
  updatedAt: Date;
  activeDates: string[];
}

const mockDbState = vi.hoisted(() => ({
  profiles: [] as InMemoryProfile[],
  lastFindManyArgs: null as null | {
    where?: unknown;
    orderBy?: unknown;
    take?: number;
  },
  updateManyCalls: 0,
  updateCalls: 0,
}));

function matchesActivityInWindow(
  p: InMemoryProfile,
  todayStr: string,
  yesterdayStr: string
): boolean {
  return p.activeDates.includes(todayStr) || p.activeDates.includes(yesterdayStr);
}

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    profile: {
      count: vi.fn(async ({ where }: { where?: { updatedAt?: { lt?: Date } } }) => {
        const cutoff = where?.updatedAt?.lt;
        const now = new Date();
        const todayStr = getLocalDateString(now);
        const yesterdayStr = getShiftedAppDateString(-1, now);
        return mockDbState.profiles.filter(
          (p) =>
            p.currentStreak > 0 &&
            (!cutoff || p.updatedAt < cutoff) &&
            !matchesActivityInWindow(p, todayStr, yesterdayStr)
        ).length;
      }),
      findMany: vi.fn(
        async (args: {
          where?: { updatedAt?: { lt?: Date } };
          orderBy?: unknown;
          take?: number;
        }) => {
          mockDbState.lastFindManyArgs = args;
          const cutoff = args?.where?.updatedAt?.lt;
          const now = new Date();
          const todayStr = getLocalDateString(now);
          const yesterdayStr = getShiftedAppDateString(-1, now);
          const dayMinus2Str = getShiftedAppDateString(-2, now);
          const takeLimit = args?.take ?? mockDbState.profiles.length;

          return mockDbState.profiles
            .filter(
              (p) =>
                p.currentStreak > 0 &&
                (!cutoff || p.updatedAt < cutoff) &&
                !matchesActivityInWindow(p, todayStr, yesterdayStr)
            )
            .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
            .slice(0, takeLimit)
            .map((p) => ({
              id: p.id,
              currentStreak: p.currentStreak,
              streakFreezes: p.streakFreezes,
              updatedAt: p.updatedAt,
              dailySkillPractices: p.activeDates
                .filter((d) => [todayStr, yesterdayStr, dayMinus2Str].includes(d))
                .map((date) => ({ date })),
              examAttempts: [],
              listeningProgresses: [],
              vocabularies: [],
            }));
        }
      ),
      updateMany: vi.fn(
        async ({
          where,
          data,
        }: {
          where: {
            id?: { in?: string[] };
            streakFreezes?: { gt?: number };
            currentStreak?: { gt?: number };
          };
          data: {
            streakFreezes?: { decrement: number };
            currentStreak?: number;
            updatedAt?: Date;
          };
        }) => {
          mockDbState.updateManyCalls += 1;
          const ids = new Set(where.id?.in ?? []);
          let count = 0;
          for (const p of mockDbState.profiles) {
            if (!ids.has(p.id)) continue;
            if (where.streakFreezes?.gt !== undefined && p.streakFreezes <= where.streakFreezes.gt) {
              continue;
            }
            if (where.currentStreak?.gt !== undefined && p.currentStreak <= where.currentStreak.gt) {
              continue;
            }
            if (data.streakFreezes?.decrement) {
              p.streakFreezes -= data.streakFreezes.decrement;
            }
            if (typeof data.currentStreak === "number") {
              p.currentStreak = data.currentStreak;
            }
            if (data.updatedAt) {
              p.updatedAt = data.updatedAt;
            }
            count += 1;
          }
          return { count };
        }
      ),
      update: vi.fn(async () => {
        mockDbState.updateCalls += 1;
      }),
    },
  },
  safeDbExecute: async <T,>(fn: () => Promise<T>) => fn(),
}));

import {
  GET as cronGET,
  POST as cronPOST,
} from "@/app/api/cron/daily-maintenance/route";

describe("Daily Maintenance Cron Safety Suite (a, b, c)", () => {
  const prevSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T17:00:00.000Z")); // 2026-12-08 00:00+07
    process.env.CRON_SECRET = "test_cron_secret_32chars_minimum_abc";
    mockDbState.profiles = [];
    mockDbState.lastFindManyArgs = null;
    mockDbState.updateManyCalls = 0;
    mockDbState.updateCalls = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
    if (prevSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevSecret;
  });

  it("enforces fail-closed auth even when ?dryRun=1 is passed", async () => {
    delete process.env.CRON_SECRET;
    const resMissing = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance?dryRun=1")
    );
    expect(resMissing.status).toBe(401);

    process.env.CRON_SECRET = "test_cron_secret_32chars_minimum_abc";
    const resBad = await cronPOST(
      new Request("http://localhost/api/cron/daily-maintenance?dryRun=1", {
        method: "POST",
        headers: { Authorization: "Bearer wrong_secret" },
      })
    );
    expect(resBad.status).toBe(401);
  });

  it("(a) only deducts 1 freeze when missed EXACTLY 1 day (active on day -2), resets >=2 consecutive missed days without wasting shields", async () => {
    const now = new Date();
    const day1Ago = getShiftedAppDateString(-1, now);
    const day2Ago = getShiftedAppDateString(-2, now);
    const day4Ago = getShiftedAppDateString(-4, now);

    mockDbState.profiles = [
      {
        id: "u_missed_1_day_with_shield",
        currentStreak: 5,
        streakFreezes: 2,
        updatedAt: new Date(`${day2Ago}T18:00:00.000+07:00`), // > 20h before 00:00 Dec 8
        activeDates: [day2Ago],
      },
      {
        id: "u_missed_3_days_with_3_shields",
        currentStreak: 5,
        streakFreezes: 3,
        updatedAt: new Date(`${day4Ago}T20:00:00.000+07:00`),
        activeDates: [day4Ago],
      },
      {
        id: "u_missed_1_day_no_shield",
        currentStreak: 5,
        streakFreezes: 0,
        updatedAt: new Date(`${day2Ago}T18:00:00.000+07:00`),
        activeDates: [day2Ago],
      },
      {
        id: "u_active_yesterday",
        currentStreak: 5,
        streakFreezes: 2,
        updatedAt: new Date(`${day1Ago}T21:00:00.000+07:00`),
        activeDates: [day1Ago],
      },
    ];

    const res = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.maintenance).toMatchObject({
      dryRun: false,
      totalEvaluated: 3,
      wouldPreserveWithFreeze: 1,
      wouldResetToZero: 2,
      streaksPreservedWithFreeze: 1,
      streaksResetToZero: 2,
      remainingBacklog: 0,
    });

    // Missed exactly 1 day + shield => -1 shield, streak kept
    expect(mockDbState.profiles[0].streakFreezes).toBe(1);
    expect(mockDbState.profiles[0].currentStreak).toBe(5);

    // Missed 3 days even with 3 shields => streak reset to 0 directly, shields untouched!
    expect(mockDbState.profiles[1].currentStreak).toBe(0);
    expect(mockDbState.profiles[1].streakFreezes).toBe(3);

    // Missed 1 day + 0 shields => streak reset to 0
    expect(mockDbState.profiles[2].currentStreak).toBe(0);

    // Active yesterday => untouched
    expect(mockDbState.profiles[3].currentStreak).toBe(5);
    expect(mockDbState.profiles[3].streakFreezes).toBe(2);
  });

  it("(b) supports ?dryRun=1 returning detailed counts and remainingBacklog with ZERO DB writes", async () => {
    const now = new Date();
    const day2Ago = getShiftedAppDateString(-2, now);
    const day4Ago = getShiftedAppDateString(-4, now);

    // Build 210 backlog profiles (> batch limit 200): 5 with missed 1 day + shield, 205 missed >=2 days
    const profiles: InMemoryProfile[] = [];
    for (let i = 0; i < 210; i++) {
      const oldestFirst = new Date(new Date(`${day4Ago}T01:00:00.000+07:00`).getTime() + i * 60_000);
      profiles.push({
        id: `u_${i}`,
        currentStreak: 5,
        streakFreezes: i < 5 ? 2 : 1,
        updatedAt: oldestFirst,
        activeDates: i < 5 ? [day2Ago] : [day4Ago],
      });
    }
    mockDbState.profiles = profiles;

    const res = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance?dryRun=1", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockDbState.updateManyCalls).toBe(0);
    expect(mockDbState.updateCalls).toBe(0);
    expect(json.maintenance).toEqual({
      dryRun: true,
      batchLimit: 200,
      dedupWindowHours: 20,
      totalEvaluated: 200,
      wouldPreserveWithFreeze: 5,
      wouldResetToZero: 195,
      streaksPreservedWithFreeze: 0,
      streaksResetToZero: 0,
      remainingBacklog: 10,
    });

    // Original DB state remains completely unchanged
    expect(mockDbState.profiles[0].streakFreezes).toBe(2);
    expect(mockDbState.profiles[0].currentStreak).toBe(5);
    expect(mockDbState.profiles[10].currentStreak).toBe(5);
  });

  it("(c) enforces take: 200 oldest updatedAt first and uses 20h dedup window matching 24h cron cadence", async () => {
    const now = new Date();
    const day2Ago = getShiftedAppDateString(-2, now);
    const day5Ago = getShiftedAppDateString(-5, now);

    mockDbState.profiles = [
      {
        id: "u_newest",
        currentStreak: 4,
        streakFreezes: 1,
        updatedAt: new Date(`${day2Ago}T18:00:00.000+07:00`),
        activeDates: [day2Ago],
      },
      {
        id: "u_oldest",
        currentStreak: 9,
        streakFreezes: 0,
        updatedAt: new Date(`${day5Ago}T10:00:00.000+07:00`),
        activeDates: [day5Ago],
      },
    ];

    // Run 1 at 2026-12-08 00:00+07
    const res1 = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const json1 = await res1.json();
    expect(res1.status).toBe(200);
    expect(json1.maintenance.batchLimit).toBe(200);
    expect(json1.maintenance.dedupWindowHours).toBe(20);
    expect(mockDbState.lastFindManyArgs?.take).toBe(200);
    expect(mockDbState.lastFindManyArgs?.orderBy).toEqual({ updatedAt: "asc" });
    expect(mockDbState.profiles[0].streakFreezes).toBe(0);
    expect(mockDbState.profiles[0].currentStreak).toBe(4);

    // Same day (+10h later, within 20h dedup window): u_newest must NOT be processed twice
    vi.advanceTimersByTime(10 * 60 * 60 * 1000);
    const resWithin20h = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const jsonWithin20h = await resWithin20h.json();
    expect(jsonWithin20h.maintenance.totalEvaluated).toBe(0);

    // Next cron cycle (+24h from Run 1 = +14h from previous check): 24h > 20h, resets u_newest cleanly
    vi.advanceTimersByTime(14 * 60 * 60 * 1000);
    const resNextDay = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const jsonNextDay = await resNextDay.json();
    expect(jsonNextDay.maintenance.totalEvaluated).toBe(1);
    expect(jsonNextDay.maintenance.streaksResetToZero).toBe(1);
    expect(mockDbState.profiles[0].currentStreak).toBe(0);
  });
});
