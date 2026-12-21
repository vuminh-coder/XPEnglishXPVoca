import { DAY_MS, GIFT_LABELS } from "../constants";
import {
  EntitlementRecord,
  EntitlementSummary,
  GrantEntitlementInput,
  GrantEntitlementResult,
  PaymentDomainError,
} from "../types";
import {
  PaymentDbClient,
  PaymentTxClient,
  getDefaultPaymentDb,
} from "./dbClient";

/**
 * Pure read-time active check for a single entitlement record (P5).
 * Strictly UTC comparison (`endsAt > now`); zero cron dependency.
 */
export function isEntitlementActive(
  entitlement: Pick<EntitlementRecord, "status" | "isLifetime" | "endsAt">,
  now: Date = new Date()
): boolean {
  if (entitlement.status !== "ACTIVE") return false;
  if (entitlement.isLifetime) return true;
  if (!entitlement.endsAt) return false;
  return entitlement.endsAt.getTime() > now.getTime();
}

/**
 * Pure portfolio check `isPremium(entitlements, now)` across all user entitlements.
 */
export function isPremium(
  entitlements: Array<Pick<EntitlementRecord, "status" | "isLifetime" | "endsAt">>,
  now: Date = new Date()
): boolean {
  return entitlements.some((entry) => isEntitlementActive(entry, now));
}

export function parseUnlockItems(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
    .map((entry) => entry.trim())
    .slice(0, 10);
}

/**
 * Projects current active SubscriptionEntitlement state onto cached Profile fields
 * for backward-compatibility without overwriting legacy profiles that have no v2 entitlements yet.
 */
export async function syncProfilePremiumProjectionInTx(
  tx: PaymentTxClient,
  userId: string,
  now: Date = new Date()
): Promise<void> {
  const allUserEntitlements = await tx.subscriptionEntitlement.findMany({
    where: { userId },
  });

  if (allUserEntitlements.length === 0) {
    return;
  }

  const activeList = allUserEntitlements.filter((ent) => isEntitlementActive(ent, now));
  const lifetime = activeList.find((ent) => ent.isLifetime);

  if (lifetime) {
    await tx.profile.update({
      where: { id: userId },
      data: {
        isPremium: true,
        premiumTier: lifetime.planId,
        premiumStartedAt: lifetime.startsAt,
        premiumExpiresAt: new Date("2099-12-31T23:59:59.999Z"),
      },
    });
    return;
  }

  if (activeList.length > 0) {
    const earliestStart = new Date(
      Math.min(...activeList.map((ent) => ent.startsAt.getTime()))
    );
    const latestEnd = new Date(
      Math.max(...activeList.map((ent) => ent.endsAt?.getTime() ?? 0))
    );
    const latestEntry = [...activeList].sort(
      (a, b) => (b.endsAt?.getTime() ?? 0) - (a.endsAt?.getTime() ?? 0)
    )[0];

    await tx.profile.update({
      where: { id: userId },
      data: {
        isPremium: true,
        premiumTier: latestEntry?.planId ?? "yearly",
        premiumStartedAt: earliestStart,
        premiumExpiresAt: latestEnd,
      },
    });
    return;
  }

  await tx.profile.update({
    where: { id: userId },
    data: {
      isPremium: false,
      premiumTier: null,
      premiumExpiresAt: null,
    },
  });
}

/**
 * Revokes an order-linked entitlement inside an existing transaction and refreshes
 * Profile premium projection (retaining access only if another non-revoked entitlement remains active).
 */
export async function revokeEntitlementByOrderInTx(
  tx: PaymentTxClient,
  input: {
    orderId: string;
    reason: string;
    now?: Date;
  }
): Promise<{
  revoked: boolean;
  entitlement: EntitlementRecord | null;
  remainingEntitlementActive: boolean;
  profileIsPremium: boolean;
}> {
  const now = input.now ?? new Date();
  const safeReason =
    input.reason.trim().slice(0, 500) || "Thu hồi quyền lợi do hoàn tiền giao dịch.";

  const existing = await tx.subscriptionEntitlement.findUnique({
    where: { orderId: input.orderId },
  });

  if (!existing) {
    return {
      revoked: false,
      entitlement: null,
      remainingEntitlementActive: false,
      profileIsPremium: false,
    };
  }

  let revoked = false;
  if (existing.status !== "REVOKED") {
    const upd = await tx.subscriptionEntitlement.updateMany({
      where: {
        id: existing.id,
        status: { not: "REVOKED" },
      },
      data: {
        status: "REVOKED",
        revokedAt: now,
        revokeReason: safeReason,
      },
    });
    revoked = upd.count === 1;
  }

  await syncProfilePremiumProjectionInTx(tx, existing.userId, now);

  const allUserEntitlements = await tx.subscriptionEntitlement.findMany({
    where: { userId: existing.userId },
  });
  const remainingEntitlementActive = isPremium(allUserEntitlements, now);
  const latestEntitlement =
    (await tx.subscriptionEntitlement.findUnique({
      where: { orderId: input.orderId },
    })) ?? existing;

  return {
    revoked,
    entitlement: latestEntitlement,
    remainingEntitlementActive,
    profileIsPremium: remainingEntitlementActive,
  };
}

/**
 * Grants a verified entitlement atomically inside an existing DB transaction.
 * Supports cumulative extension from `max(existingActive.endsAt, now)` (Q3),
 * one-time order gifts, and Profile projection updates.
 */
export async function grantEntitlementInTx(
  tx: PaymentTxClient,
  input: GrantEntitlementInput
): Promise<GrantEntitlementResult> {
  const now = input.now ?? new Date();
  const source = input.source ?? "PAYMENT";

  const profile = await tx.profile.findUnique({
    where: { id: input.userId },
    select: {
      id: true,
      isPremium: true,
      premiumTier: true,
      premiumStartedAt: true,
      premiumExpiresAt: true,
      streakFreezes: true,
    },
  });

  if (!profile) {
    throw new PaymentDomainError(
      "PROFILE_NOT_FOUND",
      `Không tìm thấy hồ sơ người dùng ${input.userId}.`,
      404
    );
  }

  if (!input.isLifetime && (!Number.isInteger(input.durationDays) || (input.durationDays ?? 0) <= 0)) {
    throw new PaymentDomainError(
      "INVALID_INPUT",
      "Thời hạn gói phải là số nguyên ngày dương.",
      400
    );
  }

  const existingActive = await tx.subscriptionEntitlement.findMany({
    where: { userId: input.userId, status: "ACTIVE" },
  });

  const activeValid = existingActive.filter((ent) => isEntitlementActive(ent, now));
  const alreadyHasLifetime = activeValid.some((ent) => ent.isLifetime);
  if (alreadyHasLifetime && input.source === "PAYMENT") {
    throw new PaymentDomainError(
      "ALREADY_LIFETIME",
      "Tài khoản đã sở hữu gói Trọn đời.",
      409
    );
  }

  let supersededCount = 0;
  if (input.isLifetime) {
    const res = await tx.subscriptionEntitlement.updateMany({
      where: {
        userId: input.userId,
        status: "ACTIVE",
        isLifetime: false,
      },
      data: {
        status: "SUPERSEDED",
      },
    });
    supersededCount = res.count;
  }

  // Cumulative extension from max(current active endsAt, now) (Q3)
  let baseStartMs = now.getTime();
  if (!input.isLifetime) {
    const activeEndTimestamps = activeValid
      .map((ent) => ent.endsAt?.getTime() ?? 0)
      .filter((ts) => ts > now.getTime());

    // During rollout before full legacy backfill, respect existing Profile.premiumExpiresAt if > now and no v2 rows existed
    if (
      existingActive.length === 0 &&
      profile.isPremium &&
      profile.premiumExpiresAt &&
      profile.premiumExpiresAt.getTime() > now.getTime()
    ) {
      activeEndTimestamps.push(profile.premiumExpiresAt.getTime());
    }

    if (activeEndTimestamps.length > 0) {
      baseStartMs = Math.max(baseStartMs, ...activeEndTimestamps);
    }
  }

  const startsAt = new Date(baseStartMs);
  const endsAt = input.isLifetime
    ? null
    : new Date(startsAt.getTime() + (input.durationDays ?? 0) * DAY_MS);

  const createdEntitlement = await tx.subscriptionEntitlement.create({
    data: {
      userId: input.userId,
      orderId: input.orderId ?? null,
      legacyOrderId: input.legacyOrderId ?? null,
      planId: input.planId,
      startsAt,
      endsAt,
      isLifetime: input.isLifetime,
      status: "ACTIVE",
      source,
      revokedAt: null,
      revokeReason: null,
    },
  });

  const giftsAwarded: string[] = [];
  const freezesToAdd = Math.max(0, Math.trunc(input.streakFreezesGift ?? 0));
  if (freezesToAdd > 0) {
    await tx.profile.update({
      where: { id: input.userId },
      data: { streakFreezes: { increment: freezesToAdd } },
    });
    giftsAwarded.push(`+${freezesToAdd} Khiên bảo vệ Streak`);
  }

  const unlockItems = input.unlockItems ?? [];
  for (const itemId of unlockItems) {
    const existingItem = await tx.purchaseLog.findFirst({
      where: { userId: input.userId, itemId },
      select: { id: true },
    });
    if (!existingItem) {
      await tx.purchaseLog.create({
        data: {
          userId: input.userId,
          itemId,
          cost: 0,
          isEquipped: true,
        },
      });
      giftsAwarded.push(GIFT_LABELS[itemId] ?? itemId);
    }
  }

  await syncProfilePremiumProjectionInTx(tx, input.userId, now);

  return {
    entitlement: createdEntitlement,
    giftsAwarded,
    supersededCount,
  };
}

/**
 * Pure service entry point for granting an entitlement inside a safe transaction.
 */
export async function grantEntitlement(
  input: GrantEntitlementInput,
  db?: PaymentDbClient
): Promise<GrantEntitlementResult> {
  const client = db ?? (await getDefaultPaymentDb());
  return client.$transaction((tx) => grantEntitlementInTx(tx, input));
}

/**
 * Server-authoritative entitlement query evaluated strictly at `now` (P5).
 */
export async function getEntitlement(
  userId: string,
  options: { now?: Date; db?: PaymentDbClient } = {}
): Promise<EntitlementSummary> {
  const now = options.now ?? new Date();
  if (!userId || userId === "local_user" || userId === "guest_user") {
    return {
      isPremium: false,
      planId: null,
      startsAt: null,
      endsAt: null,
      isLifetime: false,
      remainingDays: null,
      source: null,
      activeEntitlementIds: [],
    };
  }

  const client = options.db ?? (await getDefaultPaymentDb());
  const allRows = await client.subscriptionEntitlement.findMany({
    where: { userId },
  });

  if (allRows.length === 0) {
    // Graceful legacy read fallback ONLY before user rows are backfilled, still enforcing expiry > now
    const legacyProfile = await client.profile.findUnique({
      where: { id: userId },
      select: {
        id: true,
        isPremium: true,
        premiumTier: true,
        premiumStartedAt: true,
        premiumExpiresAt: true,
      },
    });
    if (legacyProfile?.isPremium) {
      const expiresAt = legacyProfile.premiumExpiresAt;
      const isLifetimeLegacy =
        legacyProfile.premiumTier === "lifetime" &&
        (!expiresAt || expiresAt.getUTCFullYear() >= 2090);
      const isValidTimed = Boolean(expiresAt && expiresAt.getTime() > now.getTime());

      if (isLifetimeLegacy || isValidTimed) {
        const remainingDays =
          !isLifetimeLegacy && expiresAt
            ? Math.max(1, Math.ceil((expiresAt.getTime() - now.getTime()) / DAY_MS))
            : null;
        return {
          isPremium: true,
          planId: legacyProfile.premiumTier ?? "yearly",
          startsAt: legacyProfile.premiumStartedAt ?? now,
          endsAt: isLifetimeLegacy ? null : expiresAt ?? null,
          isLifetime: isLifetimeLegacy,
          remainingDays,
          source: "LEGACY_PROFILE",
          activeEntitlementIds: [],
        };
      }
    }

    return {
      isPremium: false,
      planId: null,
      startsAt: null,
      endsAt: null,
      isLifetime: false,
      remainingDays: null,
      source: null,
      activeEntitlementIds: [],
    };
  }

  const activeList = allRows.filter((ent) => isEntitlementActive(ent, now));
  if (activeList.length === 0) {
    return {
      isPremium: false,
      planId: null,
      startsAt: null,
      endsAt: null,
      isLifetime: false,
      remainingDays: null,
      source: null,
      activeEntitlementIds: [],
    };
  }

  const lifetime = activeList.find((ent) => ent.isLifetime);
  if (lifetime) {
    return {
      isPremium: true,
      planId: lifetime.planId,
      startsAt: lifetime.startsAt,
      endsAt: null,
      isLifetime: true,
      remainingDays: null,
      source: lifetime.source,
      activeEntitlementIds: activeList.map((ent) => ent.id),
    };
  }

  const startsAt = new Date(
    Math.min(...activeList.map((ent) => ent.startsAt.getTime()))
  );
  const endsAt = new Date(
    Math.max(...activeList.map((ent) => ent.endsAt?.getTime() ?? 0))
  );
  const latest = [...activeList].sort(
    (a, b) => (b.endsAt?.getTime() ?? 0) - (a.endsAt?.getTime() ?? 0)
  )[0];
  const remainingDays = Math.max(
    1,
    Math.ceil((endsAt.getTime() - now.getTime()) / DAY_MS)
  );

  return {
    isPremium: true,
    planId: latest?.planId ?? null,
    startsAt,
    endsAt,
    isLifetime: false,
    remainingDays,
    source: latest?.source ?? null,
    activeEntitlementIds: activeList.map((ent) => ent.id),
  };
}
