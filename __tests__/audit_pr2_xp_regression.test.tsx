// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, renderHook, act } from "@testing-library/react";

interface SimProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: string;
  passwordHash: string | null;
  totalXp: number;
  level: number;
  title: string;
  coins: number;
  minutesStudied: number;
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  isPremium: boolean;
  doubleXpUntil: Date | null;
  updatedAt: Date;
}

interface SimDailySkillRow {
  id: string;
  userId: string;
  skill: string;
  date: string;
  minutes: number;
  xpEarned: number;
  updatedAt: Date;
}

const simDb = vi.hoisted(() => ({
  profiles: new Map<string, SimProfile>(),
  dailySkills: [] as SimDailySkillRow[],
  ephemeralStates: new Map<string, { valueJson: string; expiresAt: Date }>(),
  aiSessions: new Map<string, any>(),
  failNextProfileUpdate: false,
}));

function applyNumField(cur: number, spec: unknown): number {
  if (typeof spec === "number") return spec;
  if (spec && typeof spec === "object" && "increment" in spec) {
    return cur + Number((spec as { increment: number }).increment);
  }
  if (spec && typeof spec === "object" && "decrement" in spec) {
    return cur - Number((spec as { decrement: number }).decrement);
  }
  return cur;
}

const { mockPrisma } = vi.hoisted(() => {
  const mPrisma: any = {
    profile: {
      findUnique: vi.fn(async ({ where }: any) => {
        const p = where?.id ? simDb.profiles.get(where.id) : null;
        return p ? { ...p, _count: { vocabularies: 0 } } : null;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        if (simDb.failNextProfileUpdate) {
          simDb.failNextProfileUpdate = false;
          throw new Error("Simulated profile write failure");
        }
        const p = simDb.profiles.get(where.id);
        if (!p) throw new Error("Profile not found");
        const next: SimProfile = {
          ...p,
          totalXp: data.totalXp !== undefined ? applyNumField(p.totalXp, data.totalXp) : p.totalXp,
          coins: data.coins !== undefined ? applyNumField(p.coins, data.coins) : p.coins,
          minutesStudied:
            data.minutesStudied !== undefined
              ? applyNumField(p.minutesStudied, data.minutesStudied)
              : p.minutesStudied,
          level: data.level !== undefined ? data.level : p.level,
          title: data.title !== undefined ? data.title : p.title,
          currentStreak:
            data.currentStreak !== undefined ? data.currentStreak : p.currentStreak,
          longestStreak:
            data.longestStreak !== undefined ? data.longestStreak : p.longestStreak,
          streakFreezes:
            data.streakFreezes !== undefined ? data.streakFreezes : p.streakFreezes,
          updatedAt: new Date(),
        };
        simDb.profiles.set(where.id, next);
        return { ...next };
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        const p = simDb.profiles.get(where.id);
        if (!p) return { count: 0 };
        if (where.level?.lt !== undefined && !(p.level < where.level.lt)) {
          return { count: 0 };
        }
        const next: SimProfile = {
          ...p,
          level: data.level !== undefined ? data.level : p.level,
          title: data.title !== undefined ? data.title : p.title,
          coins: data.coins !== undefined ? applyNumField(p.coins, data.coins) : p.coins,
          updatedAt: new Date(),
        };
        simDb.profiles.set(where.id, next);
        return { count: 1 };
      }),
    },
    dailySkillPractice: {
      findUnique: vi.fn(async ({ where }: any) => {
        const k = where?.userId_skill_date;
        if (!k) return null;
        return (
          simDb.dailySkills.find(
            (r) => r.userId === k.userId && r.skill === k.skill && r.date === k.date
          ) ?? null
        );
      }),
      findFirst: vi.fn(async ({ where }: any) => {
        return (
          simDb.dailySkills.find((r) => {
            if (where?.userId && r.userId !== where.userId) return false;
            if (where?.date && r.date !== where.date) return false;
            if (where?.skill && r.skill !== where.skill) return false;
            return true;
          }) ?? null
        );
      }),
      findMany: vi.fn(async ({ where }: any = {}) => {
        return simDb.dailySkills.filter((r) => {
          if (where?.userId && r.userId !== where.userId) return false;
          if (typeof where?.date === "string" && r.date !== where.date) return false;
          if (where?.skill && r.skill !== where.skill) return false;
          return true;
        });
      }),
      create: vi.fn(async ({ data }: any) => {
        const dup = simDb.dailySkills.find(
          (r) => r.userId === data.userId && r.skill === data.skill && r.date === data.date
        );
        if (dup) {
          const err = new Error("Unique constraint failed") as Error & { code?: string };
          err.code = "P2002";
          throw err;
        }
        const row: SimDailySkillRow = {
          id: `dsp_${simDb.dailySkills.length + 1}`,
          userId: data.userId,
          skill: data.skill,
          date: data.date,
          minutes: data.minutes ?? 0,
          xpEarned: data.xpEarned ?? 0,
          updatedAt: new Date(),
        };
        simDb.dailySkills.push(row);
        return { ...row };
      }),
      upsert: vi.fn(async ({ where, update, create }: any) => {
        const k = where.userId_skill_date;
        const idx = simDb.dailySkills.findIndex(
          (r) => r.userId === k.userId && r.skill === k.skill && r.date === k.date
        );
        if (idx >= 0) {
          const cur = simDb.dailySkills[idx];
          const updated: SimDailySkillRow = {
            ...cur,
            minutes:
              update.minutes !== undefined ? applyNumField(cur.minutes, update.minutes) : cur.minutes,
            xpEarned:
              update.xpEarned !== undefined
                ? applyNumField(cur.xpEarned, update.xpEarned)
                : cur.xpEarned,
            updatedAt: new Date(),
          };
          simDb.dailySkills[idx] = updated;
          return { ...updated };
        }
        return await mPrisma.dailySkillPractice.create({ data: create });
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (const r of simDb.dailySkills) {
          if (r.userId !== where.userId || r.skill !== where.skill || r.date !== where.date) {
            continue;
          }
          if (where.xpEarned?.lte !== undefined && !(r.xpEarned <= where.xpEarned.lte)) {
            continue;
          }
          r.xpEarned =
            data.xpEarned !== undefined ? applyNumField(r.xpEarned, data.xpEarned) : r.xpEarned;
          r.minutes =
            data.minutes !== undefined ? applyNumField(r.minutes, data.minutes) : r.minutes;
          r.updatedAt = new Date();
          count += 1;
        }
        return { count };
      }),
    },
    examAttempt: {
      findFirst: vi.fn(async () => null),
      findMany: vi.fn(async () => []),
    },
    listeningProgress: {
      findFirst: vi.fn(async () => null),
      findMany: vi.fn(async () => []),
    },
    userVocabulary: {
      findFirst: vi.fn(async () => null),
      findMany: vi.fn(async () => []),
    },
    ephemeralState: {
      findUnique: vi.fn(async ({ where }: any) => simDb.ephemeralStates.get(where.key) ?? null),
      upsert: vi.fn(async ({ where, create }: any) => {
        simDb.ephemeralStates.set(where.key, {
          valueJson: create.valueJson,
          expiresAt: create.expiresAt,
        });
        return create;
      }),
      delete: vi.fn(async ({ where }: any) => {
        simDb.ephemeralStates.delete(where.key);
        return {};
      }),
    },
    $queryRawUnsafe: vi.fn(async () => []),
    $executeRawUnsafe: vi.fn(async () => 1),
    $transaction: vi.fn(async (fn: (tx: any) => Promise<any>) => {
      const snapProfiles = new Map(
        Array.from(simDb.profiles.entries()).map(([k, v]) => [k, { ...v }])
      );
      const snapDaily = simDb.dailySkills.map((r) => ({ ...r }));
      try {
        return await fn(mPrisma);
      } catch (err) {
        simDb.profiles = snapProfiles;
        simDb.dailySkills = snapDaily;
        throw err;
      }
    }),
  };
  return { mockPrisma: mPrisma };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T,>(fn: () => Promise<T>) => {
    try {
      return await fn();
    } catch {
      return null;
    }
  },
  withPrismaRetry: async <T,>(fn: () => Promise<T>) => fn(),
  handlePrismaError: (e: any) => ({ error: e?.message || "DB Error", status: 500 }),
}));

import { hashPassword } from "@/infrastructure/auth/password";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { POST as postActivityAward } from "@/app/api/user/activity-award/route";
import { POST as postSkillPractice } from "@/app/api/user/skill-practice/route";
import { POST as postAiChat } from "@/app/api/ai/chat/route";
import { POST as postAiSessions } from "@/app/api/ai/sessions/route";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import {
  flushXpTelemetryQueue,
  getXpQueueStorageKey,
  hydrateAndFlushXpQueue,
  resetXpTelemetryQueue,
  TELEMETRY_QUEUE_TTL_MS,
} from "@/stores/telemetryQueue";
import { useNotificationStore } from "@/stores/notificationStore";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";
import { DashboardAiTutorWidget } from "@/features/dashboard/components/DashboardAiTutorWidget";

function makeProfile(overrides: Partial<SimProfile> = {}): SimProfile {
  return {
    id: overrides.id || "u_p0_1",
    email: overrides.email || "learner@xpenglish.vn",
    username: overrides.username || "learner1",
    fullName: overrides.fullName || "Learner One",
    role: overrides.role || "USER",
    passwordHash:
      overrides.passwordHash !== undefined ? overrides.passwordHash : hashPassword("OldPass123!"),
    totalXp: overrides.totalXp ?? 0,
    level: overrides.level ?? 1,
    title: overrides.title || "Tân Binh",
    coins: overrides.coins ?? 100,
    minutesStudied: overrides.minutesStudied ?? 0,
    currentStreak: overrides.currentStreak ?? 0,
    longestStreak: overrides.longestStreak ?? 0,
    streakFreezes: overrides.streakFreezes ?? 0,
    isPremium: overrides.isPremium ?? false,
    doubleXpUntil: overrides.doubleXpUntil ?? null,
    updatedAt: new Date(),
  };
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
  };
}

describe("PR2 XP Economy Regression — R7, D2, D3, D9, D16, D7 & Cap Notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    simDb.profiles.clear();
    simDb.dailySkills = [];
    simDb.ephemeralStates.clear();
    simDb.aiSessions.clear();
    simDb.failNextProfileUpdate = false;
    memoryCache.invalidatePattern(".*");
    resetXpTelemetryQueue();
    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
    const rlStore = (globalThis as any).__sharedRateLimiterStore as Map<string, unknown> | undefined;
    rlStore?.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("R7: stops unverified Coins, enforces 12/min rate limit & 500 XP/180m daily cap across activity-award, skill-practice & ai/sessions", async () => {
    const pwdHash = hashPassword("Pass123!");
    const uid = "u_r7_abuser";
    simDb.profiles.set(uid, makeProfile({ id: uid, passwordHash: pwdHash, coins: 50, totalXp: 0 }));
    const cookie = `xp_voca_session=${issueAuthSessionToken({ id: uid, role: "USER", passwordHash: pwdHash })}`;

    const results: Array<{ status: number; quotaReached?: boolean }> = [];
    for (let i = 0; i < 14; i++) {
      const res = await postActivityAward(
        new Request("http://localhost/api/user/activity-award", {
          method: "POST",
          headers: { cookie, "Content-Type": "application/json" },
          body: JSON.stringify({ xp: 100, coins: 50, minutes: 60, skill: "checkin" }),
        })
      );
      const json = await res.json().catch(() => null);
      results.push({ status: res.status, quotaReached: json?.quotaReached });
    }
    expect(results.slice(0, 10).every((r) => r.status === 200 && !r.quotaReached)).toBe(true);
    expect(results.slice(10, 12)).toEqual([
      { status: 200, quotaReached: true },
      { status: 200, quotaReached: true },
    ]);
    expect(results.slice(12).map((r) => r.status)).toEqual([429, 429]);
    expect(simDb.profiles.get(uid)!.totalXp).toBe(500);
    expect(simDb.dailySkills.some((r) => r.skill === "checkin")).toBe(false);

    const spRes1 = await postSkillPractice(
      new Request("http://localhost/api/user/skill-practice", {
        method: "POST",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify({ skill: "vocab", minutes: 240, xp: 150 }),
      })
    );
    expect(spRes1.status).toBe(200);
    const spJson1 = await spRes1.json();
    expect(spJson1.quotaReached).toBe(true);
    expect(spJson1.data.addedXp).toBe(0);
    expect(spJson1.data.addedMinutes).toBe(0);
    expect(simDb.profiles.get(uid)!.totalXp).toBe(500);

    const emptySessRes = await postAiSessions(
      new Request("http://localhost/api/ai/sessions", {
        method: "POST",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "fake_empty_1",
          mode: "conversation",
          messages: [],
          timeSpentSeconds: 5,
          xpEarned: 80,
          status: "COMPLETED",
        }),
      })
    );
    expect(emptySessRes.status).toBe(200);
    expect((await emptySessRes.json()).xpAwarded).toBe(0);
    expect(simDb.profiles.get(uid)!.totalXp).toBe(500);
  });

  it("D16 + D7 + D2: ai/chat hard-caps 50 XP/day sequentially/concurrently & widget shows cap notice instead of phantom XP", async () => {
    const pwdHash = hashPassword("Pass123!");
    const uid = "u_ai_cap";
    simDb.profiles.set(uid, makeProfile({ id: uid, passwordHash: pwdHash, totalXp: 0 }));
    const cookie = `xp_voca_session=${issueAuthSessionToken({ id: uid, role: "USER", passwordHash: pwdHash })}`;

    const responses = await Promise.all(
      Array.from({ length: 8 }, (_, idx) =>
        postAiChat(
          new Request("http://localhost/api/ai/chat", {
            method: "POST",
            headers: {
              cookie,
              "x-forwarded-for": `10.1.0.${idx + 1}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              mode: "quick_ask",
              messages: [{ role: "user", text: "affect vs effect" }],
            }),
          })
        ).then((r) => r.json())
      )
    );
    const totalAwarded = responses.reduce((s, j) => s + (j.xpAwarded || 0), 0);
    expect(totalAwarded).toBe(50);
    expect(responses.some((j) => j.xpCapReached === true)).toBe(true);
    expect(simDb.profiles.get(uid)!.totalXp).toBe(50);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ success: true, reply: "Affect is a verb.", xpAwarded: 0, xpCapReached: true }),
      }))
    );
    const onXpAwarded = vi.fn();
    render(<DashboardAiTutorWidget onXpAwarded={onXpAwarded} />);
    fireEvent.change(screen.getByLabelText("Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật"), {
      target: { value: "affect vs effect" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Gửi câu hỏi" }));
    });
    expect(screen.getByText("Phản hồi từ AI")).toBeDefined();
    expect(onXpAwarded).not.toHaveBeenCalled();
    expect(
      useNotificationStore.getState().toasts.some((t) => /50 XP AI hôm nay/i.test(t.title))
    ).toBe(true);
  });

  it("D3: check-in, challenge claim, and AI quick ask never trigger secondary /activity-award or /skill-practice POSTs", async () => {
    const calledUrls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        calledUrls.push(url);
        if (url === "/api/dashboard/overview") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                checkin: { isCheckedInToday: false, activeDaysInWeek: [], checkedInDaysInWeek: [] },
                challenges: [{ id: "learn_words", title: "Học 5 từ", progress: 5, target: 5, xpReward: 15, coinReward: 10 }],
              },
            }),
          };
        }
        if (url === "/api/user/daily-checkin") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: { currentStreak: 1, longestStreak: 1, totalXp: 15, coins: 120 },
            }),
          };
        }
        if (url === "/api/user/challenges/claim") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: { totalXp: 30, level: 1, title: "Tân Binh", coins: 130 },
            }),
          };
        }
        return { ok: true, json: async () => ({ success: true }) };
      })
    );

    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_d3_check",
        email: "d3@xp.vn",
        username: "d3",
        fullName: "D3",
        totalXp: 0,
        currentStreak: 0,
        longestStreak: 0,
        minutesStudied: 0,
        wordsLearned: 0,
      },
      isAuthenticated: true,
    });

    const { result } = renderHook(() => useDashboardOverview());
    await act(async () => {
      await result.current.handleCheckIn();
      await result.current.handleClaimChallenge("learn_words", 15, 10);
      result.current.handleAiXpAwarded(10, { totalXp: 40, level: 1, title: "Tân Binh", coins: 130 });
      useUserStore.getState().awardCoins(50);
    });

    expect(calledUrls.some((u) => u.includes("/api/user/activity-award"))).toBe(false);
    expect(calledUrls.some((u) => u.includes("/api/user/skill-practice"))).toBe(false);
    expect(calledUrls).toContain("/api/user/daily-checkin");
    expect(calledUrls).toContain("/api/user/challenges/claim");
  });

  it("D9: conditional updateMany awards level-up coin bonus strictly ONCE across concurrent calls & rolls back on error", async () => {
    const pwdHash = hashPassword("Pass123!");
    const uid = "u_d9_race";
    simDb.profiles.set(uid, makeProfile({ id: uid, passwordHash: pwdHash, totalXp: 90, level: 1, coins: 0 }));
    const cookie = `xp_voca_session=${issueAuthSessionToken({ id: uid, role: "USER", passwordHash: pwdHash })}`;

    const results = await Promise.all(
      [1, 2, 3].map(() =>
        postActivityAward(
          new Request("http://localhost/api/user/activity-award", {
            method: "POST",
            headers: { cookie, "Content-Type": "application/json" },
            body: JSON.stringify({ xp: 20, coins: 50, minutes: 5, skill: "vocab" }),
          })
        ).then((r) => r.json())
      )
    );

    expect(results.filter((r) => r.data?.levelUp === true)).toHaveLength(1);
    const prof = simDb.profiles.get(uid)!;
    expect(prof.level).toBe(2);
    expect(prof.coins).toBe(200);

    const uidRollback = "u_d9_rollback";
    simDb.profiles.set(uidRollback, makeProfile({ id: uidRollback, passwordHash: pwdHash, totalXp: 0, coins: 0 }));
    const cookieRb = `xp_voca_session=${issueAuthSessionToken({ id: uidRollback, role: "USER", passwordHash: pwdHash })}`;
    simDb.failNextProfileUpdate = true;
    const rbRes = await postActivityAward(
      new Request("http://localhost/api/user/activity-award", {
        method: "POST",
        headers: { cookie: cookieRb, "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 20, minutes: 5, skill: "vocab" }),
      })
    );
    const rbJson = await rbRes.json();
    expect(rbRes.status).toBeGreaterThanOrEqual(500);
    expect(rbJson.data ?? null).toBeNull();
    expect(simDb.profiles.get(uidRollback)!.totalXp).toBe(0);
    expect(simDb.dailySkills.filter((r) => r.userId === uidRollback)).toHaveLength(0);
  });

  it("Batch Queue & Item 4 UI Notifications: batches by skill, chunks <=50 XP, persists to localStorage, flushes on page exit, retries 429 & reverts on quotaReached", async () => {
    const uid = "usr_cap_toast_1";
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: uid,
        totalXp: 100,
        coins: 50,
        minutesStudied: 20,
      },
      isAuthenticated: true,
    });

    // 1. Batching + 50 XP chunking: 5 rapid dictation clicks (15 XP each = 75 XP total) -> 2 chunked POSTs (50 + 25)
    const sentPayloads: Array<{ xp?: number; minutes?: number; skill: string; keepalive?: boolean }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (String(_url).includes("/api/user/activity-award")) {
          const parsed = JSON.parse(String(init?.body || "{}"));
          sentPayloads.push({ ...parsed, keepalive: init?.keepalive });
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: { totalXp: 175, level: 2, title: "Beginner", coins: 250, minutesStudied: 20 },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      })
    );

    await act(async () => {
      for (let i = 0; i < 5; i++) {
        useUserStore.getState().awardXp(15, "dictation");
      }
      await new Promise((r) => setTimeout(r, 30));
      await flushXpTelemetryQueue(uid);
    });

    expect(sentPayloads).toHaveLength(2);
    expect(sentPayloads[0]).toMatchObject({ xp: 50, skill: "dictation" });
    expect(sentPayloads[1]).toMatchObject({ xp: 25, skill: "dictation" });
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toBeNull();

    // 2. Crash recovery + visibilitychange/pagehide keepalive flush from persisted localStorage
    resetXpTelemetryQueue(uid);
    localStorage.setItem(
      getXpQueueStorageKey(uid),
      JSON.stringify({ vocab: { xp: 20, minutes: 3, lastFlush: 0, retries: 0 } })
    );
    sentPayloads.length = 0;
    await act(async () => {
      hydrateAndFlushXpQueue(uid);
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(sentPayloads).toHaveLength(1);
    expect(sentPayloads[0]).toMatchObject({ xp: 20, minutes: 3, skill: "vocab" });
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toBeNull();

    // Verify pagehide fires keepalive fetch
    useUserStore.getState().awardXp(10, "vocab");
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toContain('"vocab"');
    sentPayloads.length = 0;
    window.dispatchEvent(new Event("pagehide"));
    await new Promise((r) => setTimeout(r, 20));
    expect(sentPayloads.some((p) => p.xp === 10 && p.keepalive === true)).toBe(true);
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toBeNull();

    // 3. HTTP 429 notifies warning toast and preserves chunk in localStorage for retry
    resetXpTelemetryQueue(uid);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ error: "Bạn đang gửi yêu cầu nhận thưởng quá nhanh. Vui lòng chờ giây lát." }),
          { status: 429, headers: { "content-type": "application/json" } }
        )
      )
    );
    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
    useUserStore.getState().awardXp(20, "vocab");
    await flushXpTelemetryQueue(uid);
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toContain('"retries":1');
    expect(
      useNotificationStore.getState().toasts.some((t) => t.type === "warning" && /quá nhanh/i.test(t.title))
    ).toBe(true);

    // 4. quotaReached clears persisted queue, reverts unconfirmed XP/minutes, and displays daily limit toast
    resetXpTelemetryQueue(uid);
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: uid,
        totalXp: 175,
        minutesStudied: 20,
      },
      isAuthenticated: true,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            success: true,
            quotaReached: true,
            message: "Đã đạt giới hạn ghi nhận tự động trong ngày.",
            data: { awardedXp: 0, awardedCoins: 0, awardedMinutes: 0 },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )
      )
    );

    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
    useUserStore.getState().addPracticeTime(5, "speaking");
    await flushXpTelemetryQueue(uid);
    expect(useUserStore.getState().user?.minutesStudied).toBe(20);
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toBeNull();
    expect(
      useNotificationStore.getState().toasts.some((t) => t.type === "info" && /giới hạn/i.test(t.title))
    ).toBe(true);

    // 5. TTL 24h: expired buckets (>24h) are purged while fresh & legacy buckets without updatedAt flush cleanly
    resetXpTelemetryQueue(uid);
    const nowTs = Date.now();
    localStorage.setItem(
      getXpQueueStorageKey(uid),
      JSON.stringify({
        dictation: {
          xp: 35,
          minutes: 4,
          lastFlush: nowTs - TELEMETRY_QUEUE_TTL_MS - 120_000,
          retries: 1,
          updatedAt: nowTs - TELEMETRY_QUEUE_TTL_MS - 60_000,
        },
        speaking: {
          xp: 15,
          minutes: 2,
          lastFlush: nowTs - 60_000,
          retries: 0,
          updatedAt: nowTs - 60_000,
        },
        writing: {
          xp: 10,
          minutes: 1,
          lastFlush: 0,
          retries: 0,
        },
      })
    );
    sentPayloads.length = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (String(_url).includes("/api/user/activity-award")) {
          const parsed = JSON.parse(String(init?.body || "{}"));
          sentPayloads.push(parsed);
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: { totalXp: 200, level: 2, title: "Beginner", coins: 250, minutesStudied: 23 },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      })
    );

    await act(async () => {
      hydrateAndFlushXpQueue(uid);
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(sentPayloads.some((p) => p.skill === "dictation")).toBe(false);
    expect(sentPayloads.some((p) => p.skill === "speaking" && p.xp === 15)).toBe(true);
    expect(sentPayloads.some((p) => p.skill === "writing" && p.xp === 10)).toBe(true);
    expect(localStorage.getItem(getXpQueueStorageKey(uid))).toBeNull();

    // Verify enqueue stamps updatedAt
    useUserStore.getState().awardXp(12, "vocab");
    const persistedAfterEnqueue = JSON.parse(localStorage.getItem(getXpQueueStorageKey(uid)) || "{}");
    expect(typeof persistedAfterEnqueue.vocab?.updatedAt).toBe("number");
  });
});
