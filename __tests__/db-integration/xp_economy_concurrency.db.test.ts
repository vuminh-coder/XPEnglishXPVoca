import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "@/prisma/seedGuard";
import { hashPassword } from "@/infrastructure/auth/password";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { POST as postActivityAward } from "@/app/api/user/activity-award/route";
import { POST as postSkillPractice } from "@/app/api/user/skill-practice/route";
import { POST as postAiChat } from "@/app/api/ai/chat/route";
import { POST as postAiSessions } from "@/app/api/ai/sessions/route";
import { recordConversationFirstGenuineTurn } from "@/infrastructure/security/aiSessionTimer";
import {
  MAX_AI_CONVERSATION_SESSION_XP,
  MAX_DAILY_AI_SESSION_XP,
} from "@/shared/constants/aiConversationXp";
import { calculateLevelFromXp } from "@/shared/utils/xp";
import { getLocalDateString } from "@/shared/utils/dateUtils";

const IS_CI = process.env.CI === "true" || process.env.CI === "1";
const RUN_DB_INTEGRATION = process.env.RUN_DB_INTEGRATION === "true";
const HAS_DATABASE_URL = Boolean(process.env.DATABASE_URL?.trim());

if (IS_CI && !HAS_DATABASE_URL) {
  throw new Error(
    "[db-integration] CI=true nhưng thiếu DATABASE_URL. Không thể bỏ qua bài kiểm thử tích hợp PostgreSQL."
  );
}

describe("CI DB Integration Guard (PR2 XP Economy)", () => {
  it("enforces vitest-db-guard and fails fast in CI when DATABASE_URL is absent", () => {
    expect(() => assertSafeVitestDatabaseEnvironment()).not.toThrow();
    if (IS_CI) {
      expect(HAS_DATABASE_URL).toBe(true);
    }
  });
});

describe.runIf(RUN_DB_INTEGRATION)(
  "PostgreSQL Real Integration — D9, D7/D16, R7 Concurrency & Quota Enforcement",
  () => {
    let realPrisma: PrismaClient;
    const createdUserIds: string[] = [];
    const createdEphemeralKeys: string[] = [];
    const createdSessionIds: string[] = [];
    const originalFetch = global.fetch;
    const originalGeminiKey = process.env.GEMINI_API_KEY;

    beforeAll(async () => {
      assertSafeVitestDatabaseEnvironment();
      if (!HAS_DATABASE_URL) {
        throw new Error("[db-integration] RUN_DB_INTEGRATION=true nhưng thiếu DATABASE_URL.");
      }
      realPrisma = new PrismaClient();
      await realPrisma.$connect();
    });

    beforeEach(() => {
      const rlStore = (globalThis as any).__sharedRateLimiterStore as Map<string, unknown> | undefined;
      rlStore?.clear();
      process.env.GEMINI_API_KEY = "ci-mock-gemini-key";
      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          reply: "Affect is a verb, effect is a noun.",
                          suggestedWords: [],
                          suggestedPhrases: [],
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } }
          )
        )
      );
    });

    afterAll(async () => {
      global.fetch = originalFetch;
      if (originalGeminiKey !== undefined) {
        process.env.GEMINI_API_KEY = originalGeminiKey;
      } else {
        delete process.env.GEMINI_API_KEY;
      }

      if (realPrisma) {
        if (createdSessionIds.length > 0) {
          await realPrisma.aiPracticeSession
            .deleteMany({ where: { id: { in: createdSessionIds } } })
            .catch(() => {});
        }
        if (createdEphemeralKeys.length > 0) {
          await realPrisma.ephemeralState
            .deleteMany({ where: { key: { in: createdEphemeralKeys } } })
            .catch(() => {});
        }
        if (createdUserIds.length > 0) {
          await realPrisma.profile
            .deleteMany({ where: { id: { in: createdUserIds } } })
            .catch(() => {});
        }
        await realPrisma.$disconnect();
      }
    });

    async function seedRealUser(opts: {
      suffix: string;
      totalXp?: number;
      level?: number;
      coins?: number;
    }) {
      const uid = `it_xp_${Date.now()}_${opts.suffix}`;
      const pwdHash = hashPassword("IntegrationPass1!");
      const profile = await realPrisma.profile.create({
        data: {
          id: uid,
          email: `${uid}@xpenglish.test`,
          username: uid.slice(0, 32),
          fullName: "Integration Tester",
          role: "USER",
          passwordHash: pwdHash,
          totalXp: opts.totalXp ?? 0,
          level: opts.level ?? 1,
          title: "Newbie",
          coins: opts.coins ?? 0,
          minutesStudied: 0,
          currentStreak: 0,
          longestStreak: 0,
          streakFreezes: 0,
        },
      });
      createdUserIds.push(uid);
      const todayStr = getLocalDateString(new Date());
      createdEphemeralKeys.push(
        `telemetry_quota:${uid}:${todayStr}`,
        `ai_session_daily:${uid}:${todayStr}`
      );
      const token = issueAuthSessionToken({
        id: profile.id,
        email: profile.email,
        username: profile.username,
        role: profile.role,
        passwordHash: profile.passwordHash,
      });
      return { profile, cookie: `xp_voca_session=${token}`, todayStr };
    }

    it("D9 (Real Postgres): 4 concurrent level-threshold requests increment totalXp strictly accurately and award level-up coins ONCE", async () => {
      const { profile, cookie } = await seedRealUser({
        suffix: "d9",
        totalXp: 80,
        level: 1,
        coins: 100,
      });

      const responses = await Promise.all(
        [1, 2, 3, 4].map(() =>
          postActivityAward(
            new Request("http://localhost/api/user/activity-award", {
              method: "POST",
              headers: { cookie, "Content-Type": "application/json" },
              body: JSON.stringify({ xp: 30, coins: 999, minutes: 5, skill: "vocab" }),
            })
          )
        )
      );

      for (const res of responses) {
        expect(res.status).toBe(200);
      }
      const payloads = await Promise.all(responses.map((r) => r.json()));
      const levelUpWins = payloads.filter((p) => p.data?.levelUp === true).length;
      expect(levelUpWins).toBe(1);

      const finalProfile = await realPrisma.profile.findUniqueOrThrow({
        where: { id: profile.id },
      });
      expect(finalProfile.totalXp).toBe(200);
      expect(finalProfile.level).toBe(calculateLevelFromXp(200).level);
      // Initial 100 + exactly 1x Level 2 bonus (200 coins); client coins=999 ignored
      expect(finalProfile.coins).toBe(300);
      expect(finalProfile.minutesStudied).toBe(20);
    });

    it("D7/D16 (Real Postgres): 10 concurrent ai/chat requests handle upsert P2002 safely and never exceed 50 XP/day", async () => {
      const { profile, cookie, todayStr } = await seedRealUser({
        suffix: "d7_d16",
        totalXp: 0,
        level: 1,
      });

      const responses = await Promise.all(
        Array.from({ length: 10 }, (_, idx) =>
          postAiChat(
            new Request("http://localhost/api/ai/chat", {
              method: "POST",
              headers: {
                cookie,
                "x-forwarded-for": `10.90.0.${idx + 1}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                mode: "quick_ask",
                messages: [{ role: "user", text: "Difference between affect and effect?" }],
              }),
            })
          )
        )
      );

      for (const res of responses) {
        expect(res.status).toBe(200);
      }
      const bodies = await Promise.all(responses.map((r) => r.json()));
      const totalReturnedXp = bodies.reduce((sum, b) => sum + (Number(b.xpAwarded) || 0), 0);
      expect(totalReturnedXp).toBeLessThanOrEqual(50);
      expect(totalReturnedXp).toBe(50);

      const dbSkill = await realPrisma.dailySkillPractice.findUniqueOrThrow({
        where: {
          userId_skill_date: { userId: profile.id, skill: "ai_ask", date: todayStr },
        },
      });
      expect(dbSkill.xpEarned).toBe(50);

      const dbProfile = await realPrisma.profile.findUniqueOrThrow({
        where: { id: profile.id },
      });
      expect(dbProfile.totalXp).toBe(50);
    });

    it("R7 (Real Postgres): enforces 12/min RL, 500 XP/180m telemetry quota in ephemeral_states, and 480 XP/day AI sessions ceiling", async () => {
      const { profile, cookie } = await seedRealUser({
        suffix: "r7",
        totalXp: 0,
        coins: 0,
      });

      // 1. Send 13 requests within 1m (12/min RL + 500 XP / 180 min daily quota)
      // Reqs 1..10 grant 50 XP / <=180m total -> Reqs 11..12 hit quotaReached (still <12 RL) -> Req 13 hits 429
      const awardBodies: Array<{ status: number; quotaReached?: boolean }> = [];
      for (let i = 0; i < 13; i++) {
        const res = await postActivityAward(
          new Request("http://localhost/api/user/activity-award", {
            method: "POST",
            headers: { cookie, "Content-Type": "application/json" },
            body: JSON.stringify({ xp: 50, coins: 500, minutes: 30, skill: "vocab" }),
          })
        );
        const json = await res.json().catch(() => null);
        awardBodies.push({ status: res.status, quotaReached: json?.quotaReached });
      }
      expect(awardBodies.slice(0, 10).map((b) => b.status)).toEqual(new Array(10).fill(200));
      expect(awardBodies[10]).toEqual({ status: 200, quotaReached: true });
      expect(awardBodies[11]).toEqual({ status: 200, quotaReached: true });
      expect(awardBodies[12].status).toBe(429);

      const afterAward = await realPrisma.profile.findUniqueOrThrow({
        where: { id: profile.id },
      });
      expect(afterAward.totalXp).toBe(500);
      expect(afterAward.minutesStudied).toBe(180);
      // Crossing Lv2 (100 XP -> +200), Lv3 (250 XP -> +300), Lv4 (450 XP -> +400) = 900 coins; client coins=500 ignored
      expect(afterAward.coins).toBe(900);

      // 2. Subsequent skill-practice hits shared daily ceiling (500 XP / 180m -> quotaReached: true, 0 added)
      const spRes = await postSkillPractice(
        new Request("http://localhost/api/user/skill-practice", {
          method: "POST",
          headers: { cookie, "Content-Type": "application/json" },
          body: JSON.stringify({ skill: "writing", minutes: 30, xp: 60 }),
        })
      );
      expect(spRes.status).toBe(200);
      const spJson = await spRes.json();
      expect(spJson.quotaReached).toBe(true);
      expect(spJson.data.addedXp).toBe(0);
      expect(spJson.data.addedMinutes).toBe(0);

      // 3. AI sessions daily ceiling (240 XP max: 5 sessions x 45 XP = 225, 6th = 15 XP -> 240, 7th = 0 XP quotaReached)
      expect(MAX_DAILY_AI_SESSION_XP).toBe(240);
      expect(MAX_AI_CONVERSATION_SESSION_XP).toBe(45);
      const sessIds = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].map(
        (tag) => `it_sess_${Date.now()}_${tag}`
      );
      createdSessionIds.push(...sessIds);
      const validMessages = [
        { role: "user", text: "Hello Alex, my favorite hobby is reading science books every evening." },
        { role: "user", text: "I also enjoy jogging around the peaceful park because it keeps me energetic." },
        { role: "user", text: "On weekends I usually visit local museums and cook delicious meals." },
        { role: "user", text: "What hobbies do you recommend for improving spoken English fluency?" },
        { role: "user", text: "That sounds wonderful, thank you for sharing helpful advice today!" },
      ];

      let totalAiSessionXp = 0;
      for (let i = 0; i < sessIds.length; i++) {
        const sessionId = sessIds[i];
        createdEphemeralKeys.push(`ai_conv_first_turn:${profile.id}:${sessionId}`);
        await recordConversationFirstGenuineTurn(profile.id, sessionId, Date.now() - 25_000);
        const sessRes = await postAiSessions(
          new Request("http://localhost/api/ai/sessions", {
            method: "POST",
            headers: { cookie, "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId,
              mode: "conversation",
              topicId: "free_talk",
              messages: validMessages,
              timeSpentSeconds: 180,
              xpEarned: 80,
              status: "COMPLETED",
            }),
          })
        );
        expect(sessRes.status).toBe(200);
        const sessJson = await sessRes.json();
        totalAiSessionXp += Number(sessJson.xpAwarded) || 0;
        if (i < 5) {
          expect(sessJson.xpAwarded).toBe(45);
        } else if (i === 5) {
          expect(sessJson.xpAwarded).toBe(15);
        } else {
          expect(sessJson.quotaReached).toBe(true);
          expect(sessJson.xpAwarded).toBe(0);
        }
      }
      expect(totalAiSessionXp).toBe(240);
    });
  }
);
