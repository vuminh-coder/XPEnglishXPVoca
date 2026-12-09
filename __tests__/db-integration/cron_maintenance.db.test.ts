import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "@/prisma/seedGuard";
import { GET as runCronMaintenance } from "@/app/api/cron/daily-maintenance/route";
import { resolveNextUnifiedStreak } from "@/infrastructure/services/streakService";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

const IS_CI = process.env.CI === "true" || process.env.CI === "1";
const RUN_DB_INTEGRATION = process.env.RUN_DB_INTEGRATION === "true";
const HAS_DATABASE_URL = Boolean(process.env.DATABASE_URL?.trim());

if (IS_CI && !HAS_DATABASE_URL) {
  throw new Error(
    "[db-integration] CI=true nhưng thiếu DATABASE_URL. Không thể bỏ qua bài kiểm thử tích hợp PostgreSQL."
  );
}

describe("CI DB Integration Guard (PR3 Cron Maintenance)", () => {
  it("enforces vitest-db-guard and fails fast in CI when DATABASE_URL is absent", () => {
    expect(() => assertSafeVitestDatabaseEnvironment()).not.toThrow();
    if (IS_CI) {
      expect(HAS_DATABASE_URL).toBe(true);
    }
  });
});

describe.runIf(RUN_DB_INTEGRATION)(
  "PostgreSQL Real Integration — CRON-01 Keyset Cursor, Idempotency & Return Invariant",
  () => {
    let realPrisma: PrismaClient;
    const createdUserIds: string[] = [];
    const createdExamIds: string[] = [];
    const createdExamTypeIds: string[] = [];
    const createdLessonIds: string[] = [];
    const createdVocabIds: string[] = [];
    const createdThemeIds: string[] = [];
    const cursorKey = "cron:daily-maintenance:cursor";
    const originalCronSecret = process.env.CRON_SECRET;

    beforeAll(async () => {
      assertSafeVitestDatabaseEnvironment();
      if (!HAS_DATABASE_URL) {
        throw new Error("[db-integration] RUN_DB_INTEGRATION=true nhưng thiếu DATABASE_URL.");
      }
      realPrisma = new PrismaClient();
      await realPrisma.$connect();
      process.env.CRON_SECRET = "ci_cron_integration_secret_2026";
    });

    beforeEach(async () => {
      await realPrisma.ephemeralState
        .deleteMany({ where: { key: cursorKey } })
        .catch(() => {});
    });

    afterAll(async () => {
      if (originalCronSecret !== undefined) {
        process.env.CRON_SECRET = originalCronSecret;
      } else {
        delete process.env.CRON_SECRET;
      }

      if (realPrisma) {
        await realPrisma.ephemeralState
          .deleteMany({ where: { key: cursorKey } })
          .catch(() => {});
        if (createdUserIds.length > 0) {
          await realPrisma.profile
            .deleteMany({ where: { id: { in: createdUserIds } } })
            .catch(() => {});
        }
        if (createdExamIds.length > 0) {
          await realPrisma.exam
            .deleteMany({ where: { id: { in: createdExamIds } } })
            .catch(() => {});
        }
        if (createdExamTypeIds.length > 0) {
          await realPrisma.examType
            .deleteMany({ where: { id: { in: createdExamTypeIds } } })
            .catch(() => {});
        }
        if (createdLessonIds.length > 0) {
          await realPrisma.listeningLesson
            .deleteMany({ where: { id: { in: createdLessonIds } } })
            .catch(() => {});
        }
        if (createdVocabIds.length > 0) {
          await realPrisma.vocabulary
            .deleteMany({ where: { id: { in: createdVocabIds } } })
            .catch(() => {});
        }
        if (createdThemeIds.length > 0) {
          await realPrisma.vocabularyTheme
            .deleteMany({ where: { id: { in: createdThemeIds } } })
            .catch(() => {});
        }
        await realPrisma.$disconnect();
      }
    });

    async function seedProfile(opts: {
      id: string;
      currentStreak: number;
      longestStreak?: number;
      streakFreezes: number;
    }) {
      createdUserIds.push(opts.id);
      return realPrisma.profile.create({
        data: {
          id: opts.id,
          email: `${opts.id}@xpenglish.test`,
          username: opts.id.slice(0, 32),
          fullName: "Cron Integration User",
          role: "USER",
          totalXp: 100,
          level: 2,
          title: "Beginner",
          coins: 50,
          minutesStudied: 10,
          currentStreak: opts.currentStreak,
          longestStreak: opts.longestStreak ?? opts.currentStreak,
          streakFreezes: opts.streakFreezes,
        },
      });
    }

    it("executes real SQL keyset pagination across >200 profiles with ephemeral_states cursor and stays idempotent", async () => {
      const batchPrefix = `it_cron_batch_${Date.now()}`;
      const batchIds = Array.from({ length: 205 }, (_, idx) =>
        `${batchPrefix}_${String(idx + 1).padStart(3, "0")}`
      );
      createdUserIds.push(...batchIds);

      await realPrisma.profile.createMany({
        data: batchIds.map((id) => ({
          id,
          email: `${id}@xpenglish.test`,
          username: id.slice(0, 32),
          fullName: "Batch Cron User",
          role: "USER",
          totalXp: 0,
          level: 1,
          title: "Newbie",
          coins: 0,
          minutesStudied: 0,
          currentStreak: 4,
          longestStreak: 4,
          streakFreezes: 1,
        })),
      });

      // Seed active D-2 protection across ALL 4 tables on indices 201..204 so cron skips those 4
      const now = new Date();
      const dMinus2Str = getShiftedAppDateString(-2, now);
      const dMinus2Midday = new Date(`${dMinus2Str}T12:00:00.000+07:00`);

      const examType = await realPrisma.examType.create({
        data: { name: `IT_${batchPrefix}`, description: "Cron test exam type" },
      });
      createdExamTypeIds.push(examType.id);
      const exam = await realPrisma.exam.create({
        data: {
          examTypeId: examType.id,
          title: "Cron Integration Exam",
          description: "Cron test",
          duration: 15,
          totalQuestions: 5,
        },
      });
      createdExamIds.push(exam.id);

      const lesson = await realPrisma.listeningLesson.create({
        data: {
          title: `Cron Listening ${batchPrefix}`,
          category: "Conversations",
          level: "Basic",
          duration: "01:00",
          audioUrl: "https://example.com/audio.mp3",
          transcript: [],
        },
      });
      createdLessonIds.push(lesson.id);

      const theme = await realPrisma.vocabularyTheme.create({
        data: { name: `Theme ${batchPrefix}`, nameVn: "Chu de", orderIndex: 999 },
      });
      createdThemeIds.push(theme.id);
      const vocab = await realPrisma.vocabulary.create({
        data: {
          id: `v_${batchPrefix}`,
          word: "resilient",
          definition: "able to recover quickly",
          definitionVn: "ben bi",
          pos: "adjective",
          themeId: theme.id,
          examples: ["Resilient systems recover cleanly."],
        },
      });
      createdVocabIds.push(vocab.id);

      await Promise.all([
        realPrisma.dailySkillPractice.create({
          data: { userId: batchIds[201], skill: "vocab", date: dMinus2Str, minutes: 5, xpEarned: 20 },
        }),
        realPrisma.examAttempt.create({
          data: {
            userId: batchIds[202],
            examId: exam.id,
            totalScore: 80,
            maxScore: 100,
            timeSpent: 60,
            status: "COMPLETED",
            startedAt: dMinus2Midday,
            completedAt: dMinus2Midday,
          },
        }),
        realPrisma.listeningProgress.create({
          data: {
            userId: batchIds[203],
            lessonId: lesson.id,
            timeSpent: 60,
            lastPracticedAt: dMinus2Midday,
          },
        }),
        realPrisma.userVocabulary.create({
          data: {
            userId: batchIds[204],
            vocabId: vocab.id,
            proficiency: 1,
            lastPracticed: dMinus2Midday,
          },
        }),
      ]);

      // 1. Seed mid-batch keyset cursor at index 199 in ephemeral_states -> cron evaluates ONLY index 200 (reset) and skips protected 201..204
      const todayStr = getLocalDateString(now);
      const midCursorId = batchIds[199];
      await realPrisma.ephemeralState.upsert({
        where: { key: cursorKey },
        create: {
          key: cursorKey,
          valueJson: JSON.stringify({ cursorId: midCursorId, dateStr: todayStr }),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
        update: {
          valueJson: JSON.stringify({ cursorId: midCursorId, dateStr: todayStr }),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      const firstPass = await runCronMaintenance(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      );
      expect(firstPass.status).toBe(200);
      const firstJson = await firstPass.json();
      expect(firstJson.success).toBe(true);
      expect(firstJson.maintenance.streaksResetToZero).toBeGreaterThanOrEqual(1);

      const clearedCursor = await realPrisma.ephemeralState.findUnique({
        where: { key: cursorKey },
      });
      expect(clearedCursor).toBeNull();

      const [firstInBatch, postMidUnprotected, pDsp, pExam, pListen, pVocab] = await Promise.all([
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[0] } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[200] } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[201] } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[202] } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[203] } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: batchIds[204] } }),
      ]);
      expect(firstInBatch.currentStreak).toBe(4);
      expect(postMidUnprotected.currentStreak).toBe(0);
      expect(postMidUnprotected.streakFreezes).toBe(1);
      expect(pDsp.currentStreak).toBe(4);
      expect(pExam.currentStreak).toBe(4);
      expect(pListen.currentStreak).toBe(4);
      expect(pVocab.currentStreak).toBe(4);

      const fullSweep = await runCronMaintenance(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      );
      expect(fullSweep.status).toBe(200);
      const repeatSweep = await runCronMaintenance(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      );
      expect(repeatSweep.status).toBe(200);
      expect((await repeatSweep.json()).maintenance.streaksResetToZero).toBe(0);
    });

    it('upholds real Postgres invariant: "cron then learner returns == no cron then learner returns" across D-1 and >=2d missed cases', async () => {
      const now = new Date();
      const dMinus2 = getShiftedAppDateString(-2, now);
      const dMinus3 = getShiftedAppDateString(-3, now);
      const tsBase = Date.now();

      // Pair A: active D-2 (missed 1 day), streakFreezes=1
      const aCron = await seedProfile({ id: `it_inv_a1_${tsBase}`, currentStreak: 6, streakFreezes: 1 });
      const aNoCron = await seedProfile({ id: `it_inv_a2_${tsBase}`, currentStreak: 6, streakFreezes: 1 });
      await realPrisma.dailySkillPractice.createMany({
        data: [
          { userId: aCron.id, skill: "vocab", date: dMinus2, minutes: 5, xpEarned: 20 },
          { userId: aNoCron.id, skill: "vocab", date: dMinus2, minutes: 5, xpEarned: 20 },
        ],
      });

      // Pair B: active D-2 (missed 1 day), streakFreezes=0
      const bCron = await seedProfile({ id: `it_inv_b1_${tsBase}`, currentStreak: 6, streakFreezes: 0 });
      const bNoCron = await seedProfile({ id: `it_inv_b2_${tsBase}`, currentStreak: 6, streakFreezes: 0 });
      await realPrisma.dailySkillPractice.createMany({
        data: [
          { userId: bCron.id, skill: "dictation", date: dMinus2, minutes: 5, xpEarned: 20 },
          { userId: bNoCron.id, skill: "dictation", date: dMinus2, minutes: 5, xpEarned: 20 },
        ],
      });

      // Pair C: active D-3 (missed 2 days D-2 & D-1), streakFreezes=2
      const cCron = await seedProfile({ id: `it_inv_c1_${tsBase}`, currentStreak: 9, streakFreezes: 2 });
      const cNoCron = await seedProfile({ id: `it_inv_c2_${tsBase}`, currentStreak: 9, streakFreezes: 2 });
      await realPrisma.dailySkillPractice.createMany({
        data: [
          { userId: cCron.id, skill: "speaking", date: dMinus3, minutes: 5, xpEarned: 20 },
          { userId: cNoCron.id, skill: "speaking", date: dMinus3, minutes: 5, xpEarned: 20 },
        ],
      });

      // Simulate cron affecting ONLY the *Cron accounts (clear noCron's D-2 marker? Wait: cron runs globally, so measure noCron BEFORE cron!)
      const beforeNoCronA = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: aNoCron.id,
        now,
        currentStreak: aNoCron.currentStreak,
        longestStreak: aNoCron.longestStreak,
        streakFreezes: aNoCron.streakFreezes,
      });
      const beforeNoCronB = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: bNoCron.id,
        now,
        currentStreak: bNoCron.currentStreak,
        longestStreak: bNoCron.longestStreak,
        streakFreezes: bNoCron.streakFreezes,
      });
      const beforeNoCronC = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: cNoCron.id,
        now,
        currentStreak: cNoCron.currentStreak,
        longestStreak: cNoCron.longestStreak,
        streakFreezes: cNoCron.streakFreezes,
      });

      // Execute cron maintenance now against DB
      const cronRes = await runCronMaintenance(
        new Request("http://localhost/api/cron/daily-maintenance", {
          headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
        })
      );
      expect(cronRes.status).toBe(200);

      // Re-fetch post-cron DB rows for aCron, bCron, cCron & simulate learner returning
      const [postA, postB, postC] = await Promise.all([
        realPrisma.profile.findUniqueOrThrow({ where: { id: aCron.id } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: bCron.id } }),
        realPrisma.profile.findUniqueOrThrow({ where: { id: cCron.id } }),
      ]);

      // Cron must preserve freezes on Pair C while resetting currentStreak to 0
      expect(postC.currentStreak).toBe(0);
      expect(postC.streakFreezes).toBe(2);

      const afterCronA = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: postA.id,
        now,
        currentStreak: postA.currentStreak,
        longestStreak: postA.longestStreak,
        streakFreezes: postA.streakFreezes,
      });
      const afterCronB = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: postB.id,
        now,
        currentStreak: postB.currentStreak,
        longestStreak: postB.longestStreak,
        streakFreezes: postB.streakFreezes,
      });
      const afterCronC = await resolveNextUnifiedStreak(realPrisma as never, {
        userId: postC.id,
        now,
        currentStreak: postC.currentStreak,
        longestStreak: postC.longestStreak,
        streakFreezes: postC.streakFreezes,
      });

      expect({
        streak: afterCronA.newStreak,
        longest: afterCronA.newLongestStreak,
        freezes: afterCronA.newFreezes,
      }).toEqual({
        streak: beforeNoCronA.newStreak,
        longest: beforeNoCronA.newLongestStreak,
        freezes: beforeNoCronA.newFreezes,
      });
      expect({
        streak: afterCronB.newStreak,
        longest: afterCronB.newLongestStreak,
        freezes: afterCronB.newFreezes,
      }).toEqual({
        streak: beforeNoCronB.newStreak,
        longest: beforeNoCronB.newLongestStreak,
        freezes: beforeNoCronB.newFreezes,
      });
      expect({
        streak: afterCronC.newStreak,
        longest: afterCronC.newLongestStreak,
        freezes: afterCronC.newFreezes,
      }).toEqual({
        streak: beforeNoCronC.newStreak,
        longest: beforeNoCronC.newLongestStreak,
        freezes: beforeNoCronC.newFreezes,
      });
    });
  }
);
