import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { checkDistributedRateLimitResult } from "@/infrastructure/security/distributedRateLimit";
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

/**
 * Serverless-safe distributed fixed-window rate limiter.
 * Delegates to the shared atomic Upstash Redis -> Postgres `ephemeral_states` -> RAM limiter.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitCheckResult> {
  return checkDistributedRateLimitResult(key, limit, windowMs, {
    keyPrefix: "pay_rl",
    useDatabaseFallback: true,
    respectOfflineVitestBypass: false,
  });
}

export { isPaymentsEnabled };

function parseOriginCandidate(raw: string | undefined, forceHttps = false): string | null {
  const val = raw?.trim();
  if (!val) return null;
  try {
    const normalized =
      val.startsWith("http://") || val.startsWith("https://")
        ? val
        : `${forceHttps ? "https" : "http"}://${val}`;
    return new URL(normalized).origin;
  } catch {
    return null;
  }
}

function isLoopbackHostname(hostname: string | null | undefined): boolean {
  if (!hostname) return false;
  const normalized = hostname.replace(/^\[|\]$/g, "").trim().toLowerCase();
  return normalized === "localhost" || normalized === "127.0.0.1" || normalized === "::1";
}

function extractHostAndHostname(
  rawHeader: string | null | undefined
): { host: string; hostname: string } | null {
  const candidate = rawHeader?.split(",")[0]?.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(`http://${candidate}`);
    if (!parsed.hostname || parsed.hostname === "0.0.0.0" || parsed.hostname === "::") {
      return null;
    }
    return {
      host: parsed.host.toLowerCase(),
      hostname: parsed.hostname.toLowerCase(),
    };
  } catch {
    return null;
  }
}

function parseAllowedOriginsCsv(
  rawCsv: string | undefined,
  isProduction: boolean
): string[] {
  if (!rawCsv?.trim()) return [];
  const valid: string[] = [];

  for (const rawItem of rawCsv.split(",")) {
    const trimmed = rawItem.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      const isHttps = parsed.protocol === "https:";
      const isDevLoopbackHttp =
        !isProduction &&
        parsed.protocol === "http:" &&
        isLoopbackHostname(parsed.hostname);

      if (isHttps || isDevLoopbackHttp) {
        valid.push(parsed.origin);
      }
    } catch {
      // Bỏ qua origin sai định dạng
    }
  }

  return valid;
}

function collectAllowedOrigins(env: Record<string, string | undefined> = process.env): Set<string> {
  const isProduction = (env.NODE_ENV || "").toLowerCase() === "production";
  const allowed = new Set<string>();

  const configuredPublicAppUrl = env.NEXT_PUBLIC_APP_URL?.trim();
  const configuredAllowedOrigins = env.ALLOWED_ORIGINS?.trim();
  const isVercelPreview = (env.VERCEL_ENV || "").trim().toLowerCase() === "preview";

  if (configuredPublicAppUrl) {
    const exactOrigin = parseOriginCandidate(configuredPublicAppUrl);
    if (exactOrigin) {
      allowed.add(exactOrigin);
    }
  }

  if (configuredAllowedOrigins) {
    for (const origin of parseAllowedOriginsCsv(configuredAllowedOrigins, isProduction)) {
      allowed.add(origin);
    }
  }

  if (isVercelPreview && env.VERCEL_URL?.trim()) {
    const previewOrigin = parseOriginCandidate(env.VERCEL_URL, true);
    if (previewOrigin) {
      allowed.add(previewOrigin);
    }
  }

  if (configuredPublicAppUrl || configuredAllowedOrigins) {
    return allowed;
  }

  for (const [raw, forceHttps] of [
    [env.APP_BASE_URL, false],
    [env.VERCEL_PROJECT_PRODUCTION_URL, true],
    [env.VERCEL_URL, true],
    [env.VERCEL_BRANCH_URL, true],
  ] as const) {
    const origin = parseOriginCandidate(raw, forceHttps);
    if (origin) allowed.add(origin);
  }

  if (!isProduction) {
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

  const hasExplicitOriginConfig = Boolean(
    env.NEXT_PUBLIC_APP_URL?.trim() || env.ALLOWED_ORIGINS?.trim()
  );
  const allowedOrigins = collectAllowedOrigins(env);

  if (!hasExplicitOriginConfig) {
    try {
      const parsedReq = new URL(req.url);
      const reqUrlOrigin = parsedReq.origin;
      const isProduction = (env.NODE_ENV || "").toLowerCase() === "production";

      if (!isProduction) {
        allowedOrigins.add(reqUrlOrigin);
      } else {
        const directHost = extractHostAndHostname(req.headers.get("host"));
        const forwardedHost = extractHostAndHostname(req.headers.get("x-forwarded-host"));
        const effectiveHost = forwardedHost ?? directHost;

        if (isLoopbackHostname(parsedReq.hostname)) {
          if (
            directHost &&
            effectiveHost &&
            isLoopbackHostname(directHost.hostname) &&
            isLoopbackHostname(effectiveHost.hostname) &&
            effectiveHost.host === parsedReq.host.toLowerCase()
          ) {
            allowedOrigins.add(reqUrlOrigin);
          }
        } else if (
          allowedOrigins.size === 0 &&
          effectiveHost &&
          parsedReq.host.toLowerCase() === effectiveHost.host
        ) {
          allowedOrigins.add(reqUrlOrigin);
        }
      }
    } catch {
      // Ignore non-URL request strings
    }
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
