import { prisma } from "@/infrastructure/database/prisma";
import { comparePassword } from "@/infrastructure/auth/password";
import { resolvePremiumStatus } from "@/infrastructure/auth/sessionHelpers";
import { getJwtRevocationKey } from "@/infrastructure/auth/jwtRevocation";
import {
  hashValueForAudit,
  recordSecurityAuditEvent,
} from "@/infrastructure/security/auditLog";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { MAX_PASSWORD_LENGTH } from "@/infrastructure/security/validation";

const DELETE_REAUTH_FAIL_LIMIT = 5;
const DELETE_REAUTH_FAIL_WINDOW_MS = 15 * 60 * 1000;
const JWT_REVOCATION_TTL_MS = 31 * 24 * 60 * 60 * 1000;

export const ACCOUNT_DELETE_TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 30_000,
} as const;

export class LastAdminCannotDeleteError extends Error {
  constructor() {
    super(
      "Không thể xóa tài khoản quản trị viên (ADMIN) cuối cùng của hệ thống. Vui lòng chuyển quyền ADMIN cho tài khoản khác trước khi xóa."
    );
    this.name = "LastAdminCannotDeleteError";
  }
}

const ALLOWED_OAUTH_CONFIRM_PHRASES = new Set([
  "XOA TAI KHOAN",
  "XÓA TÀI KHOẢN",
  "DELETE ACCOUNT",
]);

interface DistributedFailState {
  count: number;
  resetAt: number;
}

function shouldSkipDistributedStore(): boolean {
  return (
    Boolean(process.env.VITEST) &&
    !process.env.UPSTASH_REDIS_REST_URL &&
    process.env.ALLOW_DISTRIBUTED_RL_IN_TEST !== "true"
  );
}

async function isDeleteReauthLockedOut(userId: string): Promise<{
  locked: boolean;
  resetSeconds: number;
}> {
  const failKey = `account_delete_fail_${userId}`;
  const memPre = memoryRateLimiter.peek(failKey, DELETE_REAUTH_FAIL_LIMIT);
  if (!memPre.allowed) {
    return { locked: true, resetSeconds: memPre.resetSeconds };
  }

  if (shouldSkipDistributedStore()) {
    return { locked: false, resetSeconds: 0 };
  }

  try {
    const rec = await sharedStore.get<DistributedFailState>(`dist:${failKey}`);
    if (rec && typeof rec.resetAt === "number" && rec.resetAt > Date.now()) {
      if (rec.count >= DELETE_REAUTH_FAIL_LIMIT) {
        return {
          locked: true,
          resetSeconds: Math.max(1, Math.ceil((rec.resetAt - Date.now()) / 1000)),
        };
      }
    }
  } catch {
    // Graceful fallback to memory limiter if distributed cache transiently unreachable
  }
  return { locked: false, resetSeconds: 0 };
}

async function recordDeleteReauthFailure(userId: string): Promise<{
  lockedNow: boolean;
  resetSeconds: number;
}> {
  const failKey = `account_delete_fail_${userId}`;
  const memRes = memoryRateLimiter.check(
    failKey,
    DELETE_REAUTH_FAIL_LIMIT,
    DELETE_REAUTH_FAIL_WINDOW_MS
  );

  if (shouldSkipDistributedStore()) {
    return {
      lockedNow: !memRes.allowed,
      resetSeconds: memRes.resetSeconds,
    };
  }

  try {
    const distKey = `dist:${failKey}`;
    const now = Date.now();
    const cur = await sharedStore.get<DistributedFailState>(distKey);
    const next: DistributedFailState =
      !cur || typeof cur.resetAt !== "number" || cur.resetAt <= now
        ? { count: 1, resetAt: now + DELETE_REAUTH_FAIL_WINDOW_MS }
        : { count: cur.count + 1, resetAt: cur.resetAt };

    const ttlSec = Math.max(1, Math.ceil((next.resetAt - now) / 1000));
    await sharedStore.set(distKey, next, ttlSec);

    if (next.count >= DELETE_REAUTH_FAIL_LIMIT) {
      return { lockedNow: true, resetSeconds: ttlSec };
    }
  } catch {
    // Fallback to in-memory decision
  }

  return {
    lockedNow: !memRes.allowed,
    resetSeconds: memRes.resetSeconds,
  };
}

async function clearDeleteReauthFailures(userId: string): Promise<void> {
  const failKey = `account_delete_fail_${userId}`;
  memoryRateLimiter.reset(failKey);
  if (!shouldSkipDistributedStore()) {
    await sharedStore.del(`dist:${failKey}`).catch(() => {});
  }
}

export function normalizeDeleteConfirmPhrase(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toUpperCase().replace(/\s+/g, " ");
}

export interface DeleteAccountParams {
  userId: string;
  currentPassword?: unknown;
  confirmPhrase?: unknown;
  confirmPremiumLoss?: unknown;
  clientIp?: string | null;
}

export type DeleteAccountResult =
  | {
      status: 200;
      deleted: true;
      summary: {
        anonymizedPaymentOrders: number;
        anonymizedSubscriptionOrders: number;
        transferredGroups: number;
        deletedGroups: number;
        transferredRooms: number;
        deletedRooms: number;
      };
    }
  | {
      status: 400 | 401 | 404 | 409 | 429;
      code: string;
      error: string;
      retryAfterSeconds?: number;
      hasActivePremium?: boolean;
      premiumTier?: string | null;
      premiumExpiresAt?: string | null;
    };

export async function executeAccountDeletion(
  params: DeleteAccountParams
): Promise<DeleteAccountResult> {
  const { userId, clientIp } = params;

  const lockState = await isDeleteReauthLockedOut(userId);
  if (lockState.locked) {
    return {
      status: 429,
      code: "DELETE_REAUTH_RATE_LIMITED",
      error: `Bạn đã nhập sai thông tin xác thực quá ${DELETE_REAUTH_FAIL_LIMIT} lần. Vui lòng thử lại sau ${Math.ceil(lockState.resetSeconds / 60)} phút.`,
      retryAfterSeconds: lockState.resetSeconds,
    };
  }

  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      passwordHash: true,
      isPremium: true,
      premiumTier: true,
      premiumStartedAt: true,
      premiumExpiresAt: true,
    },
  });

  if (!profile) {
    return {
      status: 404,
      code: "PROFILE_NOT_FOUND",
      error: "Không tìm thấy hồ sơ tài khoản.",
    };
  }

  // 1. Re-authenticate user (password accounts verify password; passwordless OAuth requires explicit phrase).
  // Note: emailVerifiedAt is intentionally NOT required so unverified learners can still delete their account.
  const hasPassword = Boolean(profile.passwordHash && profile.passwordHash.trim());
  if (hasPassword) {
    const rawPwd = typeof params.currentPassword === "string" ? params.currentPassword : "";
    if (!rawPwd || rawPwd.length > MAX_PASSWORD_LENGTH || !comparePassword(rawPwd, profile.passwordHash!)) {
      const failRes = await recordDeleteReauthFailure(userId);
      await recordSecurityAuditEvent({
        actorId: userId,
        actorRole: profile.role || "USER",
        action: failRes.lockedNow
          ? "AUTH_ACCOUNT_DELETE_RATE_LIMITED"
          : "AUTH_ACCOUNT_DELETE_FAILED",
        targetType: "Profile",
        targetId: userId,
        reason: "Incorrect password during account deletion re-authentication",
        ip: clientIp ?? null,
        throttleKey: `acct_del_fail:${userId}`,
        throttleWindowMs: 60_000,
      });

      if (failRes.lockedNow) {
        return {
          status: 429,
          code: "DELETE_REAUTH_RATE_LIMITED",
          error: `Bạn đã nhập sai mật khẩu quá ${DELETE_REAUTH_FAIL_LIMIT} lần. Vui lòng thử lại sau ${Math.ceil(failRes.resetSeconds / 60)} phút.`,
          retryAfterSeconds: failRes.resetSeconds,
        };
      }

      return {
        status: 401,
        code: "INVALID_PASSWORD",
        error: "Mật khẩu hiện tại không chính xác.",
      };
    }
  } else {
    const normalizedPhrase = normalizeDeleteConfirmPhrase(params.confirmPhrase);
    if (!ALLOWED_OAUTH_CONFIRM_PHRASES.has(normalizedPhrase)) {
      const failRes = await recordDeleteReauthFailure(userId);
      if (failRes.lockedNow) {
        return {
          status: 429,
          code: "DELETE_REAUTH_RATE_LIMITED",
          error: `Bạn đã nhập sai quá ${DELETE_REAUTH_FAIL_LIMIT} lần. Vui lòng thử lại sau ${Math.ceil(failRes.resetSeconds / 60)} phút.`,
          retryAfterSeconds: failRes.resetSeconds,
        };
      }
      return {
        status: 400,
        code: "CONFIRM_PHRASE_REQUIRED",
        error: 'Vui lòng nhập chính xác cụm từ "XOA TAI KHOAN" để xác nhận xóa tài khoản.',
      };
    }
  }

  await clearDeleteReauthFailures(userId);

  if (profile.role === "ADMIN" && typeof prisma.profile.count === "function") {
    const otherAdminsCount = await prisma.profile.count({
      where: { role: "ADMIN", id: { not: userId } },
    });
    if (otherAdminsCount === 0) {
      return {
        status: 409,
        code: "LAST_ADMIN_CANNOT_DELETE",
        error: new LastAdminCannotDeleteError().message,
      };
    }
  }

  // 2. Check active Premium membership & require explicit second confirmation
  const now = new Date();
  const profilePremium = resolvePremiumStatus(profile);
  const activeEntitlements = await prisma.subscriptionEntitlement.findMany({
    where: {
      userId,
      status: "ACTIVE",
      OR: [{ isLifetime: true }, { endsAt: { gt: now } }],
    },
    select: {
      id: true,
      planId: true,
      endsAt: true,
      isLifetime: true,
    },
  });

  const hasActivePremium = profilePremium.isPremium || activeEntitlements.length > 0;
  const effectiveTier = profilePremium.premiumTier ?? activeEntitlements[0]?.planId ?? null;
  const rawExpiry = profile.premiumExpiresAt ?? activeEntitlements[0]?.endsAt ?? null;
  const effectiveExpiryIso =
    rawExpiry instanceof Date
      ? rawExpiry.toISOString()
      : rawExpiry
        ? String(rawExpiry)
        : null;

  if (hasActivePremium && params.confirmPremiumLoss !== true) {
    return {
      status: 409,
      code: "PREMIUM_ACTIVE_CONFIRMATION_REQUIRED",
      hasActivePremium: true,
      premiumTier: effectiveTier,
      premiumExpiresAt: effectiveExpiryIso,
      error:
        "Tài khoản đang có gói Premium còn thời hạn. Nếu xóa tài khoản, quyền lợi Premium sẽ mất vĩnh viễn và hệ thống KHÔNG hoàn tiền tự động. Vui lòng xác nhận lần hai để tiếp tục.",
    };
  }

  // 3. Single atomic transaction wiping all personal data, handling groups/rooms/Restrict FKs,
  // anonymizing accounting orders & AuditLogs, and persisting JWT revocation cutoff.
  const nowMs = Date.now();
  const userHash = hashValueForAudit(userId);
  const emailHash = hashValueForAudit(profile.email);
  const deletedActorRef = `deleted:${userHash}`;
  const revocationKey = getJwtRevocationKey(userId);

  let txSummary: {
    anonymizedPaymentOrders: number;
    anonymizedSubscriptionOrders: number;
    transferredGroups: number;
    deletedGroups: number;
    transferredRooms: number;
    deletedRooms: number;
  };
  try {
    txSummary = await prisma.$transaction(
      async (tx: any) => {
        if (profile.role === "ADMIN") {
          if (typeof tx.$queryRawUnsafe === "function") {
            await tx.$queryRawUnsafe(
              `SELECT id FROM "profiles" WHERE role = 'ADMIN' FOR UPDATE`
            );
          }
          if (typeof tx.profile?.count === "function") {
            const remainingOtherAdmins = await tx.profile.count({
              where: { role: "ADMIN", id: { not: userId } },
            });
            if (remainingOtherAdmins === 0) {
              throw new LastAdminCannotDeleteError();
            }
          }
        }
        let transferredGroups = 0;
    let deletedGroups = 0;
    let transferredRooms = 0;
    let deletedRooms = 0;

    // A. Groups created by user -> promote another member (prefer ADMIN) or delete empty group
    const createdGroups = await tx.group.findMany({
      where: { createdById: userId },
      include: {
        members: {
          where: { userId: { not: userId } },
          orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
          take: 1,
        },
      },
    });
    for (const grp of createdGroups) {
      const successor = grp.members?.[0];
      if (successor) {
        await tx.group.update({
          where: { id: grp.id },
          data: { createdById: successor.userId },
        });
        await tx.groupMember.update({
          where: { groupId_userId: { groupId: grp.id, userId: successor.userId } },
          data: { role: "ADMIN" },
        });
        transferredGroups += 1;
      } else {
        await tx.group.delete({ where: { id: grp.id } });
        deletedGroups += 1;
      }
    }

    // B. StudyRooms created by user -> transfer to longest-standing active member or delete solo room
    const createdRooms = await tx.studyRoom.findMany({
      where: { createdById: userId },
      include: {
        members: {
          where: { userId: { not: userId } },
          orderBy: { joinedAt: "asc" },
          take: 1,
        },
      },
    });
    for (const room of createdRooms) {
      const successor = room.members?.[0];
      if (successor) {
        await tx.studyRoom.update({
          where: { id: room.id },
          data: { createdById: successor.userId },
        });
        transferredRooms += 1;
      } else {
        await tx.studyRoom.delete({ where: { id: room.id } });
        deletedRooms += 1;
      }
    }

    // C. Delete SubscriptionEntitlement BEFORE deleting Profile or updating orders (orderId uses Restrict)
    await tx.subscriptionEntitlement.deleteMany({ where: { userId } });

    // D. Anonymize financial transactions (keep amount, order codes, timestamps for accounting)
    const paymentOrdersRes = await tx.paymentOrder.updateMany({
      where: { userId },
      data: { userId: null },
    });
    const subscriptionOrdersRes = await tx.subscriptionOrder.updateMany({
      where: { userId },
      data: { userId: null },
    });

    // E. Anonymize SetNull community/catalog references & non-FK submitter fields
    await tx.roomMessage.updateMany({
      where: { userId },
      data: { userId: null },
    });
    await tx.lessonRequest.updateMany({
      where: { userId },
      data: { userId: null, notes: null },
    });
    await tx.videoLesson.updateMany({
      where: { submittedByUserId: userId },
      data: { submittedByUserId: null },
    });

    // F. Hard-delete tables storing userId WITHOUT a FK relation to Profile
    await tx.aiPracticeSession.deleteMany({ where: { userId } });
    await tx.seasonRewardClaim.deleteMany({ where: { userId } });

    // G. Hard-delete personal Cascade tables explicitly so both DB cascade & relational tx guarantee zero leftovers
    await tx.questionAnswer.deleteMany({ where: { attempt: { userId } } });
    await tx.examAttempt.deleteMany({ where: { userId } });
    await tx.dailyTask.deleteMany({ where: { plan: { userId } } });
    await tx.studyPlan.deleteMany({ where: { userId } });
    await tx.comment.deleteMany({
      where: { OR: [{ userId }, { post: { userId } }] },
    });
    await tx.like.deleteMany({
      where: { OR: [{ userId }, { post: { userId } }] },
    });
    await tx.post.deleteMany({ where: { userId } });
    await tx.friendship.deleteMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
    });
    await tx.groupMember.deleteMany({ where: { userId } });
    await tx.studyRoomMember.deleteMany({ where: { userId } });
    await tx.userVocabulary.deleteMany({ where: { userId } });
    await tx.matchHistory.deleteMany({ where: { userId } });
    await tx.grammarProgress.deleteMany({ where: { userId } });
    await tx.purchaseLog.deleteMany({ where: { userId } });
    await tx.listeningProgress.deleteMany({ where: { userId } });
    await tx.listeningNote.deleteMany({ where: { userId } });
    await tx.dailySkillPractice.deleteMany({ where: { userId } });
    await tx.readingProgress.deleteMany({ where: { userId } });
    await tx.roadmapProgress.deleteMany({ where: { userId } });
    await tx.userSavedVideo.deleteMany({ where: { userId } });

    // H. Clean user-scoped EphemeralState keys & atomically upsert JWT revocation cutoff
    await tx.ephemeralState.deleteMany({
      where: {
        key: { contains: userId },
        NOT: { key: revocationKey },
      },
    });
    await tx.ephemeralState.upsert({
      where: { key: revocationKey },
      create: {
        key: revocationKey,
        valueJson: JSON.stringify({ revokedBeforeMs: nowMs, accountDeleted: true }),
        expiresAt: new Date(nowMs + JWT_REVOCATION_TTL_MS),
      },
      update: {
        valueJson: JSON.stringify({ revokedBeforeMs: nowMs, accountDeleted: true }),
        expiresAt: new Date(nowMs + JWT_REVOCATION_TTL_MS),
      },
    });

    // I. Hard-delete Profile
    await tx.profile.delete({ where: { id: userId } });

    // J. Scrub PII from prior AuditLogs referencing userId / emailHash & append anonymized deletion record
    await tx.auditLog.updateMany({
      where: { actorId: userId },
      data: {
        actorId: deletedActorRef,
        reason: "Đã ẩn danh hóa dữ liệu sau khi xóa tài khoản",
        metadata: { anonymized: true },
        ipHash: null,
      },
    });
    await tx.auditLog.updateMany({
      where: { targetId: userId },
      data: {
        targetId: deletedActorRef,
        metadata: { anonymized: true },
      },
    });
    if (emailHash !== "none") {
      await tx.auditLog.updateMany({
        where: { targetType: "AuthLogin", targetId: emailHash },
        data: {
          metadata: { anonymized: true },
          ipHash: null,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: deletedActorRef,
        actorRole: profile.role || "USER",
        action: "AUTH_ACCOUNT_DELETED",
        targetType: "Profile",
        targetId: deletedActorRef,
        reason: "Account permanently deleted by owner",
        metadata: {
          emailHash,
          hadActivePremium: hasActivePremium,
          anonymizedPaymentOrders: paymentOrdersRes?.count ?? 0,
          anonymizedSubscriptionOrders: subscriptionOrdersRes?.count ?? 0,
          transferredGroups,
          deletedGroups,
          transferredRooms,
          deletedRooms,
        },
        ipHash: clientIp ? hashValueForAudit(clientIp) : null,
      },
    });

    return {
      anonymizedPaymentOrders: paymentOrdersRes?.count ?? 0,
      anonymizedSubscriptionOrders: subscriptionOrdersRes?.count ?? 0,
      transferredGroups,
      deletedGroups,
      transferredRooms,
      deletedRooms,
    };
  }, ACCOUNT_DELETE_TRANSACTION_OPTIONS);
  } catch (txError) {
    if (txError instanceof LastAdminCannotDeleteError) {
      return {
        status: 409,
        code: "LAST_ADMIN_CANNOT_DELETE",
        error: txError.message,
      };
    }
    throw txError;
  }

  return {
    status: 200,
    deleted: true,
    summary: txSummary,
  };
}
