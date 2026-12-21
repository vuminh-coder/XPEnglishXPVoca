import crypto from "crypto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { hashPassword, computePasswordSignature } from "@/infrastructure/auth/password";
import { signAuthToken } from "@/infrastructure/auth/jwt";

const mockSim = vi.hoisted(() => {
  const db: Record<string, any[]> = {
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

  function matchWhere(row: any, where: any): boolean {
    if (!where) return true;
    for (const [k, cond] of Object.entries(where)) {
      if (k === "OR" && Array.isArray(cond)) {
        if (!cond.some((c) => matchWhere(row, c))) return false;
        continue;
      }
      if (k === "AND" && Array.isArray(cond)) {
        if (!cond.every((c) => matchWhere(row, c))) return false;
        continue;
      }
      if (k === "NOT") {
        if (matchWhere(row, cond)) return false;
        continue;
      }
      if (k === "groupId_userId" && typeof cond === "object" && cond !== null) {
        if (row.groupId !== (cond as any).groupId || row.userId !== (cond as any).userId) {
          return false;
        }
        continue;
      }
      if (k === "post" && typeof cond === "object" && cond !== null) {
        const postRow = db.post.find((p) => p.id === row.postId);
        if (!postRow || !matchWhere(postRow, cond)) return false;
        continue;
      }
      if (k === "attempt" && typeof cond === "object" && cond !== null) {
        const attemptRow = db.examAttempt.find((a) => a.id === row.attemptId);
        if (!attemptRow || !matchWhere(attemptRow, cond)) return false;
        continue;
      }
      if (k === "plan" && typeof cond === "object" && cond !== null) {
        const planRow = db.studyPlan.find((p) => p.id === row.planId);
        if (!planRow || !matchWhere(planRow, cond)) return false;
        continue;
      }

      if (cond !== null && typeof cond === "object" && !(cond instanceof Date)) {
        const cObj = cond as Record<string, any>;
        if ("not" in cObj && row[k] === cObj.not) return false;
        if ("contains" in cObj && !String(row[k] ?? "").includes(String(cObj.contains))) {
          return false;
        }
        if ("gt" in cObj) {
          const val = row[k] ? new Date(row[k]).getTime() : 0;
          if (!(val > new Date(cObj.gt).getTime())) return false;
        }
        continue;
      }

      if (row[k] !== cond) return false;
    }
    return true;
  }

  function makeTableDelegate(tableKey: keyof typeof db) {
    return {
      findMany: vi.fn(async (args?: any) => {
        let rows = db[tableKey].filter((r) => matchWhere(r, args?.where));
        if (args?.include?.members) {
          const memWhere = args.include.members.where;
          const memTable = tableKey === "group" ? db.groupMember : db.studyRoomMember;
          const fk = tableKey === "group" ? "groupId" : "roomId";
          rows = rows.map((r) => {
            let members = memTable.filter(
              (m) => m[fk] === r.id && matchWhere(m, memWhere)
            );
            if (Array.isArray(args.include.members.orderBy)) {
              members = [...members].sort((a, b) => {
                if (a.role !== b.role) return String(a.role).localeCompare(String(b.role));
                return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
              });
            }
            if (args.include.members.take) {
              members = members.slice(0, args.include.members.take);
            }
            return { ...r, members };
          });
        }
        return rows;
      }),
      findUnique: vi.fn(async (args: any) => {
        const found = db[tableKey].find((r) => matchWhere(r, args?.where)) ?? null;
        return found ? { ...found } : null;
      }),
      findFirst: vi.fn(async (args: any) => {
        const found = db[tableKey].find((r) => matchWhere(r, args?.where)) ?? null;
        return found ? { ...found } : null;
      }),
      count: vi.fn(async (args?: any) =>
        db[tableKey].filter((r) => matchWhere(r, args?.where)).length
      ),
      create: vi.fn(async ({ data }: any) => {
        const row = { id: data.id || `id_${Math.random().toString(36).slice(2, 8)}`, ...data };
        db[tableKey].push(row);
        return row;
      }),
      upsert: vi.fn(async ({ where, create, update }: any) => {
        const idx = db[tableKey].findIndex((r) => matchWhere(r, where));
        if (idx >= 0) {
          db[tableKey][idx] = { ...db[tableKey][idx], ...update };
          return db[tableKey][idx];
        }
        const row = { ...where, ...create };
        db[tableKey].push(row);
        return row;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = db[tableKey].findIndex((r) => matchWhere(r, where));
        if (idx === -1) throw new Error(`Record not found in ${tableKey}`);
        db[tableKey][idx] = { ...db[tableKey][idx], ...data };
        return db[tableKey][idx];
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < db[tableKey].length; i++) {
          if (matchWhere(db[tableKey][i], where)) {
            db[tableKey][i] = { ...db[tableKey][i], ...data };
            count += 1;
          }
        }
        return { count };
      }),
      delete: vi.fn(async ({ where }: any) => {
        const idx = db[tableKey].findIndex((r) => matchWhere(r, where));
        if (idx === -1) throw new Error(`Record not found in ${tableKey}`);
        const [removed] = db[tableKey].splice(idx, 1);
        // Cascade Group/StudyRoom deletion cleanly just like Postgres
        if (tableKey === "group") {
          db.groupMember = db.groupMember.filter((m) => m.groupId !== removed.id);
        }
        if (tableKey === "studyRoom") {
          db.studyRoomMember = db.studyRoomMember.filter((m) => m.roomId !== removed.id);
          db.roomMessage = db.roomMessage.filter((m) => m.roomId !== removed.id);
        }
        return removed;
      }),
      deleteMany: vi.fn(async (args?: any) => {
        const before = db[tableKey].length;
        db[tableKey] = db[tableKey].filter((r) => !matchWhere(r, args?.where));
        return { count: before - db[tableKey].length };
      }),
    };
  }

  const profileDelegate = {
    ...makeTableDelegate("profiles"),
    delete: vi.fn(async ({ where }: any) => {
      const idx = db.profiles.findIndex((r) => matchWhere(r, where));
      if (idx === -1) throw new Error("Profile not found");
      const uid = db.profiles[idx].id;
      // Enforce SQL Restrict check just like real PostgreSQL SubscriptionEntitlement -> PaymentOrder
      if (
        db.subscriptionEntitlement.some(
          (e) => e.userId === uid && e.orderId && db.paymentOrder.some((o) => o.id === e.orderId)
        )
      ) {
        throw new Error("FK_RESTRICT_SIMULATION: SubscriptionEntitlement still exists for PaymentOrder");
      }
      const [removed] = db.profiles.splice(idx, 1);
      return removed;
    }),
  };

  const prismaMock: any = {
    profile: profileDelegate,
    userVocabulary: makeTableDelegate("userVocabulary"),
    post: makeTableDelegate("post"),
    comment: makeTableDelegate("comment"),
    like: makeTableDelegate("like"),
    friendship: makeTableDelegate("friendship"),
    group: makeTableDelegate("group"),
    groupMember: makeTableDelegate("groupMember"),
    examAttempt: makeTableDelegate("examAttempt"),
    questionAnswer: makeTableDelegate("questionAnswer"),
    studyPlan: makeTableDelegate("studyPlan"),
    dailyTask: makeTableDelegate("dailyTask"),
    matchHistory: makeTableDelegate("matchHistory"),
    grammarProgress: makeTableDelegate("grammarProgress"),
    purchaseLog: makeTableDelegate("purchaseLog"),
    studyRoom: makeTableDelegate("studyRoom"),
    studyRoomMember: makeTableDelegate("studyRoomMember"),
    roomMessage: makeTableDelegate("roomMessage"),
    listeningProgress: makeTableDelegate("listeningProgress"),
    listeningNote: makeTableDelegate("listeningNote"),
    dailySkillPractice: makeTableDelegate("dailySkillPractice"),
    aiPracticeSession: makeTableDelegate("aiPracticeSession"),
    subscriptionOrder: makeTableDelegate("subscriptionOrder"),
    paymentOrder: makeTableDelegate("paymentOrder"),
    subscriptionEntitlement: makeTableDelegate("subscriptionEntitlement"),
    auditLog: makeTableDelegate("auditLog"),
    seasonRewardClaim: makeTableDelegate("seasonRewardClaim"),
    videoLesson: makeTableDelegate("videoLesson"),
    readingProgress: makeTableDelegate("readingProgress"),
    lessonRequest: makeTableDelegate("lessonRequest"),
    ephemeralState: makeTableDelegate("ephemeralState"),
    roadmapProgress: makeTableDelegate("roadmapProgress"),
    userSavedVideo: makeTableDelegate("userSavedVideo"),
    $transaction: vi.fn(async (fn: (tx: any) => Promise<any>) => fn(prismaMock)),
  };

  function reset() {
    for (const k of Object.keys(db)) {
      db[k].length = 0;
    }
  }

  return { db, prismaMock, reset };
});

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockSim.prismaMock,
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
import { GET as meGET } from "@/app/api/auth/me/route";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";

function seedFullRelationalDataset(options?: {
  targetPasswordHash?: string | null;
  targetIsPremium?: boolean;
  emailVerifiedAt?: Date | null;
}) {
  const targetId = "usr_delete_target";
  const bystanderId = "usr_bystander_safe";
  const pwdHash =
    options?.targetPasswordHash === undefined
      ? hashPassword("MyCurrentPass123!")
      : options.targetPasswordHash;
  const futureDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

  mockSim.db.profiles.push(
    {
      id: targetId,
      email: "victim@xpenglish.vn",
      username: "victim",
      fullName: "Target User",
      role: "USER",
      passwordHash: pwdHash,
      emailVerifiedAt: options?.emailVerifiedAt === undefined ? null : options.emailVerifiedAt,
      isPremium: Boolean(options?.targetIsPremium),
      premiumTier: options?.targetIsPremium ? "yearly" : null,
      premiumStartedAt: options?.targetIsPremium ? new Date("2026-01-01T00:00:00.000Z") : null,
      premiumExpiresAt: options?.targetIsPremium ? futureDate : null,
      totalXp: 500,
      coins: 200,
      streakFreezes: 1,
    },
    {
      id: bystanderId,
      email: "bystander@xpenglish.vn",
      username: "bystander",
      fullName: "Bystander User",
      role: "USER",
      passwordHash: hashPassword("Bystander123!"),
      emailVerifiedAt: new Date(),
      isPremium: false,
      totalXp: 300,
    }
  );

  // Payments V1 + V2 + Restrict Entitlement
  mockSim.db.paymentOrder.push(
    {
      id: "po_target_1",
      userId: targetId,
      planId: "yearly",
      amountVnd: 828000,
      status: "PAID",
      transferSyntax: "PAY TARGET 1",
    },
    {
      id: "po_bystander_1",
      userId: bystanderId,
      planId: "monthly",
      amountVnd: 89000,
      status: "PAID",
      transferSyntax: "PAY SAFE 1",
    }
  );
  mockSim.db.subscriptionOrder.push({
    id: "so_target_1",
    userId: targetId,
    planKey: "yearly",
    amount: 828000,
    currency: "VND",
    transferSyntax: "XP PRO TARGET",
    status: "completed",
  });
  mockSim.db.subscriptionEntitlement.push({
    id: "ent_target_1",
    userId: targetId,
    orderId: "po_target_1",
    planId: "yearly",
    startsAt: new Date("2026-01-01T00:00:00.000Z"),
    endsAt: options?.targetIsPremium ? futureDate : new Date("2025-01-01T00:00:00.000Z"),
    isLifetime: false,
    status: options?.targetIsPremium ? "ACTIVE" : "EXPIRED",
  });

  // Groups: 1 shared (should transfer to bystander), 1 solo (should delete)
  mockSim.db.group.push(
    { id: "grp_shared", name: "Shared IELTS", createdById: targetId },
    { id: "grp_solo", name: "Solo Group", createdById: targetId }
  );
  mockSim.db.groupMember.push(
    { groupId: "grp_shared", userId: targetId, role: "ADMIN", joinedAt: new Date("2026-01-01") },
    { groupId: "grp_shared", userId: bystanderId, role: "MEMBER", joinedAt: new Date("2026-01-02") },
    { groupId: "grp_solo", userId: targetId, role: "ADMIN", joinedAt: new Date("2026-01-01") }
  );

  // StudyRooms: 1 shared (should transfer to bystander), 1 solo (should delete)
  mockSim.db.studyRoom.push(
    { id: "room_shared", name: "Shared Focus", createdById: targetId },
    { id: "room_solo", name: "Solo Room", createdById: targetId }
  );
  mockSim.db.studyRoomMember.push(
    { roomId: "room_shared", userId: targetId, joinedAt: new Date("2026-01-01"), status: "FOCUSING" },
    { roomId: "room_shared", userId: bystanderId, joinedAt: new Date("2026-01-03"), status: "FOCUSING" },
    { roomId: "room_solo", userId: targetId, joinedAt: new Date("2026-01-01"), status: "FOCUSING" }
  );
  mockSim.db.roomMessage.push(
    { id: "msg_shared_target", roomId: "room_shared", userId: targetId, content: "Hi all" },
    { id: "msg_solo_target", roomId: "room_solo", userId: targetId, content: "Solo note" }
  );

  // Personal tables (Cascade + Non-FK)
  mockSim.db.userVocabulary.push(
    { id: BigInt(1), userId: targetId, vocabId: "w1", proficiency: 3 },
    { id: BigInt(2), userId: bystanderId, vocabId: "w2", proficiency: 2 }
  );
  mockSim.db.post.push({ id: "post_t", userId: targetId, content: "My post" });
  mockSim.db.comment.push({ id: "cmt_t", postId: "post_t", userId: targetId, content: "Self cmt" });
  mockSim.db.like.push({ postId: "post_t", userId: targetId });
  mockSim.db.friendship.push({ id: "fr_1", senderId: targetId, receiverId: bystanderId, status: "ACCEPTED" });
  mockSim.db.examAttempt.push({ id: "att_t", userId: targetId, examId: "ex_1" });
  mockSim.db.questionAnswer.push({ id: "qa_t", attemptId: "att_t", questionId: "q_1" });
  mockSim.db.studyPlan.push({ id: "plan_t", userId: targetId, targetExam: "TOEIC" });
  mockSim.db.dailyTask.push({ id: "task_t", planId: "plan_t", taskType: "vocab" });
  mockSim.db.matchHistory.push({ id: "mh_t", userId: targetId, opponent: "Bot", result: "WIN" });
  mockSim.db.grammarProgress.push({ id: "gp_t", userId: targetId, topicId: "tenses" });
  mockSim.db.purchaseLog.push({ id: "pl_t", userId: targetId, itemId: "frame_1", cost: 50 });
  mockSim.db.listeningProgress.push({ id: "lp_t", userId: targetId, lessonId: "ll_1" });
  mockSim.db.listeningNote.push({ id: "ln_t", userId: targetId, lessonId: "ll_1", content: "note" });
  mockSim.db.dailySkillPractice.push({ id: "dsp_t", userId: targetId, skill: "vocab", date: "2026-12-20" });
  mockSim.db.aiPracticeSession.push(
    { id: "ai_t", userId: targetId, mode: "tutor", messages: [{ role: "user", content: "Secret chat" }] },
    { id: "ai_b", userId: bystanderId, mode: "tutor", messages: [{ role: "user", content: "Keep me" }] }
  );
  mockSim.db.seasonRewardClaim.push({ userId: targetId, seasonId: "2026S4", tierId: "t1", coins: 50 });
  mockSim.db.videoLesson.push({ id: "vid_1", submittedByUserId: targetId, title: "TED" });
  mockSim.db.readingProgress.push({ id: "rp_t", userId: targetId, passageId: "p_1" });
  mockSim.db.lessonRequest.push({ id: "lr_t", userId: targetId, youtubeUrl: "https://youtu.be/abc", notes: "my PII" });
  mockSim.db.ephemeralState.push({
    key: `xp_lock:${targetId}`,
    valueJson: "1",
    expiresAt: futureDate,
  });
  mockSim.db.roadmapProgress.push({ userId: targetId, completedStepIds: ["s1"] });
  mockSim.db.userSavedVideo.push({ id: "usv_t", userId: targetId, videoId: "yt_1" });
  mockSim.db.auditLog.push({
    id: "aud_old_pii",
    actorId: targetId,
    actorRole: "USER",
    action: "AUTH_VERIFICATION_EMAIL_SENT",
    targetType: "Profile",
    targetId: targetId,
    reason: "Sent email",
    metadata: { maskedEmail: "v***@x***.vn" },
    ipHash: "old_ip_hash",
  });

  const token = signAuthToken(
    {
      userId: targetId,
      email: "victim@xpenglish.vn",
      username: "victim",
      role: "USER",
      pwdSig: pwdHash ? computePasswordSignature(pwdHash) : null,
    },
    3600
  );

  return { targetId, bystanderId, token };
}

describe("Đợt 3B-2: DELETE /api/user/account", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSim.reset();
    memoryRateLimiter.reset("account_delete_fail_usr_delete_target");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enforces auth (401), CSRF (403), wrong-password lockout (429), and allows unverified email deletion", async () => {
    const { token } = seedFullRelationalDataset({ emailVerifiedAt: null });

    const unauthRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ currentPassword: "MyCurrentPass123!" }),
      })
    );
    expect(unauthRes.status).toBe(401);

    const csrfRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          origin: "https://evil.example",
        },
        body: JSON.stringify({ currentPassword: "MyCurrentPass123!" }),
      })
    );
    expect(csrfRes.status).toBe(403);

    // 5 wrong password attempts then 6th triggers 429 lockout without deleting user
    for (let i = 0; i < 6; i++) {
      const res = await deleteAccountDELETE(
        new NextRequest("http://localhost:3000/api/user/account", {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
            cookie: `xp_voca_session=${token}`,
            "x-forwarded-for": "10.32.1.1",
          },
          body: JSON.stringify({ currentPassword: "WrongPassword!" }),
        })
      );
      expect(res.status).toBe(i < 5 ? 401 : 429);
    }
    expect(mockSim.db.profiles).toHaveLength(2);
  });

  it("requires second confirmation when user has active Premium with non-refundable warning (409 -> 200)", async () => {
    const { targetId, token } = seedFullRelationalDataset({
      targetIsPremium: true,
      emailVerifiedAt: null,
    });

    // First attempt with valid password but confirmPremiumLoss missing -> 409 warning, NO deletion!
    const warnRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.32.2.1",
        },
        body: JSON.stringify({ currentPassword: "MyCurrentPass123!" }),
      })
    );
    const warnJson = await warnRes.json();
    expect(warnRes.status).toBe(409);
    expect(warnJson.code).toBe("PREMIUM_ACTIVE_CONFIRMATION_REQUIRED");
    expect(warnJson.hasActivePremium).toBe(true);
    expect(warnJson.error).toMatch(/hoàn tiền/i);
    expect(mockSim.db.profiles.some((p) => p.id === targetId)).toBe(true);

    // Second attempt with confirmPremiumLoss: true -> 200 succeeds even if emailVerifiedAt === null!
    const okRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.32.2.1",
        },
        body: JSON.stringify({
          currentPassword: "MyCurrentPass123!",
          confirmPremiumLoss: true,
        }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(mockSim.db.profiles.some((p) => p.id === targetId)).toBe(false);
  });

  it("supports OAuth accounts without password via typed confirmation phrase", async () => {
    const { targetId, token } = seedFullRelationalDataset({ targetPasswordHash: null });

    const missingPhraseRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.32.3.1",
        },
        body: JSON.stringify({ confirmPhrase: "wrong" }),
      })
    );
    expect(missingPhraseRes.status).toBe(400);

    const okRes = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.32.3.1",
        },
        body: JSON.stringify({ confirmPhrase: "XOA TAI KHOAN" }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(mockSim.db.profiles.some((p) => p.id === targetId)).toBe(false);
  });

  it("hard-deletes Profile & ALL personal tables, transfers/deletes rooms & groups, handles Entitlement Restrict, anonymizes orders & AuditLogs, and revokes old JWT", async () => {
    const { targetId, bystanderId, token } = seedFullRelationalDataset({ emailVerifiedAt: null });

    const res = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.32.4.1",
        },
        body: JSON.stringify({ currentPassword: "MyCurrentPass123!" }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(res.cookies.get("xp_voca_session")?.value).toBe("");

    // 1. ZERO rows anywhere bound to targetId across ALL tables
    expect(mockSim.db.profiles.some((p) => p.id === targetId)).toBe(false);
    expect(mockSim.db.userVocabulary.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.post.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.comment.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.like.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.friendship.some((r) => r.senderId === targetId || r.receiverId === targetId)).toBe(false);
    expect(mockSim.db.groupMember.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.examAttempt.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.questionAnswer).toHaveLength(0);
    expect(mockSim.db.studyPlan.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.dailyTask).toHaveLength(0);
    expect(mockSim.db.matchHistory.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.grammarProgress.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.purchaseLog.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.studyRoomMember.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.roomMessage.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.listeningProgress.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.listeningNote.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.dailySkillPractice.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.aiPracticeSession.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.seasonRewardClaim.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.videoLesson.some((r) => r.submittedByUserId === targetId)).toBe(false);
    expect(mockSim.db.readingProgress.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.lessonRequest.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.roadmapProgress.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.userSavedVideo.some((r) => r.userId === targetId)).toBe(false);
    expect(mockSim.db.subscriptionEntitlement.some((r) => r.userId === targetId)).toBe(false);

    // 2. PaymentOrder & SubscriptionOrder preserved anonymized (userId = null)
    const poTarget = mockSim.db.paymentOrder.find((o) => o.id === "po_target_1");
    expect(poTarget).toBeTruthy();
    expect(poTarget.userId).toBeNull();
    expect(poTarget.amountVnd).toBe(828000);
    expect(poTarget.transferSyntax).toBe("PAY TARGET 1");

    const soTarget = mockSim.db.subscriptionOrder.find((o) => o.id === "so_target_1");
    expect(soTarget).toBeTruthy();
    expect(soTarget.userId).toBeNull();
    expect(soTarget.amount).toBe(828000);

    // 3. Groups & StudyRooms: shared transferred to bystander, solo deleted
    const sharedGrp = mockSim.db.group.find((g) => g.id === "grp_shared");
    expect(sharedGrp?.createdById).toBe(bystanderId);
    expect(mockSim.db.groupMember.find((m) => m.groupId === "grp_shared" && m.userId === bystanderId)?.role).toBe("ADMIN");
    expect(mockSim.db.group.some((g) => g.id === "grp_solo")).toBe(false);

    const sharedRoom = mockSim.db.studyRoom.find((r) => r.id === "room_shared");
    expect(sharedRoom?.createdById).toBe(bystanderId);
    expect(mockSim.db.studyRoom.some((r) => r.id === "room_solo")).toBe(false);

    // 4. Bystander data completely untouched
    expect(mockSim.db.profiles.some((p) => p.id === bystanderId)).toBe(true);
    expect(mockSim.db.aiPracticeSession.some((a) => a.userId === bystanderId)).toBe(true);
    expect(mockSim.db.paymentOrder.find((o) => o.id === "po_bystander_1")?.userId).toBe(bystanderId);

    // 5. AuditLog scrubbed old PII + recorded AUTH_ACCOUNT_DELETED with emailHash
    expect(mockSim.db.auditLog.some((l) => l.actorId === targetId || l.targetId === targetId)).toBe(false);
    expect(JSON.stringify(mockSim.db.auditLog)).not.toContain("victim@xpenglish.vn");
    expect(JSON.stringify(mockSim.db.auditLog)).not.toContain("v***@x***.vn");
    const delAudit = mockSim.db.auditLog.find((l) => l.action === "AUTH_ACCOUNT_DELETED");
    expect(delAudit).toBeTruthy();
    expect(delAudit.metadata.emailHash).toBe(
      crypto.createHash("sha256").update("victim@xpenglish.vn").digest("hex").slice(0, 24)
    );

    // 6. Old JWT token immediately rejected by auth resolver and /api/auth/me!
    const oldMeRes = await meGET(
      new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { cookie: `xp_voca_session=${token}` },
      })
    );
    expect(oldMeRes.status).toBe(401);
    const resolvedAfterDelete = await getAuthenticatedUserId(
      new NextRequest("http://localhost:3000/api/auth/export", {
        headers: { cookie: `xp_voca_session=${token}` },
      })
    );
    expect(resolvedAfterDelete).toBeNull();
  });

  it("blocks deleting the last ADMIN account (409 LAST_ADMIN_CANNOT_DELETE) while allowing ADMIN deletion when another ADMIN exists", async () => {
    const admin1Hash = hashPassword("AdminPass123!");
    const admin2Hash = hashPassword("AdminPass456!");
    mockSim.db.profiles.push(
      {
        id: "usr_admin_1",
        email: "admin1@xpenglish.vn",
        username: "admin1",
        role: "ADMIN",
        passwordHash: admin1Hash,
        isPremium: false,
      },
      {
        id: "usr_admin_2",
        email: "admin2@xpenglish.vn",
        username: "admin2",
        role: "ADMIN",
        passwordHash: admin2Hash,
        isPremium: false,
      }
    );

    const token1 = signAuthToken(
      {
        userId: "usr_admin_1",
        email: "admin1@xpenglish.vn",
        username: "admin1",
        role: "ADMIN",
        pwdSig: computePasswordSignature(admin1Hash),
      },
      3600
    );
    const token2 = signAuthToken(
      {
        userId: "usr_admin_2",
        email: "admin2@xpenglish.vn",
        username: "admin2",
        role: "ADMIN",
        pwdSig: computePasswordSignature(admin2Hash),
      },
      3600
    );

    // 1. Two admins exist -> admin_1 CAN delete its account cleanly
    const del1Res = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token1}`,
          "x-forwarded-for": "10.34.1.1",
        },
        body: JSON.stringify({ currentPassword: "AdminPass123!" }),
      })
    );
    expect(del1Res.status).toBe(200);
    expect(mockSim.db.profiles).toHaveLength(1);
    expect(mockSim.db.profiles[0].id).toBe("usr_admin_2");

    // 2. admin_2 is now the LAST ADMIN -> must be blocked cleanly with 409
    const del2Res = await deleteAccountDELETE(
      new NextRequest("http://localhost:3000/api/user/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token2}`,
          "x-forwarded-for": "10.34.1.2",
        },
        body: JSON.stringify({ currentPassword: "AdminPass456!" }),
      })
    );
    const del2Json = await del2Res.json();
    expect(del2Res.status).toBe(409);
    expect(del2Json.code).toBe("LAST_ADMIN_CANNOT_DELETE");
    expect(del2Json.error).toMatch(/ADMIN.*cuối cùng/i);
    expect(mockSim.db.profiles).toHaveLength(1);
    expect(mockSim.db.profiles[0].id).toBe("usr_admin_2");
    expect(mockSim.db.ephemeralState.some((e) => e.key.includes("usr_admin_2"))).toBe(false);
  });
});
