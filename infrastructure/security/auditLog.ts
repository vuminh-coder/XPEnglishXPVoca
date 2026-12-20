import crypto from "crypto";
import { prisma } from "@/infrastructure/database/prisma";
import { isRateLimited } from "@/infrastructure/security/rateLimit";

const SENSITIVE_KEY_PATTERN =
  /pass(word|code)?|token|secret|authorization|cookie|hash|credential|jwt|api[-_]?key/i;

export function hashValueForAudit(raw: string | null | undefined): string {
  const normalized = String(raw ?? "").trim().toLowerCase();
  if (!normalized) return "none";
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

export function maskEmailForAudit(raw: string | null | undefined): string {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "anon";
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) {
    return `${trimmed.slice(0, 1)}***`;
  }
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const dotIndex = domain.lastIndexOf(".");
  const domainLabel = dotIndex > 0 ? domain.slice(0, dotIndex) : domain;
  const domainTld = dotIndex > 0 ? domain.slice(dotIndex) : "";
  return `${local.slice(0, 1)}***@${domainLabel.slice(0, 1)}***${domainTld}`;
}

function sanitizeMetadataValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[MAX_DEPTH]";
  if (value === null || value === undefined) return undefined;
  if (typeof value === "boolean" || typeof value === "number") {
    return Number.isFinite(value) || typeof value === "boolean" ? value : null;
  }
  if (typeof value === "string") {
    // Strip JWT/Bearer-like blobs defensively
    if (/^(Bearer\s+)?eyJ[A-Za-z0-9_-]+\./.test(value.trim())) {
      return "[REDACTED_TOKEN]";
    }
    return value.slice(0, 160);
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeMetadataValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>).slice(0, 25)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = "[REDACTED]";
      } else {
        const sanitized = sanitizeMetadataValue(val, depth + 1);
        if (sanitized !== undefined) {
          out[key] = sanitized;
        }
      }
    }
    return out;
  }
  return undefined;
}

async function acquireAuditThrottleSlot(
  throttleKey: string,
  windowMs: number
): Promise<boolean> {
  const safeWindowMs = Math.max(1_000, windowMs);
  const bucket = Math.floor(Date.now() / safeWindowMs);
  const dbKey = `audit_throttle:${throttleKey}:${bucket}`;

  const ephemeralModel = (prisma as unknown as {
    ephemeralState?: {
      create?: (args: {
        data: { key: string; valueJson: string; expiresAt: Date };
      }) => Promise<unknown>;
    };
  }).ephemeralState;

  if (typeof ephemeralModel?.create === "function") {
    try {
      await ephemeralModel.create({
        data: {
          key: dbKey,
          valueJson: "1",
          expiresAt: new Date(Date.now() + safeWindowMs),
        },
      });
      return true;
    } catch (err: any) {
      if (err?.code === "P2002") {
        return false;
      }
      // Fall through to in-memory limiter if EphemeralState is transiently unreachable
    }
  }

  return !isRateLimited(`audit_mem:${throttleKey}`, 1, safeWindowMs);
}

export interface SecurityAuditEventInput {
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string;
  ip?: string | null;
  metadata?: Record<string, unknown>;
  throttleKey?: string;
  throttleWindowMs?: number;
}

/**
 * Records a security audit log entry into PostgreSQL `AuditLog` with PII masking,
 * secret scrubbing, and optional per-key throttling so brute-force attacks cannot bloat storage.
 */
export async function recordSecurityAuditEvent(
  input: SecurityAuditEventInput
): Promise<boolean> {
  try {
    const auditModel = (prisma as unknown as {
      auditLog?: {
        create?: (args: { data: Record<string, unknown> }) => Promise<unknown>;
      };
    }).auditLog;

    if (typeof auditModel?.create !== "function") {
      return false;
    }

    if (input.throttleKey) {
      const allowed = await acquireAuditThrottleSlot(
        input.throttleKey,
        input.throttleWindowMs ?? 60_000
      );
      if (!allowed) {
        return false;
      }
    }

    const sanitizedMeta = input.metadata
      ? (sanitizeMetadataValue(input.metadata) as Record<string, unknown>)
      : undefined;

    await auditModel.create({
      data: {
        actorId: String(input.actorId || "anonymous").slice(0, 255),
        actorRole: String(input.actorRole || "ANONYMOUS").slice(0, 30),
        action: String(input.action).slice(0, 80),
        targetType: String(input.targetType).slice(0, 80),
        targetId: String(input.targetId || "none").slice(0, 255),
        reason: String(input.reason).slice(0, 500),
        ...(sanitizedMeta !== undefined ? { metadata: sanitizedMeta } : {}),
        ipHash: input.ip ? hashValueForAudit(input.ip) : null,
      },
    });
    return true;
  } catch (err) {
    console.warn("[Security AuditLog Warning]:", {
      action: input.action,
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}
