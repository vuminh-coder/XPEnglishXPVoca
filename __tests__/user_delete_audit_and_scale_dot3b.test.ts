import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { hashPassword, computePasswordSignature } from "@/infrastructure/auth/password";
import { signAuthToken } from "@/infrastructure/auth/jwt";

const { mockScaleDb, mockPrisma } = vi.hoisted(() => {
  const tables: Record<string, any[]> = {
    profiles: [],
    userVocabulary: [],
    post: [],
    comment: [],
    like: [],
    friendship: [],
    group: [],
    groupMember: [],
    examAttempt: [],
    questionAnswer: [],
    studyPlan: [],
    dailyTask: [],
    matchHistory: [],
    grammarProgress: [],
    purchaseLog: [],
    studyRoom: [],
    studyRoomMember: [],
    roomMessage: [],
    listeningProgress: [],
    listeningNote: [],
    dailySkillPractice: [],
    aiPracticeSession: [],
    subscriptionOrder: [],
    paymentOrder: [],
    subscriptionEntitlement: [],
    auditLog: [],
    seasonRewardClaim: [],
    videoLesson: [],
    readingProgress: [],
    lessonRequest: [],
    ephemeralState: [],
    roadmapProgress: [],
    userSavedVideo: [],
  };

  let lastTxOptions: unknown = null;

  function makeOp(tableKey: keyof typeof tables) {
    return {
      findMany: vi.fn(async (args?: any) => {
        const rows = tables[tableKey];
        if (!args?.where) return rows;
        if (args.where.createdById) {
          return rows
            .filter((r) => r.createdById === args.where.createdById)
            .map((r) => {
              const mems =
                tableKey === "group"
                  ? tables.groupMember.filter(
                      (m) => m.groupId === r.id && m.userId !== args.where.createdById
                    )
                  : tables.studyRoomMember.filter(
                      (m) => m.roomId === r.id && m.userId !== args.where.createdById
                    );
              return { ...r, members: mems.slice(0, 1) };
            });
        }
        if (args.where.userId && args.where.status === "ACTIVE") {
          return rows.filter((r) => r.userId === args.where.userId && r.status === "ACTIVE");
        }
        return rows.filter((r) => r.userId === args.where.userId);
      }),
      findUnique: vi.fn(async (args: any) => {
        if (args?.where?.id) {
          return tables[tableKey].find((r) => r.id === args.where.id) ?? null;
        }
        if (args?.where?.key) {
          return tables[tableKey].find((r) => r.key === args.where.key) ?? null;
        }
        return null;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const row = tables[tableKey].find((r) =>
          where.id
            ? r.id === where.id
            : r.groupId === where.groupId_userId?.groupId &&
              r.userId === where.groupId_userId?.userId
        );
        if (row) Object.assign(row, data);
        return row;
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (const r of tables[tableKey]) {
          const matches =
            (where.userId !== undefined && r.userId === where.userId) ||
            (where.submittedByUserId !== undefined &&
              r.submittedByUserId === where.submittedByUserId) ||
            (where.actorId !== undefined && r.actorId === where.actorId) ||
            (where.targetId !== undefined && r.targetId === where.targetId);
          if (matches) {
            Object.assign(r, data);
            count += 1;
          }
        }
        return { count };
      }),
      upsert: vi.fn(async ({ where, create, update }: any) => {
        const idx = tables[tableKey].findIndex((r) => r.key === where.key);
        if (idx >= 0) {
          Object.assign(tables[tableKey][idx], update);
          return tables[tableKey][idx];
        }
        const row = { ...where, ...create };
        tables[tableKey].push(row);
        return row;
      }),
      create: vi.fn(async ({ data }: any) => {
        const row = { id: `gen_${tables[tableKey].length}`, ...data };
        tables[tableKey].push(row);
        return row;
      }),
      delete: vi.fn(async ({ where }: any) => {
        const idx = tables[tableKey].findIndex((r) => r.id === where.id);
        if (idx >= 0) return tables[tableKey].splice(idx, 1)[0];
        return null;
      }),
      deleteMany: vi.fn(async (args?: any) => {
        const where = args?.where;
        const before = tables[tableKey].length;
        if (!where) {
          tables[tableKey].length = 0;
          return { count: before };
        }
        tables[tableKey] = tables[tableKey].filter((r) => {
          if (where.userId !== undefined) return r.userId !== where.userId;
          if (where.attempt?.userId !== undefined) return r._userId !== where.attempt.userId;
          if (where.plan?.userId !== undefined) return r._userId !== where.plan.userId;
          if (Array.isArray(where.OR)) {
            const matchOr = where.OR.some((clause: any) => {
              if (clause.userId !== undefined && r.userId === clause.userId) return true;
              if (clause.senderId !== undefined && r.senderId === clause.senderId) return true;
              if (clause.receiverId !== undefined && r.receiverId === clause.receiverId) return true;
              if (clause.post?.userId !== undefined && r._postOwner === clause.post.userId)
                return true;
              return false;
            });
            return !matchOr;
          }
          if (where.key?.contains && where.NOT?.key) {
            return !(
              String(r.key).includes(where.key.contains) && r.key !== where.NOT.key
            );
          }
          return true;
        });
        return { count: before - tables[tableKey].length };
      }),
    };
  }

  const prisma: any = {
    profile: makeOp("profiles"),
    userVocabulary: makeOp("userVocabulary"),
    post: makeOp("post"),
    comment: makeOp("comment"),
    like: makeOp("like"),
    friendship: makeOp("friendship"),
    group: makeOp("group"),
    groupMember: makeOp("groupMember"),
    examAttempt: makeOp("examAttempt"),
    questionAnswer: makeOp("questionAnswer"),
    studyPlan: makeOp("studyPlan"),
    dailyTask: makeOp("dailyTask"),
    matchHistory: makeOp("matchHistory"),
    grammarProgress: makeOp("grammarProgress"),
    purchaseLog: makeOp("purchaseLog"),
    studyRoom: makeOp("studyRoom"),
    studyRoomMember: makeOp("studyRoomMember"),
    roomMessage: makeOp("roomMessage"),
    listeningProgress: makeOp("listeningProgress"),
    listeningNote: makeOp("listeningNote"),
    dailySkillPractice: makeOp("dailySkillPractice"),
    aiPracticeSession: makeOp("aiPracticeSession"),
    subscriptionOrder: makeOp("subscriptionOrder"),
    paymentOrder: makeOp("paymentOrder"),
    subscriptionEntitlement: makeOp("subscriptionEntitlement"),
    auditLog: makeOp("auditLog"),
    seasonRewardClaim: makeOp("seasonRewardClaim"),
    videoLesson: makeOp("videoLesson"),
    readingProgress: makeOp("readingProgress"),
    lessonRequest: makeOp("lessonRequest"),
    ephemeralState: makeOp("ephemeralState"),
    roadmapProgress: makeOp("roadmapProgress"),
    userSavedVideo: makeOp("userSavedVideo"),
    $transaction: vi.fn(async (fn: (tx: any) => Promise<any>, opts?: unknown) => {
      lastTxOptions = opts ?? null;
      return fn(prisma);
    }),
  };

  function reset() {
    for (const k of Object.keys(tables)) {
      tables[k].length = 0;
    }
    lastTxOptions = null;
  }

  return {
    mockScaleDb: {
      tables,
      reset,
      getLastTxOptions: () => lastTxOptions,
    },
    mockPrisma: prisma,
  };
});

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

import { DELETE as deleteAccountDELETE } from "@/app/api/user/account/route";
import { ACCOUNT_DELETE_TRANSACTION_OPTIONS } from "@/features/account/services/deleteUserAccount";
import {
  extractProfileFkSqlTablesFromSchema,
  findUnhandledProfileFkTables,
  queryProfileFkSqlTablesFromPostgres,
} from "@/features/account/services/profileRelationAudit";

describe("Đợt 3B-Followup 1: Transaction Timeout/Scale & Profile FK Audit Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockScaleDb.reset();
  });

  it("configures explicit 30s timeout and >=10s maxWait on $transaction", () => {
    expect(ACCOUNT_DELETE_TRANSACTION_OPTIONS.timeout).toBeGreaterThanOrEqual(30_000);
    expect(ACCOUNT_DELETE_TRANSACTION_OPTIONS.maxWait).toBeGreaterThanOrEqual(10_000);
  });

  it("handles large datasets cleanly without leaving orphaned records and preserves bystander data", async () => {
    const targetId = "usr_scale_victim";
    const bystanderId = "usr_scale_safe";
    const pwdHash = hashPassword("ScalePass123!");

    mockScaleDb.tables.profiles.push(
      {
        id: targetId,
        email: "scale@xpenglish.vn",
        username: "scaleuser",
        role: "USER",
        passwordHash: pwdHash,
        isPremium: false,
      },
      {
        id: bystanderId,
        email: "safe@xpenglish.vn",
        username: "safeuser",
        role: "USER",
        passwordHash: hashPassword("SafePass123!"),
        isPremium: false,
      }
    );

    // Seed large volume across multiple personal & transactional tables (~6,500+ rows)
    for (let i = 0; i < 2500; i++) {
      mockScaleDb.tables.userVocabulary.push({ id: BigInt(i + 1), userId: targetId, vocabId: `v_${i}` });
      mockScaleDb.tables.questionAnswer.push({ id: `qa_${i}`, _userId: targetId, attemptId: `att_${i % 500}` });
    }
    mockScaleDb.tables.userVocabulary.push({ id: BigInt(99999), userId: bystanderId, vocabId: "keep" });

    for (let i = 0; i < 1000; i++) {
      mockScaleDb.tables.dailySkillPractice.push({ id: `dsp_${i}`, userId: targetId, date: "2026-12-01" });
    }
    for (let i = 0; i < 500; i++) {
      mockScaleDb.tables.examAttempt.push({ id: `att_${i}`, userId: targetId });
    }
    for (let i = 0; i < 300; i++) {
      mockScaleDb.tables.aiPracticeSession.push({ id: `ai_${i}`, userId: targetId, messages: [] });
    }
    for (let i = 0; i < 200; i++) {
      mockScaleDb.tables.paymentOrder.push({ id: `po_${i}`, userId: targetId, amountVnd: 89000 });
    }

    const token = signAuthToken(
      {
        userId: targetId,
        email: "scale@xpenglish.vn",
        username: "scaleuser",
        role: "USER",
        pwdSig: computePasswordSignature(pwdHash),
      },
      3600
    );

    const res = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.33.1.1",
        },
        body: JSON.stringify({ currentPassword: "ScalePass123!" }),
      })
    );

    expect(res.status).toBe(200);
    expect(mockScaleDb.getLastTxOptions()).toEqual(ACCOUNT_DELETE_TRANSACTION_OPTIONS);
    expect(mockScaleDb.tables.profiles.some((p) => p.id === targetId)).toBe(false);
    expect(mockScaleDb.tables.userVocabulary).toHaveLength(1);
    expect(mockScaleDb.tables.userVocabulary[0].userId).toBe(bystanderId);
    expect(mockScaleDb.tables.questionAnswer).toHaveLength(0);
    expect(mockScaleDb.tables.dailySkillPractice).toHaveLength(0);
    expect(mockScaleDb.tables.examAttempt).toHaveLength(0);
    expect(mockScaleDb.tables.aiPracticeSession).toHaveLength(0);
    expect(mockScaleDb.tables.paymentOrder).toHaveLength(200);
    expect(mockScaleDb.tables.paymentOrder.every((o) => o.userId === null)).toBe(true);
  });

  it("audits EVERY table referencing Profile in prisma/schema.prisma and information_schema, failing if an unhandled table is discovered", async () => {
    const schemaSource = fs.readFileSync(
      path.resolve(process.cwd(), "prisma", "schema.prisma"),
      "utf8"
    );
    const schemaFkTables = extractProfileFkSqlTablesFromSchema(schemaSource);

    expect(schemaFkTables.length).toBeGreaterThanOrEqual(25);
    expect(schemaFkTables).toContain("payment_orders");
    expect(schemaFkTables).toContain("subscription_entitlements");
    expect(schemaFkTables).toContain("groups");
    expect(schemaFkTables).toContain("study_rooms");

    // Zero unhandled FK tables in current repo
    expect(findUnhandledProfileFkTables(schemaFkTables)).toEqual([]);

    // Adding a synthetic new FK table from information_schema MUST cause audit check to fail
    const pgTables = await queryProfileFkSqlTablesFromPostgres(async () => [
      ...schemaFkTables.map((t) => ({ table_name: t })),
      { table_name: "new_unhandled_profile_feature" },
    ]);
    expect(findUnhandledProfileFkTables(pgTables)).toEqual(["new_unhandled_profile_feature"]);
  });
});
