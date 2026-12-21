import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { redactSensitivePayload } from "../services/redaction";
import {
  EntitlementSummary,
  PaymentDomainError,
  PaymentOrderRecord,
} from "../types";
import { PaymentProviderError } from "../providers/types";

export const MAX_WEBHOOK_BODY_BYTES = 65_536; // 64 KB

export interface RateLimitCheckResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

function getUpstashRestConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? { url, token } : null;
}

/**
 * Serverless-safe distributed fixed-window rate limiter.
 * Priority: Upstash Redis -> atomic PostgreSQL `ephemeral_states` UPSERT -> transactional fallback.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitCheckResult> {
  const safeLimit = Math.max(1, Math.trunc(limit));
  const safeWindowMs = Math.max(1000, Math.trunc(windowMs));
  const nowMs = Date.now();
  const windowId = Math.floor(nowMs / safeWindowMs);
  const scopedKey = `pay_rl:${key}:${windowId}`;
  const resetSeconds = Math.max(
    1,
    Math.ceil(((windowId + 1) * safeWindowMs - nowMs) / 1000)
  );
  const expiresAt = new Date((windowId + 1) * safeWindowMs);

  const upstash = getUpstashRestConfig();
  if (upstash) {
    try {
      const pipelineRes = await fetch(`${upstash.url}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstash.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", scopedKey],
          ["PEXPIRE", scopedKey, safeWindowMs, "NX"],
        ]),
        cache: "no-store",
      });
      if (pipelineRes.ok) {
        const results = (await pipelineRes.json()) as Array<{ result?: number }>;
        const count = Number(results?.[0]?.result ?? 1);
        return {
          allowed: count <= safeLimit,
          limit: safeLimit,
          remaining: Math.max(0, safeLimit - count),
          resetSeconds,
        };
      }
    } catch {
      // Fall through cleanly to Postgres-backed distributed state
    }
  }

  const rawExecutor = (prisma as unknown as {
    $queryRawUnsafe?: <T>(query: string, ...values: unknown[]) => Promise<T>;
  }).$queryRawUnsafe;

  if (typeof rawExecutor === "function") {
    try {
      const rows = await rawExecutor<Array<{ value_json: string }>>(
        `INSERT INTO "ephemeral_states" ("key", "value_json", "expires_at", "updated_at")
         VALUES ($1, '1', $2, NOW())
         ON CONFLICT ("key") DO UPDATE
         SET "value_json" = CASE
             WHEN "ephemeral_states"."expires_at" <= NOW() THEN '1'
             ELSE ((COALESCE(NULLIF("ephemeral_states"."value_json", ''), '0')::int) + 1)::text
           END,
           "expires_at" = CASE
             WHEN "ephemeral_states"."expires_at" <= NOW() THEN $2
             ELSE "ephemeral_states"."expires_at"
           END,
           "updated_at" = NOW()
         RETURNING "value_json"`,
        scopedKey,
        expiresAt
      );
      const count = Number(rows?.[0]?.value_json ?? 1);
      return {
        allowed: count <= safeLimit,
        limit: safeLimit,
        remaining: Math.max(0, safeLimit - count),
        resetSeconds,
      };
    } catch {
      // Fall through to Prisma model upsert (e.g. during unit tests or unmigrated shadow DB)
    }
  }

  const model = (prisma as unknown as {
    ephemeralState?: {
      findUnique: (args: { where: { key: string } }) => Promise<{ valueJson: string; expiresAt: Date } | null>;
      upsert: (args: {
        where: { key: string };
        update: { valueJson: string; expiresAt: Date };
        create: { key: string; valueJson: string; expiresAt: Date };
      }) => Promise<unknown>;
    };
  }).ephemeralState;

  if (model && typeof model.findUnique === "function" && typeof model.upsert === "function") {
    const existing = await model.findUnique({ where: { key: scopedKey } });
    const currentCount =
      existing && existing.expiresAt.getTime() > nowMs
        ? Math.max(0, parseInt(existing.valueJson, 10) || 0)
        : 0;
    const nextCount = currentCount + 1;
    await model.upsert({
      where: { key: scopedKey },
      update: { valueJson: String(nextCount), expiresAt },
      create: { key: scopedKey, valueJson: String(nextCount), expiresAt },
    });
    return {
      allowed: nextCount <= safeLimit,
      limit: safeLimit,
      remaining: Math.max(0, safeLimit - nextCount),
      resetSeconds,
    };
  }

  return { allowed: true, limit: safeLimit, remaining: safeLimit - 1, resetSeconds };
}

export { isPaymentsEnabled };

function collectAllowedOrigins(env: Record<string, string | undefined> = process.env): Set<string> {
  const allowed = new Set<string>();
  const addCandidate = (raw: string | undefined, forceHttps = false) => {
    const val = raw?.trim();
    if (!val) return;
    try {
      const normalized = val.startsWith("http://") || val.startsWith("https://")
        ? val
        : `${forceHttps ? "https" : "http"}://${val}`;
      allowed.add(new URL(normalized).origin);
    } catch {
      // Ignore malformed env origin candidates
    }
  };

  addCandidate(env.APP_BASE_URL);
  addCandidate(env.NEXT_PUBLIC_APP_URL);
  addCandidate(env.VERCEL_PROJECT_PRODUCTION_URL, true);
  addCandidate(env.VERCEL_URL, true);
  addCandidate(env.VERCEL_BRANCH_URL, true);

  if ((env.NODE_ENV || "").toLowerCase() !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  return allowed;
}

/**
 * Enforces same-origin CSRF protection on browser-invoked payment mutations.
 */
export function verifySameOriginCsrf(
  req: Request,
  env: Record<string, string | undefined> = process.env
): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site" || secFetchSite === "same-site") {
    return false;
  }

  const allowedOrigins = collectAllowedOrigins(env);
  try {
    const reqUrlOrigin = new URL(req.url).origin;
    if ((env.NODE_ENV || "").toLowerCase() !== "production") {
      allowedOrigins.add(reqUrlOrigin);
    }
  } catch {
    // Ignore non-URL request strings
  }

  const originHeader = req.headers.get("origin")?.trim();
  if (originHeader) {
    try {
      return allowedOrigins.has(new URL(originHeader).origin);
    } catch {
      return false;
    }
  }

  const refererHeader = req.headers.get("referer")?.trim();
  if (refererHeader) {
    try {
      return allowedOrigins.has(new URL(refererHeader).origin);
    } catch {
      return false;
    }
  }

  // Require Origin or Referer whenever browser cookies are attached in non-test environments
  const hasCookie = Boolean(req.headers.get("cookie")?.trim());
  const isTest = (env.NODE_ENV || "").toLowerCase() === "test";
  if (hasCookie && !isTest) {
    return false;
  }

  return true;
}

export function resolveServerAppBaseUrl(
  env: Record<string, string | undefined> = process.env
): string {
  const candidates = [
    env.APP_BASE_URL,
    env.NEXT_PUBLIC_APP_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
    env.VERCEL_URL ? `https://${env.VERCEL_URL}` : undefined,
  ];

  for (const raw of candidates) {
    if (!raw?.trim()) continue;
    try {
      return new URL(raw.trim()).origin;
    } catch {
      // Skip invalid URL
    }
  }

  if ((env.NODE_ENV || "").toLowerCase() !== "production") {
    return "http://localhost:3000";
  }

  throw new PaymentDomainError(
    "INVALID_INPUT",
    "Thiếu cấu hình URL gốc của ứng dụng (NEXT_PUBLIC_APP_URL).",
    500
  );
}

export function serializeOrderForClient(order: PaymentOrderRecord) {
  return {
    id: order.id,
    planId: order.planId,
    amountVnd: order.amountVnd,
    currency: order.currency,
    durationDays: order.durationDaysSnapshot,
    isLifetime: order.isLifetimeSnapshot,
    status: order.status,
    provider: order.provider,
    providerOrderCode: order.providerOrderCode.toString(),
    providerPaymentLinkId: order.providerPaymentLinkId,
    transferSyntax: order.transferSyntax,
    checkoutUrl: order.checkoutUrl,
    qrCodeData: order.qrCodeData,
    expiresAt: order.expiresAt.toISOString(),
    paidAt: order.paidAt ? order.paidAt.toISOString() : null,
    cancelledAt: order.cancelledAt ? order.cancelledAt.toISOString() : null,
    refundedAt: order.refundedAt ? order.refundedAt.toISOString() : null,
    createdAt: order.createdAt.toISOString(),
  };
}

export function serializeEntitlementForClient(summary: EntitlementSummary) {
  return {
    isPremium: summary.isPremium,
    planId: summary.planId,
    startsAt: summary.startsAt ? summary.startsAt.toISOString() : null,
    endsAt: summary.endsAt ? summary.endsAt.toISOString() : null,
    isLifetime: summary.isLifetime,
    remainingDays: summary.remainingDays,
    source: summary.source,
  };
}

export function handlePaymentRouteError(err: unknown, contextTag: string): NextResponse {
  if (err instanceof PaymentDomainError) {
    return NextResponse.json(
      { success: false, error: err.message, code: err.code },
      { status: err.statusHint }
    );
  }
  if (err instanceof PaymentProviderError) {
    console.error(`[${contextTag}] provider error:`, redactSensitivePayload({ code: err.code, msg: err.message }));
    return NextResponse.json(
      { success: false, error: err.message, code: err.code },
      { status: err.statusHint }
    );
  }
  if (
    err instanceof AuthServiceUnavailableError ||
    isDatabaseUnavailableError(err) ||
    err instanceof Prisma.PrismaClientInitializationError
  ) {
    const safeErrMsg = err instanceof Error ? err.message : String(err);
    console.error(`[${contextTag}] database/auth unavailable:`, redactSensitivePayload(safeErrMsg));
    return NextResponse.json(
      {
        success: false,
        error: DB_UNAVAILABLE_MESSAGE,
      },
      { status: 503 }
    );
  }

  const safeMsg = err instanceof Error ? err.message : String(err);
  console.error(`[${contextTag}] unexpected error:`, redactSensitivePayload(safeMsg));
  return NextResponse.json(
    {
      success: false,
      error: "Hệ thống thanh toán tạm thời bận. Vui lòng thử lại sau.",
    },
    { status: 500 }
  );
}
