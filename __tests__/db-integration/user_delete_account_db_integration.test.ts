import crypto, { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "../../prisma/seedGuard";
import { seedPlanCatalog } from "../../prisma/seedPlans";
import { hashPassword, computePasswordSignature } from "../../infrastructure/auth/password";
import { signAuthToken } from "../../infrastructure/auth/jwt";
import { getAuthenticatedUserId } from "../../infrastructure/auth/auth";
import { getJwtRevocationKey } from "../../infrastructure/auth/jwtRevocation";
import { hashValueForAudit } from "../../infrastructure/security/auditLog";
import {
  findUnhandledProfileFkTables,
  queryProfileFkSqlTablesFromPostgres,
} from "../../features/account/services/profileRelationAudit";
import { DELETE as deleteAccountDELETE } from "../../app/api/user/account/route";
import { GET as meGET } from "../../app/api/auth/me/route";

const isCi = (process.env.CI || "").trim().toLowerCase() === "true";
const runDbIntegration =
  (process.env.RUN_DB_INTEGRATION || "").trim().toLowerCase() === "true";

if (isCi && !process.env.DATABASE_URL?.trim()) {
  throw new Error(
    "[DeleteAccount DB Integration] CRITICAL: CI=true nhưng thiếu DATABASE_URL cho test PostgreSQL thật."
  );
}

describe.runIf(runDbIntegration)(
  "Real PostgreSQL Integration — DELETE /api/user/account & information_schema FK audit",
  () => {
    const rawPrisma = new PrismaClient();
    const runTag = randomUUID().slice(0, 8);
    const cleanupIds = {
      userIds: [] as string[],
      vocabThemeIds: [] as string[],
      vocabIds: [] as string[],
      examTypeIds: [] as string[],
      examIds: [] as string[],
      listeningLessonIds: [] as string[],
      videoLessonIds: [] as string[],
      groupIds: [] as string[],
      roomIds: [] as string[],
      paymentOrderIds: [] as string[],
      subOrderIds: [] as string[],
      lessonRequestIds: [] as string[],
      ephemeralKeys: [] as string[],
      auditActorIds: [] as string[],
    };

    beforeAll(async () => {
      assertSafeVitestDatabaseEnvironment();
      await rawPrisma.$connect();
      await seedPlanCatalog(rawPrisma, { dryRun: false });
    });

    afterAll(async () => {
      try {
        if (cleanupIds.auditActorIds.length > 0) {
          await rawPrisma.auditLog.deleteMany({
            where: { actorId: { in: cleanupIds.auditActorIds } },
          });
        }
        if (cleanupIds.ephemeralKeys.length > 0) {
          await rawPrisma.ephemeralState.deleteMany({
            where: { key: { in: cleanupIds.ephemeralKeys } },
          });
        }
        if (cleanupIds.paymentOrderIds.length > 0) {
          await rawPrisma.subscriptionEntitlement.deleteMany({
            where: { orderId: { in: cleanupIds.paymentOrderIds } },
          });
          await rawPrisma.paymentOrder.deleteMany({
            where: { id: { in: cleanupIds.paymentOrderIds } },
          });
        }
        if (cleanupIds.subOrderIds.length > 0) {
          await rawPrisma.subscriptionOrder.deleteMany({
            where: { id: { in: cleanupIds.subOrderIds } },
          });
        }
        if (cleanupIds.lessonRequestIds.length > 0) {
          await rawPrisma.lessonRequest.deleteMany({
            where: { id: { in: cleanupIds.lessonRequestIds } },
          });
        }
        if (cleanupIds.groupIds.length > 0) {
          await rawPrisma.group.deleteMany({ where: { id: { in: cleanupIds.groupIds } } });
        }
        if (cleanupIds.roomIds.length > 0) {
          await rawPrisma.studyRoom.deleteMany({ where: { id: { in: cleanupIds.roomIds } } });
        }
        if (cleanupIds.userIds.length > 0) {
          await rawPrisma.aiPracticeSession.deleteMany({
            where: { userId: { in: cleanupIds.userIds } },
          });
          await rawPrisma.seasonRewardClaim.deleteMany({
            where: { userId: { in: cleanupIds.userIds } },
          });
          await rawPrisma.profile.deleteMany({
            where: { id: { in: cleanupIds.userIds } },
          });
        }
        if (cleanupIds.videoLessonIds.length > 0) {
          await rawPrisma.videoLesson.deleteMany({
            where: { id: { in: cleanupIds.videoLessonIds } },
          });
        }
        if (cleanupIds.listeningLessonIds.length > 0) {
          await rawPrisma.listeningLesson.deleteMany({
            where: { id: { in: cleanupIds.listeningLessonIds } },
          });
        }
        if (cleanupIds.examIds.length > 0) {
          await rawPrisma.exam.deleteMany({ where: { id: { in: cleanupIds.examIds } } });
        }
        if (cleanupIds.examTypeIds.length > 0) {
          await rawPrisma.examType.deleteMany({ where: { id: { in: cleanupIds.examTypeIds } } });
        }
        if (cleanupIds.vocabIds.length > 0) {
          await rawPrisma.vocabulary.deleteMany({ where: { id: { in: cleanupIds.vocabIds } } });
        }
        if (cleanupIds.vocabThemeIds.length > 0) {
          await rawPrisma.vocabularyTheme.deleteMany({
            where: { id: { in: cleanupIds.vocabThemeIds } },
          });
        }
      } finally {
        await rawPrisma.$disconnect();
      }
    });

    it("1. Live PostgreSQL information_schema has zero unhandled Foreign Keys referencing profiles", async () => {
      const liveFkTables = await queryProfileFkSqlTablesFromPostgres((sql) =>
        rawPrisma.$queryRawUnsafe<Array<{ table_name: string }>>(sql)
      );
      expect(liveFkTables.length).toBeGreaterThanOrEqual(25);
      expect(findUnhandledProfileFkTables(liveFkTables)).toEqual([]);
    });

    it("2. Deletes real Postgres user with ALL table data, preserves anonymized transactions & transferred communities, and rejects old JWT", async () => {
      const victimId = `usr_pgdel_v_${runTag}`;
      const bystanderId = `usr_pgdel_b_${runTag}`;
      const victimEmail = `pgvictim_${runTag}@xpenglish.test`;
      const victimPwd = "RealPgPass123!";
      const victimHash = hashPassword(victimPwd);
      const bystanderHash = hashPassword("SafePgPass123!");
      const victimDeletedRef = `deleted:${hashValueForAudit(victimId)}`;

      cleanupIds.userIds.push(victimId, bystanderId);
      cleanupIds.auditActorIds.push(victimDeletedRef, victimId);
      cleanupIds.ephemeralKeys.push(getJwtRevocationKey(victimId), `xp_pg_${victimId}`);

      await rawPrisma.profile.createMany({
        data: [
          {
            id: victimId,
            email: victimEmail,
            username: victimId,
            fullName: "PG Victim",
            role: "USER",
            passwordHash: victimHash,
            emailVerifiedAt: null,
          },
          {
            id: bystanderId,
            email: `pgbystander_${runTag}@xpenglish.test`,
            username: bystanderId,
            fullName: "PG Bystander",
            role: "USER",
            passwordHash: bystanderHash,
            emailVerifiedAt: new Date(),
          },
        ],
      });

      // Parent catalog seeds
      const theme = await rawPrisma.vocabularyTheme.create({
        data: { name: `Theme ${runTag}`, nameVn: `Chủ đề ${runTag}`, orderIndex: 999 },
      });
      cleanupIds.vocabThemeIds.push(theme.id);
      const vocabId = `voc_${runTag}`;
      cleanupIds.vocabIds.push(vocabId);
      await rawPrisma.vocabulary.create({
        data: {
          id: vocabId,
          word: "resilience",
          definition: "Ability to recover",
          definitionVn: "Khả năng phục hồi",
          pos: "noun",
          themeId: theme.id,
          examples: ["Resilience matters."],
        },
      });

      const examType = await rawPrisma.examType.create({
        data: { name: "CUSTOM", description: `Desc ${runTag}` },
      });
      cleanupIds.examTypeIds.push(examType.id);
      const exam = await rawPrisma.exam.create({
        data: {
          examTypeId: examType.id,
          title: `Exam ${runTag}`,
          description: "Test",
          duration: 15,
          totalQuestions: 1,
        },
      });
      cleanupIds.examIds.push(exam.id);
      const section = await rawPrisma.examSection.create({
        data: { examId: exam.id, name: "Part 1", sectionType: "reading", orderIndex: 1 },
      });
      const question = await rawPrisma.question.create({
        data: { sectionId: section.id, questionType: "mcq", content: "Q1?", orderIndex: 1 },
      });

      const listeningLesson = await rawPrisma.listeningLesson.create({
        data: {
          title: `Listen ${runTag}`,
          category: "TOEIC Part 1",
          duration: "01:00",
          audioUrl: "https://example.com/a.mp3",
          transcript: [],
        },
      });
      cleanupIds.listeningLessonIds.push(listeningLesson.id);

      const videoLesson = await rawPrisma.videoLesson.create({
        data: {
          slug: `vid-${runTag}`,
          title: "PG Curated Video",
          externalId: `ext_${runTag}`,
          thumbnailUrl: "https://example.com/t.jpg",
          submittedByUserId: victimId,
        },
      });
      cleanupIds.videoLessonIds.push(videoLesson.id);

      // Populate ALL personal, community, study, AI, and payment data for victim + shared bystander records
      await rawPrisma.userVocabulary.createMany({
        data: [
          { userId: victimId, vocabId, proficiency: 3 },
          { userId: bystanderId, vocabId, proficiency: 2 },
        ],
      });

      const post = await rawPrisma.post.create({
        data: { userId: victimId, content: "PG victim post", vocabTags: ["test"] },
      });
      await rawPrisma.comment.create({
        data: { postId: post.id, userId: victimId, content: "PG comment" },
      });
      await rawPrisma.like.create({
        data: { postId: post.id, userId: victimId },
      });
      await rawPrisma.friendship.create({
        data: { senderId: victimId, receiverId: bystanderId, status: "ACCEPTED" },
      });

      const sharedGroup = await rawPrisma.group.create({
        data: {
          name: `SharedGroup_${runTag}`,
          description: "Shared",
          themeName: "IELTS",
          accent: "blue",
          createdById: victimId,
        },
      });
      const soloGroup = await rawPrisma.group.create({
        data: {
          name: `SoloGroup_${runTag}`,
          description: "Solo",
          themeName: "TOEIC",
          accent: "emerald",
          createdById: victimId,
        },
      });
      cleanupIds.groupIds.push(sharedGroup.id, soloGroup.id);
      await rawPrisma.groupMember.createMany({
        data: [
          { groupId: sharedGroup.id, userId: victimId, role: "ADMIN" },
          { groupId: sharedGroup.id, userId: bystanderId, role: "MEMBER" },
          { groupId: soloGroup.id, userId: victimId, role: "ADMIN" },
        ],
      });

      const attempt = await rawPrisma.examAttempt.create({
        data: { userId: victimId, examId: exam.id, status: "COMPLETED" },
      });
      await rawPrisma.questionAnswer.create({
        data: { attemptId: attempt.id, questionId: question.id, userAnswer: "A", isCorrect: true },
      });

      const studyPlan = await rawPrisma.studyPlan.create({
        data: { userId: victimId, targetExam: "IELTS" },
      });
      await rawPrisma.dailyTask.create({
        data: {
          planId: studyPlan.id,
          date: new Date("2026-12-21T00:00:00.000Z"),
          taskType: "vocab",
          description: "Learn 10 words",
        },
      });

      await rawPrisma.matchHistory.create({
        data: {
          userId: victimId,
          opponent: "Bot",
          userScore: 10,
          oppScore: 5,
          result: "WIN",
          xpGained: 50,
        },
      });
      await rawPrisma.grammarProgress.create({
        data: { userId: victimId, topicId: "tenses", level: "B1", score: 90, xpEarned: 20 },
      });
      await rawPrisma.purchaseLog.create({
        data: { userId: victimId, itemId: "frame_gold", cost: 100 },
      });

      const sharedRoom = await rawPrisma.studyRoom.create({
        data: {
          name: `SharedRoom_${runTag}`,
          description: "Focus",
          category: "IELTS",
          createdById: victimId,
        },
      });
      const soloRoom = await rawPrisma.studyRoom.create({
        data: {
          name: `SoloRoom_${runTag}`,
          description: "Solo Focus",
          category: "TOEIC",
          createdById: victimId,
        },
      });
      cleanupIds.roomIds.push(sharedRoom.id, soloRoom.id);
      await rawPrisma.studyRoomMember.createMany({
        data: [
          { roomId: sharedRoom.id, userId: victimId },
          { roomId: sharedRoom.id, userId: bystanderId },
          { roomId: soloRoom.id, userId: victimId },
        ],
      });
      await rawPrisma.roomMessage.create({
        data: { roomId: sharedRoom.id, userId: victimId, content: "Hello room" },
      });

      await rawPrisma.listeningProgress.create({
        data: { userId: victimId, lessonId: listeningLesson.id, status: "COMPLETED" },
      });
      await rawPrisma.listeningNote.create({
        data: { userId: victimId, lessonId: listeningLesson.id, content: "My listening note" },
      });
      await rawPrisma.dailySkillPractice.create({
        data: { userId: victimId, skill: "vocab", date: "2026-12-21", minutes: 20, xpEarned: 40 },
      });
      await rawPrisma.aiPracticeSession.createMany({
        data: [
          { id: `ai_v_${runTag}`, userId: victimId, mode: "conversation", messages: [{ text: "Secret" }] },
          { id: `ai_b_${runTag}`, userId: bystanderId, mode: "conversation", messages: [{ text: "Keep" }] },
        ],
      });

      const poId = `po_${runTag}`;
      const subOrderId = `so_${runTag}`;
      cleanupIds.paymentOrderIds.push(poId);
      cleanupIds.subOrderIds.push(subOrderId);
      await rawPrisma.paymentOrder.create({
        data: {
          id: poId,
          userId: victimId,
          planId: "yearly",
          amountVnd: 828_000,
          status: "PAID",
          provider: "PAYOS",
          providerOrderCode: BigInt(990000 + Math.floor(Math.random() * 90000)),
          transferSyntax: `PG_DEL_${runTag}`,
          idempotencyKey: randomUUID(),
          expiresAt: new Date(Date.now() + 3600_000),
          paidAt: new Date(),
        },
      });
      await rawPrisma.subscriptionEntitlement.create({
        data: {
          userId: victimId,
          orderId: poId,
          planId: "yearly",
          startsAt: new Date("2025-01-01T00:00:00.000Z"),
          endsAt: new Date("2025-06-01T00:00:00.000Z"),
          status: "EXPIRED",
        },
      });
      await rawPrisma.subscriptionOrder.create({
        data: {
          id: subOrderId,
          userId: victimId,
          planKey: "yearly",
          amount: 828_000,
          transferSyntax: `XP_PG_${runTag}`,
          status: "completed",
          durationMonths: 15,
        },
      });

      await rawPrisma.seasonRewardClaim.create({
        data: { userId: victimId, seasonId: "2026S4", tierId: "gold", coins: 100 },
      });
      await rawPrisma.readingProgress.create({
        data: { userId: victimId, passageId: `read_${runTag}`, bestScore: 100 },
      });
      const lessonReq = await rawPrisma.lessonRequest.create({
        data: {
          userId: victimId,
          youtubeUrl: `https://youtu.be/${runTag}`,
          notes: "Private PII note",
        },
      });
      cleanupIds.lessonRequestIds.push(lessonReq.id);
      await rawPrisma.roadmapProgress.create({
        data: { userId: victimId, completedStepIds: ["step_1"] },
      });
      await rawPrisma.userSavedVideo.create({
        data: {
          userId: victimId,
          videoId: `yt_${runTag}`,
          youtubeUrl: `https://youtu.be/${runTag}`,
          title: "Saved video",
        },
      });
      await rawPrisma.ephemeralState.create({
        data: {
          key: `xp_pg_${victimId}`,
          valueJson: "1",
          expiresAt: new Date(Date.now() + 3600_000),
        },
      });
      await rawPrisma.auditLog.create({
        data: {
          actorId: victimId,
          actorRole: "USER",
          action: "AUTH_VERIFICATION_EMAIL_SENT",
          targetType: "Profile",
          targetId: victimId,
          reason: "Initial verification",
          metadata: { maskedEmail: "p***@x***.test" },
          ipHash: "ip_initial",
        },
      });

      // Sign JWT token BEFORE deletion and confirm it authenticates (200)
      const token = signAuthToken(
        {
          userId: victimId,
          email: victimEmail,
          username: victimId,
          role: "USER",
          pwdSig: computePasswordSignature(victimHash),
        },
        3600
      );
      const beforeMeRes = await meGET(
        new NextRequest("http://localhost:3000/api/auth/me", {
          headers: { cookie: `xp_voca_session=${token}` },
        })
      );
      expect(beforeMeRes.status).toBe(200);

      // Execute real DELETE /api/user/account against PostgreSQL
      const delRes = await deleteAccountDELETE(
        new NextRequest("http://localhost:3000/api/user/account", {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
            cookie: `xp_voca_session=${token}`,
            "x-forwarded-for": `10.35.1.${Math.floor(Math.random() * 200)}`,
          },
          body: JSON.stringify({ currentPassword: victimPwd }),
        })
      );
      expect(delRes.status).toBe(200);

      // Verify ZERO rows reference victimId across ALL PostgreSQL tables
      expect(await rawPrisma.profile.findUnique({ where: { id: victimId } })).toBeNull();
      expect(await rawPrisma.userVocabulary.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.post.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.comment.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.like.count({ where: { userId: victimId } })).toBe(0);
      expect(
        await rawPrisma.friendship.count({
          where: { OR: [{ senderId: victimId }, { receiverId: victimId }] },
        })
      ).toBe(0);
      expect(await rawPrisma.groupMember.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.examAttempt.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.studyPlan.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.matchHistory.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.grammarProgress.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.purchaseLog.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.studyRoomMember.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.roomMessage.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.listeningProgress.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.listeningNote.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.dailySkillPractice.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.aiPracticeSession.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.subscriptionEntitlement.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.seasonRewardClaim.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.readingProgress.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.lessonRequest.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.roadmapProgress.count({ where: { userId: victimId } })).toBe(0);
      expect(await rawPrisma.userSavedVideo.count({ where: { userId: victimId } })).toBe(0);
      expect(
        await rawPrisma.videoLesson.count({ where: { submittedByUserId: victimId } })
      ).toBe(0);
      expect(await rawPrisma.ephemeralState.findUnique({ where: { key: `xp_pg_${victimId}` } })).toBeNull();

      // Transactions remain preserved intact with userId = null
      const poAfter = await rawPrisma.paymentOrder.findUniqueOrThrow({ where: { id: poId } });
      expect(poAfter.userId).toBeNull();
      expect(poAfter.amountVnd).toBe(828_000);
      expect(poAfter.transferSyntax).toBe(`PG_DEL_${runTag}`);

      const soAfter = await rawPrisma.subscriptionOrder.findUniqueOrThrow({
        where: { id: subOrderId },
      });
      expect(soAfter.userId).toBeNull();
      expect(soAfter.amount).toBe(828_000);

      // Shared Group & StudyRoom transferred to bystander; solo deleted
      const grpAfter = await rawPrisma.group.findUniqueOrThrow({ where: { id: sharedGroup.id } });
      expect(grpAfter.createdById).toBe(bystanderId);
      const bystanderGrpMember = await rawPrisma.groupMember.findUniqueOrThrow({
        where: { groupId_userId: { groupId: sharedGroup.id, userId: bystanderId } },
      });
      expect(bystanderGrpMember.role).toBe("ADMIN");
      expect(await rawPrisma.group.findUnique({ where: { id: soloGroup.id } })).toBeNull();

      const roomAfter = await rawPrisma.studyRoom.findUniqueOrThrow({ where: { id: sharedRoom.id } });
      expect(roomAfter.createdById).toBe(bystanderId);
      expect(await rawPrisma.studyRoom.findUnique({ where: { id: soloRoom.id } })).toBeNull();

      // Bystander data untouched
      expect(await rawPrisma.profile.findUnique({ where: { id: bystanderId } })).not.toBeNull();
      expect(await rawPrisma.aiPracticeSession.count({ where: { userId: bystanderId } })).toBe(1);

      // AuditLog anonymized + AUTH_ACCOUNT_DELETED recorded with hashed email
      expect(
        await rawPrisma.auditLog.count({
          where: { OR: [{ actorId: victimId }, { targetId: victimId }] },
        })
      ).toBe(0);
      const deletedAudit = await rawPrisma.auditLog.findFirst({
        where: { actorId: victimDeletedRef, action: "AUTH_ACCOUNT_DELETED" },
      });
      expect(deletedAudit).not.toBeNull();
      expect((deletedAudit?.metadata as any)?.emailHash).toBe(
        crypto.createHash("sha256").update(victimEmail).digest("hex").slice(0, 24)
      );

      // Old JWT token IMMEDIATELY rejected on real PostgreSQL
      const afterMeRes = await meGET(
        new NextRequest("http://localhost:3000/api/auth/me", {
          headers: { cookie: `xp_voca_session=${token}` },
        })
      );
      expect(afterMeRes.status).toBe(401);
      expect(
        await getAuthenticatedUserId(
          new NextRequest("http://localhost:3000/api/user/export", {
            headers: { cookie: `xp_voca_session=${token}` },
          })
        )
      ).toBeNull();
    });

    it("3. Prevents deleting the last ADMIN account inside PostgreSQL transaction with rollback", async () => {
      const existingAdmins = await rawPrisma.profile.findMany({
        where: { role: "ADMIN" },
        select: { id: true },
      });
      // Only run sole-admin test when isolated test DB has zero leftover admins (always true in CI)
      if (existingAdmins.length > 0) {
        return;
      }

      const adminId = `usr_pg_admin_${runTag}`;
      const adminPwd = "SolePgAdmin123!";
      const adminHash = hashPassword(adminPwd);
      cleanupIds.userIds.push(adminId);

      await rawPrisma.profile.create({
        data: {
          id: adminId,
          email: `sole_admin_${runTag}@xpenglish.test`,
          username: adminId,
          fullName: "Sole Admin",
          role: "ADMIN",
          passwordHash: adminHash,
        },
      });

      const adminToken = signAuthToken(
        {
          userId: adminId,
          email: `sole_admin_${runTag}@xpenglish.test`,
          username: adminId,
          role: "ADMIN",
          pwdSig: computePasswordSignature(adminHash),
        },
        3600
      );

      const res = await deleteAccountDELETE(
        new NextRequest("http://localhost:3000/api/user/account", {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
            cookie: `xp_voca_session=${adminToken}`,
            "x-forwarded-for": "10.35.9.9",
          },
          body: JSON.stringify({ currentPassword: adminPwd }),
        })
      );
      const json = await res.json();
      expect(res.status).toBe(409);
      expect(json.code).toBe("LAST_ADMIN_CANNOT_DELETE");
      expect(await rawPrisma.profile.findUnique({ where: { id: adminId } })).not.toBeNull();
    });
  }
);
