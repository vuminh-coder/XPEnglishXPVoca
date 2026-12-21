import type { Prisma } from "@prisma/client";
import type {
  EntitlementRecord,
  EntitlementStatus,
  PaymentEventProcessingStatus,
  PaymentEventRecord,
  PaymentOrderRecord,
  PaymentOrderStatus,
  PaymentProviderType,
  PlanCatalogRecord,
} from "../types";

export interface PaymentTxClient {
  planCatalog: {
    findUnique(args: { where: { id: string } }): Promise<PlanCatalogRecord | null>;
  };
  profile: {
    findUnique(args: {
      where: { id: string };
      select: {
        id: true;
        isPremium?: boolean;
        premiumTier?: boolean;
        premiumStartedAt?: boolean;
        premiumExpiresAt?: boolean;
        streakFreezes?: boolean;
      };
    }): Promise<{
      id: string;
      isPremium: boolean;
      premiumTier: string | null;
      premiumStartedAt: Date | null;
      premiumExpiresAt: Date | null;
      streakFreezes: number;
    } | null>;
    update(args: {
      where: { id: string };
      data: {
        isPremium?: boolean;
        premiumTier?: string | null;
        premiumStartedAt?: Date | null;
        premiumExpiresAt?: Date | null;
        streakFreezes?: number | { increment: number };
      };
    }): Promise<unknown>;
  };
  purchaseLog: {
    findFirst(args: {
      where: { userId: string; itemId: string };
      select: { id: true };
    }): Promise<{ id: string } | null>;
    create(args: {
      data: {
        userId: string;
        itemId: string;
        cost: number;
        isEquipped: boolean;
      };
    }): Promise<unknown>;
  };
  paymentOrder: {
    findUnique(args: {
      where: {
        id?: string;
        providerOrderCode?: bigint;
        userId_idempotencyKey?: { userId: string; idempotencyKey: string };
      };
    }): Promise<PaymentOrderRecord | null>;
    findFirst(args: {
      where: {
        userId?: string;
        planId?: string;
        status?: PaymentOrderStatus;
        expiresAt?: { gt: Date };
      };
      orderBy?: { createdAt: "desc" | "asc" };
    }): Promise<PaymentOrderRecord | null>;
    findMany(args: {
      where: {
        status?: PaymentOrderStatus;
        expiresAt?: { lte: Date };
      };
      orderBy?: { expiresAt?: "asc" | "desc"; createdAt?: "asc" | "desc" };
      take?: number;
    }): Promise<PaymentOrderRecord[]>;
    count(args: {
      where: {
        userId?: string;
        status?: PaymentOrderStatus;
        expiresAt?: { gt: Date };
      };
    }): Promise<number>;
    create(args: {
      data: {
        userId: string;
        planId: string;
        amountVnd: number;
        currency: string;
        durationDaysSnapshot: number | null;
        isLifetimeSnapshot: boolean;
        streakFreezesSnapshot: number;
        unlockItemsSnapshot: Prisma.InputJsonValue;
        status: PaymentOrderStatus;
        provider: PaymentProviderType;
        providerOrderCode: bigint;
        providerPaymentLinkId: string | null;
        transferSyntax: string | null;
        checkoutUrl: string | null;
        qrCodeData: string | null;
        idempotencyKey: string;
        expiresAt: Date;
        paidAt: Date | null;
        cancelledAt: Date | null;
        refundedAt: Date | null;
        lastProviderSyncAt: Date | null;
        receivedAmountVnd: number | null;
        failureReason: string | null;
        notes: string | null;
      };
    }): Promise<PaymentOrderRecord>;
    update(args: {
      where: { id: string };
      data: Partial<{
        status: PaymentOrderStatus;
        providerPaymentLinkId: string | null;
        transferSyntax: string | null;
        checkoutUrl: string | null;
        qrCodeData: string | null;
        paidAt: Date | null;
        cancelledAt: Date | null;
        refundedAt: Date | null;
        lastProviderSyncAt: Date | null;
        receivedAmountVnd: number | null;
        failureReason: string | null;
        notes: string | null;
      }>;
    }): Promise<PaymentOrderRecord>;
    updateMany(args: {
      where: { id: string; status?: PaymentOrderStatus };
      data: Partial<{
        status: PaymentOrderStatus;
        paidAt: Date | null;
        cancelledAt: Date | null;
        refundedAt: Date | null;
        receivedAmountVnd: number | null;
        failureReason: string | null;
        notes: string | null;
      }>;
    }): Promise<{ count: number }>;
  };
  paymentEvent: {
    findUnique?(args: {
      where: {
        id?: string;
        provider_providerEventId?: {
          provider: PaymentProviderType;
          providerEventId: string;
        };
      };
    }): Promise<PaymentEventRecord | null>;
    create(args: {
      data: {
        provider: PaymentProviderType;
        providerEventId: string;
        orderId: string | null;
        providerOrderCode: bigint | null;
        eventType: string;
        signatureValid: boolean;
        processingStatus: PaymentEventProcessingStatus;
        amountVnd: number | null;
        errorReason: string | null;
        maskedPayload: Prisma.InputJsonValue;
        processedAt: Date | null;
      };
    }): Promise<PaymentEventRecord>;
    update(args: {
      where: { id: string };
      data: Partial<{
        orderId: string | null;
        processingStatus: PaymentEventProcessingStatus;
        errorReason: string | null;
        processedAt: Date | null;
      }>;
    }): Promise<PaymentEventRecord>;
    updateMany?(args: {
      where: { id: string; processingStatus?: PaymentEventProcessingStatus };
      data: Partial<{
        orderId: string | null;
        processingStatus: PaymentEventProcessingStatus;
        errorReason: string | null;
        processedAt: Date | null;
      }>;
    }): Promise<{ count: number }>;
  };
  subscriptionEntitlement: {
    findMany(args: {
      where: {
        userId: string;
        status?: EntitlementStatus;
        isLifetime?: boolean;
      };
      orderBy?: { endsAt?: "desc" | "asc"; createdAt?: "desc" | "asc" };
    }): Promise<EntitlementRecord[]>;
    findUnique(args: {
      where: {
        orderId?: string;
        legacyOrderId?: string;
      };
    }): Promise<EntitlementRecord | null>;
    create(args: {
      data: {
        userId: string;
        orderId: string | null;
        legacyOrderId: string | null;
        planId: string;
        startsAt: Date;
        endsAt: Date | null;
        isLifetime: boolean;
        status: EntitlementStatus;
        source: string;
        revokedAt: Date | null;
        revokeReason: string | null;
      };
    }): Promise<EntitlementRecord>;
    updateMany(args: {
      where: {
        id?: string;
        orderId?: string;
        userId?: string;
        status?: EntitlementStatus | { not: EntitlementStatus };
        isLifetime?: boolean;
      };
      data: Partial<{
        status: EntitlementStatus;
        revokedAt: Date | null;
        revokeReason: string | null;
      }>;
    }): Promise<{ count: number }>;
  };
  auditLog?: {
    create(args: {
      data: {
        actorId: string;
        actorRole: string;
        action: string;
        targetType: string;
        targetId: string;
        reason: string;
        metadata?: Prisma.InputJsonValue;
        ipHash?: string | null;
      };
    }): Promise<unknown>;
  };
}

export interface PaymentDbClient extends PaymentTxClient {
  $transaction<T>(fn: (tx: PaymentTxClient) => Promise<T>): Promise<T>;
}

export async function getDefaultPaymentDb(): Promise<PaymentDbClient> {
  const { prisma } = await import("@/infrastructure/database/prisma");
  return prisma as unknown as PaymentDbClient;
}
