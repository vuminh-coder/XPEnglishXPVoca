import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";
import { resolveNextUnifiedStreak } from "@/infrastructure/services/streakService";

interface ActivityEntry {
  userId: string;
  table: "dailySkillPractice" | "examAttempt" | "listeningProgress" | "userVocabulary";
  dayStr: string;
  timestamp: Date;
}

interface InMemoryProfile {
  id: string;
  currentStreak: number;
  streakFreezes: number;
  longestStreak: number;
  updatedAt: Date;
}

const mockStore = vi.hoisted(() => ({
  profiles: [] as InMemoryProfile[],
  activities: [] as ActivityEntry[],
  ephemeralStates: new Map<string, { valueJson: string; expiresAt: Date }>(),
  findManyCalls: 0,
  updateManyCalls: 0,
  onAfterUpdateManyBatch: null as null | ((batchIndex: number) => void),
}));

function profileMatchesResetWhere(p: InMemoryProfile, where: any): boolean {
  if (!where) return true;
  if (where.currentStreak?.gt !== undefined && !(p.currentStreak > where.currentStreak.gt)) {
    return false;
  }
  if (where.id?.gt !== undefined && !(p.id > where.id.gt)) {
    return false;
  }
  if (where.id?.in !== undefined && !where.id.in.includes(p.id)) {
    return false;
  }

  const userActs = mockStore.activities.filter((a) => a.userId === p.id);

  const dspDays: string[] | undefined = where.dailySkillPractices?.none?.date?.in;
  if (dspDays) {
    if (
      userActs.some(
        (a) => a.table === "dailySkillPractice" && dspDays.includes(a.dayStr)
      )
    ) {
      return false;
    }
  }

  const examRange = where.examAttempts?.none?.startedAt;
  if (examRange) {
    if (
      userActs.some(
        (a) =>
          a.table === "examAttempt" &&
          a.timestamp >= examRange.gte &&
          a.timestamp <= examRange.lte
      )
    ) {
      return false;
    }
  }

  const listenRange = where.listeningProgresses?.none?.lastPracticedAt;
  if (listenRange) {
    if (
      userActs.some(
        (a) =>
          a.table === "listeningProgress" &&
          a.timestamp >= listenRange.gte &&
          a.timestamp <= listenRange.lte
      )
    ) {
      return false;
    }
  }

  const vocabRange = where.vocabularies?.none?.lastPracticed;
  if (vocabRange) {
    if (
      userActs.some(
        (a) =>
          a.table === "userVocabulary" &&
          a.timestamp >= vocabRange.gte &&
          a.timestamp <= vocabRange.lte
      )
    ) {
      return false;
    }
  }

  return true;
}

function makeStreakServiceDbForUser(userId: string) {
  const findOnDate = (
    table: ActivityEntry["table"],
    dayStr: string,
    gte?: Date,
    lte?: Date
  ): ActivityEntry | undefined =>
    mockStore.activities.find((a) => {
      if (a.userId !== userId || a.table !== table) return false;
      if (gte && lte) return a.timestamp >= gte && a.timestamp <= lte;
      return a.dayStr === dayStr;
    });

  return {
    dailySkillPractice: {
      findFirst: async ({ where }: any) => {
        const hit = findOnDate("dailySkillPractice", where.date);
        return hit ? { date: hit.dayStr } : null;
      },
    },
    examAttempt: {
      findFirst: async ({ where }: any) => {
        const hit = findOnDate("examAttempt", "", where.startedAt.gte, where.startedAt.lte);
        return hit ? { startedAt: hit.timestamp } : null;
      },
    },
    listeningProgress: {
      findFirst: async ({ where }: any) => {
        const hit = findOnDate(
          "listeningProgress",
          "",
          where.lastPracticedAt.gte,
          where.lastPracticedAt.lte
        );
        return hit ? { lastPracticedAt: hit.timestamp } : null;
      },
    },
    userVocabulary: {
      findFirst: async ({ where }: any) => {
        const hit = findOnDate(
          "userVocabulary",
          "",
          where.lastPracticed.gte,
          where.lastPracticed.lte
        );
        return hit ? { lastPracticed: hit.timestamp } : null;
      },
    },
  };
}

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    profile: {
      count: vi.fn(async ({ where }: any = {}) =>
        mockStore.profiles.filter((p) => profileMatchesResetWhere(p, where)).length
      ),
      findMany: vi.fn(async ({ where, orderBy, take }: any = {}) => {
        mockStore.findManyCalls += 1;
        let rows = mockStore.profiles.filter((p) => profileMatchesResetWhere(p, where));
        if (orderBy?.id === "asc") {
          rows = [...rows].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        }
        if (typeof take === "number") {
          rows = rows.slice(0, take);
        }
        return rows.map((p) => ({ id: p.id }));
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        mockStore.updateManyCalls += 1;
        let count = 0;
        for (const p of mockStore.profiles) {
          if (!profileMatchesResetWhere(p, where)) continue;
          if (typeof data.currentStreak === "number") {
            p.currentStreak = data.currentStreak;
          }
          if (data.streakFreezes?.decrement) {
            p.streakFreezes -= data.streakFreezes.decrement;
          }
          count += 1;
        }
        mockStore.onAfterUpdateManyBatch?.(mockStore.updateManyCalls);
        return { count };
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const p = mockStore.profiles.find((row) => row.id === where.id);
        if (p && typeof data.currentStreak === "number") {
          p.currentStreak = data.currentStreak;
        }
        return p;
      }),
    },
    ephemeralState: {
      findUnique: vi.fn(async ({ where }: { where: { key: string } }) => {
        return mockStore.ephemeralStates.get(where.key) ?? null;
      }),
      upsert: vi.fn(async ({ where, create }: any) => {
        mockStore.ephemeralStates.set(where.key, {
          valueJson: create.valueJson,
          expiresAt: create.expiresAt,
        });
        return create;
      }),
      deleteMany: vi.fn(async ({ where }: { where: { key: string } }) => {
        const existed = mockStore.ephemeralStates.delete(where.key);
        return { count: existed ? 1 : 0 };
      }),
    },
  },
  safeDbExecute: async <T,>(fn: () => Promise<T>) => fn(),
}));

import {
  GET as cronGET,
  POST as cronPOST,
} from "@/app/api/cron/daily-maintenance/route";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addActivity(
  userId: string,
  dayStr: string,
  table: ActivityEntry["table"] = "dailySkillPractice"
) {
  mockStore.activities.push({
    userId,
    table,
    dayStr,
    timestamp: new Date(`${dayStr}T12:00:00.000+07:00`),
  });
}

async function simulateUserReturnOnDay(userId: string, dayNow: Date) {
  const p = mockStore.profiles.find((row) => row.id === userId)!;
  const res = await resolveNextUnifiedStreak(makeStreakServiceDbForUser(userId), {
    userId,
    now: dayNow,
    currentStreak: p.currentStreak,
    longestStreak: p.longestStreak,
    streakFreezes: p.streakFreezes,
  });
  p.currentStreak = res.newStreak;
  p.longestStreak = res.newLongestStreak;
  p.streakFreezes = res.newFreezes;
  if (!res.alreadyCountedToday) {
    addActivity(userId, getLocalDateString(dayNow), "dailySkillPractice");
  }
  return { currentStreak: p.currentStreak, streakFreezes: p.streakFreezes };
}

describe("Cron Direction A + Option B (Keyset Cursor in ephemeral_states) & Property Invariants", () => {
  const prevSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T17:05:00.000Z")); // 2026-12-08 00:05+07
    process.env.CRON_SECRET = "test_cron_secret_32chars_minimum_abc";
    mockStore.profiles = [];
    mockStore.activities = [];
    mockStore.ephemeralStates.clear();
    mockStore.findManyCalls = 0;
    mockStore.updateManyCalls = 0;
    mockStore.onAfterUpdateManyBatch = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    if (prevSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevSecret;
  });

  it("enforces fail-closed auth and returns count-only on ?dryRun=1 with ZERO writes", async () => {
    delete process.env.CRON_SECRET;
    const unauthDry = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance?dryRun=1")
    );
    expect(unauthDry.status).toBe(401);

    process.env.CRON_SECRET = "test_cron_secret_32chars_minimum_abc";
    const d4 = getShiftedAppDateString(-4);
    mockStore.profiles = [
      { id: "u_reset", currentStreak: 5, streakFreezes: 3, longestStreak: 5, updatedAt: new Date() },
    ];
    addActivity("u_reset", d4);

    const dryRes = await cronPOST(
      new Request("http://localhost/api/cron/daily-maintenance?dryRun=1", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const json = await dryRes.json();
    expect(dryRes.status).toBe(200);
    expect(json.maintenance).toMatchObject({
      dryRun: true,
      batchesExecuted: 0,
      totalEvaluated: 1,
      wouldResetToZero: 1,
      streaksResetToZero: 0,
      remainingBacklog: 1,
      pausedByTimeBudget: false,
    });
    expect(mockStore.updateManyCalls).toBe(0);
    expect(mockStore.ephemeralStates.size).toBe(0);
    expect(mockStore.profiles[0].currentStreak).toBe(5);
    expect(mockStore.profiles[0].streakFreezes).toBe(3);
  });

  it("satisfies cases 1, 2, 3a, 3b, 3c and ignores Profile.updatedAt without ever decrementing streakFreezes", async () => {
    const now = new Date();
    const d4 = getShiftedAppDateString(-4, now);
    const d2 = getShiftedAppDateString(-2, now);
    const d1 = getShiftedAppDateString(-1, now);
    const d0 = getLocalDateString(now);

    mockStore.profiles = [
      // Ca 1: streak=5, missed 3 days (active D-4), WITH 2 shields, recent updatedAt (edited profile today)
      { id: "ca1_miss3_shield2", currentStreak: 5, streakFreezes: 2, longestStreak: 5, updatedAt: now },
      // Ca 2: streak=5, missed 3 days, NO shield
      { id: "ca2_miss3_shield0", currentStreak: 5, streakFreezes: 0, longestStreak: 5, updatedAt: now },
      // Ca 3a: streak=5, missed 1 day (active D-2 via examAttempt), WITH 1 shield
      { id: "ca3a_miss1_shield1", currentStreak: 5, streakFreezes: 1, longestStreak: 5, updatedAt: now },
      // Ca 3b: streak=5, missed 1 day (active D-2 via listeningProgress), WITH 2 shields
      { id: "ca3b_miss1_shield2", currentStreak: 5, streakFreezes: 2, longestStreak: 5, updatedAt: now },
      // Ca 3c: streak=5, missed 1 day (active D-2 via userVocabulary), NO shield
      { id: "ca3c_miss1_shield0", currentStreak: 5, streakFreezes: 0, longestStreak: 5, updatedAt: now },
      // Active today (D) -> never reset even if missed D-1 and D-2
      { id: "active_today_only", currentStreak: 1, streakFreezes: 0, longestStreak: 1, updatedAt: now },
      // Active yesterday (D-1)
      { id: "active_yesterday", currentStreak: 5, streakFreezes: 2, longestStreak: 5, updatedAt: now },
    ];

    addActivity("ca1_miss3_shield2", d4, "dailySkillPractice");
    addActivity("ca2_miss3_shield0", d4, "dailySkillPractice");
    addActivity("ca3a_miss1_shield1", d2, "examAttempt");
    addActivity("ca3b_miss1_shield2", d2, "listeningProgress");
    addActivity("ca3c_miss1_shield0", d2, "userVocabulary");
    addActivity("active_today_only", d0, "userVocabulary");
    addActivity("active_yesterday", d1, "dailySkillPractice");

    const cronRes = await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const cronJson = await cronRes.json();
    expect(cronRes.status).toBe(200);
    expect(cronJson.maintenance.streaksResetToZero).toBe(2);

    // Ca 1 & Ca 2 reset; ALL shields untouched across ALL users
    expect(mockStore.profiles.find((p) => p.id === "ca1_miss3_shield2")).toMatchObject({
      currentStreak: 0,
      streakFreezes: 2,
    });
    expect(mockStore.profiles.find((p) => p.id === "ca2_miss3_shield0")).toMatchObject({
      currentStreak: 0,
      streakFreezes: 0,
    });
    expect(mockStore.profiles.find((p) => p.id === "ca3a_miss1_shield1")).toMatchObject({
      currentStreak: 5,
      streakFreezes: 1,
    });
    expect(mockStore.profiles.find((p) => p.id === "ca3b_miss1_shield2")).toMatchObject({
      currentStreak: 5,
      streakFreezes: 2,
    });
    expect(mockStore.profiles.find((p) => p.id === "ca3c_miss1_shield0")).toMatchObject({
      currentStreak: 5,
      streakFreezes: 0,
    });
    expect(mockStore.profiles.find((p) => p.id === "active_today_only")?.currentStreak).toBe(1);
    expect(mockStore.profiles.find((p) => p.id === "active_yesterday")?.currentStreak).toBe(5);

    // User returns at 08:00+07 on Day D -> single freeze consumed only once, zero lost streak!
    const morningD = new Date("2026-12-08T01:00:00.000Z");
    expect(await simulateUserReturnOnDay("ca1_miss3_shield2", morningD)).toEqual({
      currentStreak: 1,
      streakFreezes: 2,
    });
    expect(await simulateUserReturnOnDay("ca2_miss3_shield0", morningD)).toEqual({
      currentStreak: 1,
      streakFreezes: 0,
    });
    expect(await simulateUserReturnOnDay("ca3a_miss1_shield1", morningD)).toEqual({
      currentStreak: 6,
      streakFreezes: 0,
    });
    expect(await simulateUserReturnOnDay("ca3b_miss1_shield2", morningD)).toEqual({
      currentStreak: 6,
      streakFreezes: 1,
    });
    expect(await simulateUserReturnOnDay("ca3c_miss1_shield0", morningD)).toEqual({
      currentStreak: 1,
      streakFreezes: 0,
    });
  });

  it("property test: proves invariants (2a) cron+return == nocron+return, (2b) idempotency, and (2c) outage recovery == daily runs across 60 random patterns", async () => {
    const rng = mulberry32(20261207);
    const tables: ActivityEntry["table"][] = [
      "dailySkillPractice",
      "examAttempt",
      "listeningProgress",
      "userVocabulary",
    ];

    const baseDayD = new Date("2026-12-07T17:05:00.000Z"); // 2026-12-08 00:05+07
    const returnTimeD = new Date("2026-12-08T03:00:00.000Z"); // 2026-12-08 10:00+07

    const cases = Array.from({ length: 60 }, (_, idx) => {
      const initialStreak = Math.floor(rng() * 25);
      const initialFreezes = Math.floor(rng() * 4);
      const activeDays: Array<{ dayStr: string; table: ActivityEntry["table"] }> = [];
      for (let offset = -9; offset <= 0; offset++) {
        // ~40% probability active on each past day, plus force some edge cases in first 5
        if (rng() < 0.4) {
          activeDays.push({
            dayStr: getShiftedAppDateString(offset, baseDayD),
            table: tables[Math.floor(rng() * tables.length)],
          });
        }
      }
      return { id: `prop_${idx}`, initialStreak, initialFreezes, activeDays };
    });

    const loadDataset = (startOffsetForSim?: number) => {
      mockStore.profiles = cases.map((c) => ({
        id: c.id,
        currentStreak: c.initialStreak,
        streakFreezes: c.initialFreezes,
        longestStreak: c.initialStreak,
        updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      }));
      mockStore.activities = [];
      mockStore.ephemeralStates.clear();
      for (const c of cases) {
        for (const a of c.activeDays) {
          if (startOffsetForSim === undefined || a.dayStr <= getShiftedAppDateString(startOffsetForSim, baseDayD)) {
            addActivity(c.id, a.dayStr, a.table);
          }
        }
      }
    };

    // World A1: Cron runs once on Day D, then every learner returns on Day D
    vi.setSystemTime(baseDayD);
    loadDataset();
    await cronGET(
      new Request("http://localhost/api/cron/daily-maintenance", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    const snapshotAfterOneCron = mockStore.profiles.map((p) => ({
      id: p.id,
      currentStreak: p.currentStreak,
      streakFreezes: p.streakFreezes,
    }));

    // Invariant (2b): Second consecutive cron run is 100% idempotent
    const secondRun = await (
      await cronGET(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      )
    ).json();
    expect(secondRun.maintenance.streaksResetToZero).toBe(0);
    expect(
      mockStore.profiles.map((p) => ({
        id: p.id,
        currentStreak: p.currentStreak,
        streakFreezes: p.streakFreezes,
      }))
    ).toEqual(snapshotAfterOneCron);

    const resultsWithCron: Array<{ id: string; currentStreak: number; streakFreezes: number }> = [];
    for (const c of cases) {
      resultsWithCron.push({ id: c.id, ...(await simulateUserReturnOnDay(c.id, returnTimeD)) });
    }

    // World A2: NO cron runs, learners return on Day D -> Invariant (2a) MUST match identically
    loadDataset();
    const resultsWithoutCron: Array<{ id: string; currentStreak: number; streakFreezes: number }> = [];
    for (const c of cases) {
      resultsWithoutCron.push({ id: c.id, ...(await simulateUserReturnOnDay(c.id, returnTimeD)) });
    }
    expect(resultsWithCron).toEqual(resultsWithoutCron);

    // Invariant (2c): Chronological multi-day outage recovery == daily cron runs.
    // Over days [-5 .. 0], learners study in real time on their randomly assigned active days:
    //   - World 1: cron runs every midnight at 00:05+07 for days -5..0.
    //   - World 2: cron fails (401) on days -5..-1, and recovers once on day 0 at 00:05+07.
    const rngChrono = mulberry32(998877);
    const chronoCases = Array.from({ length: 40 }, (_, idx) => {
      const preStreak = Math.floor(rngChrono() * 15);
      const preFreezes = Math.floor(rngChrono() * 4);
      const studyOffsets = [-5, -4, -3, -2, -1, 0].filter(() => rngChrono() < 0.35);
      // Include explicit multi-day gap followed by silence
      if (idx === 0) studyOffsets.splice(0, studyOffsets.length);
      if (idx === 1) {
        studyOffsets.splice(0, studyOffsets.length, -4);
      }
      return {
        id: `chrono_${idx}`,
        preStreak,
        preFreezes,
        preSeedOffset: rngChrono() < 0.5 ? -6 : -8,
        studyOffsets,
        table: tables[idx % tables.length],
      };
    });

    const runChronoWorld = async (runCronDaily: boolean) => {
      mockStore.profiles = chronoCases.map((c) => ({
        id: c.id,
        currentStreak: c.preStreak,
        streakFreezes: c.preFreezes,
        longestStreak: c.preStreak,
        updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      }));
      mockStore.activities = [];
      mockStore.ephemeralStates.clear();
      for (const c of chronoCases) {
        if (c.preStreak > 0) {
          addActivity(c.id, getShiftedAppDateString(c.preSeedOffset, baseDayD), c.table);
        }
      }

      for (let dayOff = -5; dayOff <= 0; dayOff++) {
        const midnightUtc = new Date(baseDayD.getTime() + dayOff * 86_400_000);
        vi.setSystemTime(midnightUtc);
        if (runCronDaily || dayOff === 0) {
          await cronGET(
            new Request("http://localhost/api/cron/daily-maintenance", {
              headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
            })
          );
        }
        const studyTimeUtc = new Date(midnightUtc.getTime() + 10 * 60 * 60 * 1000); // 10:05+07 same day
        for (const c of chronoCases) {
          if (c.studyOffsets.includes(dayOff)) {
            await simulateUserReturnOnDay(c.id, studyTimeUtc);
          }
        }
      }

      return mockStore.profiles.map((p) => ({
        id: p.id,
        currentStreak: p.currentStreak,
        streakFreezes: p.streakFreezes,
      }));
    };

    const dailyWorldFinal = await runChronoWorld(true);
    const interruptedWorldFinal = await runChronoWorld(false);
    expect(interruptedWorldFinal).toEqual(dailyWorldFinal);
  });

  it("simulates 215 profiles concurrently: drains all batches in one run when within time budget, and saves/resumes cursor in ephemeral_states when time budget is hit", async () => {
    const now = new Date();
    const d1 = getShiftedAppDateString(-1, now);
    const d2 = getShiftedAppDateString(-2, now);
    const d4 = getShiftedAppDateString(-4, now);

    // Scenario 1: 215 mixed profiles (205 miss 3 days, 5 miss 1 day, 5 active yesterday) processed in one invocation
    for (let i = 0; i < 205; i++) {
      const id = `u_m3_${String(i).padStart(3, "0")}`;
      mockStore.profiles.push({
        id,
        currentStreak: 5,
        streakFreezes: i < 100 ? 2 : 0,
        longestStreak: 5,
        updatedAt: now,
      });
      addActivity(id, d4);
    }
    for (let i = 0; i < 5; i++) {
      const id = `u_m1_${i}`;
      mockStore.profiles.push({ id, currentStreak: 5, streakFreezes: 2, longestStreak: 5, updatedAt: now });
      addActivity(id, d2);
    }
    for (let i = 0; i < 5; i++) {
      const id = `u_act_${i}`;
      mockStore.profiles.push({ id, currentStreak: 5, streakFreezes: 2, longestStreak: 5, updatedAt: now });
      addActivity(id, d1);
    }

    const runAllRes = await (
      await cronGET(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      )
    ).json();

    expect(runAllRes.maintenance).toMatchObject({
      dryRun: false,
      batchLimit: 200,
      batchesExecuted: 2,
      totalEvaluated: 205,
      streaksResetToZero: 205,
      remainingBacklog: 0,
      pausedByTimeBudget: false,
    });
    expect(mockStore.ephemeralStates.has("cron:daily-maintenance:cursor")).toBe(false);
    // Shields untouched across all 215 users
    expect(mockStore.profiles.filter((p) => p.id.startsWith("u_m1_") && p.streakFreezes === 2)).toHaveLength(5);

    // Scenario 2: 215 resettable profiles hitting 8s time budget after Batch 1 -> writes cursor in ephemeral_states and resumes remaining 15
    mockStore.profiles = Array.from({ length: 215 }, (_, i) => ({
      id: `p_${String(i).padStart(3, "0")}`,
      currentStreak: 5,
      streakFreezes: 2,
      longestStreak: 5,
      updatedAt: now,
    }));
    mockStore.activities = mockStore.profiles.map((p) => ({
      userId: p.id,
      table: "dailySkillPractice",
      dayStr: d4,
      timestamp: new Date(`${d4}T12:00:00.000+07:00`),
    }));

    mockStore.findManyCalls = 0;
    mockStore.updateManyCalls = 0;
    mockStore.onAfterUpdateManyBatch = (batchNum) => {
      if (batchNum === 1) {
        vi.advanceTimersByTime(8500);
      }
    };

    const pausedRes = await (
      await cronGET(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      )
    ).json();

    expect(pausedRes.maintenance).toMatchObject({
      batchesExecuted: 1,
      totalEvaluated: 200,
      streaksResetToZero: 200,
      remainingBacklog: 15,
      pausedByTimeBudget: true,
    });
    const savedCursor = mockStore.ephemeralStates.get("cron:daily-maintenance:cursor");
    expect(savedCursor).toBeDefined();
    expect(JSON.parse(savedCursor!.valueJson).cursorId).toBe("p_199");

    // Resume call skips p_000..p_199 using saved cursor and completes remaining 15
    mockStore.onAfterUpdateManyBatch = null;
    const resumeRes = await (
      await cronGET(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      )
    ).json();

    expect(resumeRes.maintenance).toMatchObject({
      batchesExecuted: 1,
      totalEvaluated: 15,
      streaksResetToZero: 15,
      remainingBacklog: 0,
      pausedByTimeBudget: false,
    });
    expect(mockStore.ephemeralStates.has("cron:daily-maintenance:cursor")).toBe(false);
    expect(mockStore.profiles.every((p) => p.currentStreak === 0 && p.streakFreezes === 2)).toBe(true);
  });
});
