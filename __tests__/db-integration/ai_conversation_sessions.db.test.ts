import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "@/prisma/seedGuard";
import { hashPassword } from "@/infrastructure/auth/password";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { POST as postAiSessions, DELETE as deleteAiSessions } from "@/app/api/ai/sessions/route";
import { recordConversationFirstGenuineTurn } from "@/infrastructure/security/aiSessionTimer";
import { getLocalDateString } from "@/shared/utils/dateUtils";

const IS_CI = process.env.CI === "true" || process.env.CI === "1";
const RUN_DB_INTEGRATION = process.env.RUN_DB_INTEGRATION === "true";
const HAS_DATABASE_URL = Boolean(process.env.DATABASE_URL?.trim());

if (IS_CI && !HAS_DATABASE_URL) {
  throw new Error(
    "[db-integration] CI=true nhưng thiếu DATABASE_URL. Không thể bỏ qua bài kiểm thử tích hợp PostgreSQL cho Hội thoại AI."
  );
}

describe("CI DB Integration Guard (AI Conversation Sessions)", () => {
  it("fails fast when CI=true and DATABASE_URL is absent, and enforces vitest-db-guard", () => {
    expect(() => assertSafeVitestDatabaseEnvironment()).not.toThrow();
    if (IS_CI) {
      expect(HAS_DATABASE_URL).toBe(true);
    }
  });
});

describe.runIf(RUN_DB_INTEGRATION)(
  "PostgreSQL Real Integration — AI Conversation Race, WHERE Non-Match, Cross-User Delete & Full Tx Rollback",
  () => {
    let realPrisma: PrismaClient;
    const createdUserIds: string[] = [];
    const createdSessionIds: string[] = [];
    const createdEphemeralKeys: string[] = [];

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
    });

    afterAll(async () => {
      if (realPrisma) {
        if (createdSessionIds.length > 0) {
          await realPrisma
            .$executeRawUnsafe(
              `DELETE FROM ai_practice_sessions WHERE id = ANY($1::text[])`,
              createdSessionIds
            )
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

    async function seedRealUser(suffix: string) {
      const uid = `it_aiconv_${Date.now()}_${suffix}`;
      const pwdHash = hashPassword("IntegrationPass1!");
      const profile = await realPrisma.profile.create({
        data: {
          id: uid,
          email: `${uid}@xpenglish.test`,
          username: uid.slice(0, 32),
          fullName: "AI Conv Postgres Tester",
          role: "USER",
          passwordHash: pwdHash,
          totalXp: 0,
          level: 1,
          title: "Newbie",
          coins: 0,
          minutesStudied: 0,
          currentStreak: 0,
          longestStreak: 0,
          streakFreezes: 0,
        },
      });
      createdUserIds.push(uid);
      const todayStr = getLocalDateString(new Date());
      createdEphemeralKeys.push(`ai_session_daily:${uid}:${todayStr}`);
      const token = issueAuthSessionToken({
        id: profile.id,
        email: profile.email,
        username: profile.username,
        role: profile.role,
        passwordHash: profile.passwordHash,
      });
      return { profile, cookie: `xp_voca_session=${token}`, todayStr };
    }

    const fluentRestaurantMessages = [
      { id: "u1", role: "user", text: "Hello, could I order the grilled salmon salad please?" },
      { id: "u2", role: "user", text: "I prefer cold sparkling water with a slice of fresh lemon." },
      { id: "u3", role: "user", text: "Everything tastes delicious and the service is super friendly." },
      { id: "u4", role: "user", text: "Could you bring the bill so I can pay by credit card?" },
    ];

    it("Case 1 (Real Postgres): two concurrent COMPLETED posts for same session allow strictly ONE winner (+45 XP, 0 minutesStudied)", async () => {
      const { profile, cookie, todayStr } = await seedRealUser("race");
      const sessionId = `it_pg_race_${Date.now()}`;
      createdSessionIds.push(sessionId);
      createdEphemeralKeys.push(`ai_conv_first_turn:${profile.id}:${sessionId}`);
      await recordConversationFirstGenuineTurn(profile.id, sessionId, Date.now() - 25_000);

      const makeReq = () =>
        new Request("http://localhost/api/ai/sessions", {
          method: "POST",
          headers: { cookie, "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            mode: "conversation",
            topicId: "at1",
            messages: fluentRestaurantMessages,
            overallScore: 95,
            grade: "S",
            timeSpentSeconds: 180,
            xpEarned: 45,
            status: "COMPLETED",
          }),
        });

      const [resA, resB] = await Promise.all([postAiSessions(makeReq()), postAiSessions(makeReq())]);
      expect(resA.status).toBe(200);
      expect(resB.status).toBe(200);
      const [jsonA, jsonB] = await Promise.all([resA.json(), resB.json()]);

      expect([jsonA.xpAwarded, jsonB.xpAwarded].sort((a, b) => a - b)).toEqual([0, 45]);

      const dbProfile = await realPrisma.profile.findUniqueOrThrow({ where: { id: profile.id } });
      expect(dbProfile.totalXp).toBe(45);
      expect(dbProfile.minutesStudied).toBe(0);

      const dbSkill = await realPrisma.dailySkillPractice.findUniqueOrThrow({
        where: { userId_skill_date: { userId: profile.id, skill: "speaking", date: todayStr } },
      });
      expect(dbSkill.xpEarned).toBe(45);
      expect(dbSkill.minutes).toBe(0);

      const sessionRows = await realPrisma.$queryRawUnsafe<
        Array<{ status: string; xp_earned: number; time_spent_seconds: number }>
      >(`SELECT status, xp_earned, time_spent_seconds FROM ai_practice_sessions WHERE id = $1`, sessionId);
      expect(sessionRows).toHaveLength(1);
      expect(sessionRows[0].status).toBe("COMPLETED");
      expect(sessionRows[0].xp_earned).toBe(45);
      expect(sessionRows[0].time_spent_seconds).toBe(180);
    });

    it("Case 2 (Real Postgres): unmatched WHERE (already COMPLETED or foreign userId returning 0 rows) is handled safely with 403/0 XP", async () => {
      const owner = await seedRealUser("where_owner");
      const intruder = await seedRealUser("where_intruder");
      const sessionId = `it_pg_where_${Date.now()}`;
      createdSessionIds.push(sessionId);
      createdEphemeralKeys.push(
        `ai_conv_first_turn:${owner.profile.id}:${sessionId}`,
        `ai_conv_first_turn:${intruder.profile.id}:${sessionId}`
      );
      await recordConversationFirstGenuineTurn(owner.profile.id, sessionId, Date.now() - 25_000);
      await recordConversationFirstGenuineTurn(intruder.profile.id, sessionId, Date.now() - 25_000);

      // Owner completes session first
      const firstRes = await postAiSessions(
        new Request("http://localhost/api/ai/sessions", {
          method: "POST",
          headers: { cookie: owner.cookie, "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            mode: "conversation",
            topicId: "at1",
            messages: fluentRestaurantMessages,
            timeSpentSeconds: 150,
            xpEarned: 45,
            status: "COMPLETED",
          }),
        })
      );
      expect(firstRes.status).toBe(200);
      expect((await firstRes.json()).xpAwarded).toBe(45);

      // 2a: Owner posts IN_PROGRESS draft after COMPLETED -> WHERE status <> 'COMPLETED' returns 0 rows, stays COMPLETED
      const staleDraftRes = await postAiSessions(
        new Request("http://localhost/api/ai/sessions", {
          method: "POST",
          headers: { cookie: owner.cookie, "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            mode: "conversation",
            messages: [],
            timeSpentSeconds: 5,
            xpEarned: 0,
            status: "IN_PROGRESS",
          }),
        })
      );
      expect(staleDraftRes.status).toBe(200);

      // 2b: Intruder posts COMPLETED/IN_PROGRESS targeting owner's sessionId -> WHERE user_id = $2 returns 0 rows -> 403 Forbidden
      const hijackCompletedRes = await postAiSessions(
        new Request("http://localhost/api/ai/sessions", {
          method: "POST",
          headers: { cookie: intruder.cookie, "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            mode: "conversation",
            topicId: "at1",
            messages: fluentRestaurantMessages,
            timeSpentSeconds: 200,
            xpEarned: 45,
            status: "COMPLETED",
          }),
        })
      );
      expect(hijackCompletedRes.status).toBe(403);

      const dbOwnerAfter = await realPrisma.profile.findUniqueOrThrow({ where: { id: owner.profile.id } });
      expect(dbOwnerAfter.totalXp).toBe(45);
      const dbIntruderAfter = await realPrisma.profile.findUniqueOrThrow({ where: { id: intruder.profile.id } });
      expect(dbIntruderAfter.totalXp).toBe(0);
    });

    it("Case 3 (Real Postgres): DELETE /api/ai/sessions rejects deleting another user's session with 403 and preserves row status", async () => {
      const owner = await seedRealUser("del_owner");
      const intruder = await seedRealUser("del_intruder");
      const sessionId = `it_pg_del_${Date.now()}`;
      createdSessionIds.push(sessionId);
      createdEphemeralKeys.push(`ai_conv_first_turn:${owner.profile.id}:${sessionId}`);
      await recordConversationFirstGenuineTurn(owner.profile.id, sessionId, Date.now() - 25_000);

      await postAiSessions(
        new Request("http://localhost/api/ai/sessions", {
          method: "POST",
          headers: { cookie: owner.cookie, "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            mode: "conversation",
            topicId: "at1",
            messages: fluentRestaurantMessages,
            timeSpentSeconds: 120,
            xpEarned: 45,
            status: "COMPLETED",
          }),
        })
      );

      // Intruder attempts DELETE on owner's session -> must be rejected with 403
      const delByIntruder = await deleteAiSessions(
        new Request(`http://localhost/api/ai/sessions?sessionId=${encodeURIComponent(sessionId)}`, {
          method: "DELETE",
          headers: { cookie: intruder.cookie },
        })
      );
      expect(delByIntruder.status).toBe(403);

      // Verify owner's row is still COMPLETED in Postgres
      const rowsStillLive = await realPrisma.$queryRawUnsafe<Array<{ status: string }>>(
        `SELECT status FROM ai_practice_sessions WHERE id = $1`,
        sessionId
      );
      expect(rowsStillLive).toEqual([{ status: "COMPLETED" }]);

      // Owner can delete their own session cleanly -> ARCHIVED
      const delByOwner = await deleteAiSessions(
        new Request(`http://localhost/api/ai/sessions?sessionId=${encodeURIComponent(sessionId)}`, {
          method: "DELETE",
          headers: { cookie: owner.cookie },
        })
      );
      expect(delByOwner.status).toBe(200);
      const rowsArchived = await realPrisma.$queryRawUnsafe<Array<{ status: string }>>(
        `SELECT status FROM ai_practice_sessions WHERE id = $1`,
        sessionId
      );
      expect(rowsArchived).toEqual([{ status: "ARCHIVED" }]);
    });

    it("Case 4 (Real Postgres): rolls back ai_practice_sessions + ephemeral_states + daily_skill_practice completely when mid-transaction FK/SQL fails", async () => {
      // Seed a user with an active valid session cookie, then delete their Profile row right before POST
      // so getAuthenticatedUserId (Wait: auth verifies user exists in DB -> use direct orphan token? Wait:
      // we can test a mid-transaction Postgres failure cleanly by inserting a profile, OR triggering a real
      // DB FK constraint inside tx by deleting profile concurrently / dropping to trigger PG 23503 after
      // ai_practice_sessions INSERT succeeds!). Wait: getAuthenticatedUserId checks profile existence in DB,
      // so instead, violate daily_skill_practice or check constraint inside tx? Wait:
      // Let's seed user, call POST while deleting profile via a tiny concurrent check? Better & 100% deterministic:
      // temporarily alter or add a deterministic constraint failure, OR delete profile right AFTER auth lookup!
      // Wait: deleting profile between getAuthenticatedUserId and dailySkillPractice.upsert is race-free via a PG trigger,
      // OR adding a clean temp BEFORE INSERT trigger on daily_skill_practice ONLY for this test sessionId/userId!
      const { profile, cookie, todayStr } = await seedRealUser("rollback");
      const sessionId = `it_pg_rb_${Date.now()}`;
      createdSessionIds.push(sessionId);
      createdEphemeralKeys.push(`ai_conv_first_turn:${profile.id}:${sessionId}`);
      await recordConversationFirstGenuineTurn(profile.id, sessionId, Date.now() - 25_000);

      // Install a real PostgreSQL trigger on daily_skill_practice scoped strictly to this test userId
      // that raises SQLSTATE P0001 MID-TRANSACTION AFTER `ai_practice_sessions` INSERT & `ephemeral_states` quota write succeed!
      const fnName = `fail_mid_tx_${profile.id.replace(/[^a-zA-Z0-9_]/g, "_")}`;
      await realPrisma.$executeRawUnsafe(`
        CREATE OR REPLACE FUNCTION ${fnName}() RETURNS trigger AS $$
        BEGIN
          IF NEW.user_id = '${profile.id}' THEN
            RAISE EXCEPTION 'Simulated mid-transaction Postgres failure' USING ERRCODE = 'P0001';
          END IF;
          RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
      `);
      await realPrisma.$executeRawUnsafe(
        `DROP TRIGGER IF EXISTS trg_${fnName} ON daily_skill_practice;`
      );
      await realPrisma.$executeRawUnsafe(`
        CREATE TRIGGER trg_${fnName}
          BEFORE INSERT OR UPDATE ON daily_skill_practice
          FOR EACH ROW EXECUTE FUNCTION ${fnName}();
      `);

      try {
        const res = await postAiSessions(
          new Request("http://localhost/api/ai/sessions", {
            method: "POST",
            headers: { cookie, "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId,
              mode: "conversation",
              topicId: "at1",
              messages: fluentRestaurantMessages,
              timeSpentSeconds: 180,
              xpEarned: 45,
              status: "COMPLETED",
            }),
          })
        );
        expect(res.status).toBeGreaterThanOrEqual(400);

        // Verify FULL Postgres rollback across ALL 3 tables written inside tx:
        // 1) ai_practice_sessions row inserted before trigger MUST be rolled back (0 rows)!
        const sessionRows = await realPrisma.$queryRawUnsafe<Array<{ id: string }>>(
          `SELECT id FROM ai_practice_sessions WHERE id = $1`,
          sessionId
        );
        expect(sessionRows).toHaveLength(0);

        // 2) ephemeral_states daily AI counter written inside tx MUST be rolled back (null or total 0)!
        const counterRow = await realPrisma.ephemeralState.findUnique({
          where: { key: `ai_session_daily:${profile.id}:${todayStr}` },
        });
        expect(counterRow).toBeNull();

        // 3) daily_skill_practice & profile MUST remain untouched!
        const skillRows = await realPrisma.dailySkillPractice.findMany({
          where: { userId: profile.id },
        });
        expect(skillRows).toHaveLength(0);
        const prof = await realPrisma.profile.findUniqueOrThrow({ where: { id: profile.id } });
        expect(prof.totalXp).toBe(0);
      } finally {
        await realPrisma
          .$executeRawUnsafe(`DROP TRIGGER IF EXISTS trg_${fnName} ON daily_skill_practice;`)
          .catch(() => {});
        await realPrisma
          .$executeRawUnsafe(`DROP FUNCTION IF EXISTS ${fnName}();`)
          .catch(() => {});
      }
    });
  }
);
