import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAuthToken, SessionPayload } from "@/infrastructure/auth/jwt";
import { isJwtRevokedForUser } from "@/infrastructure/auth/jwtRevocation";
import { isSessionTokenValidForProfile } from "@/infrastructure/auth/sessionHelpers";
import { prisma } from "@/infrastructure/database/prisma";
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
} from "@/infrastructure/database/dbErrors";
import { recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp } from "@/infrastructure/security/validation";

export { AuthServiceUnavailableError };

function parseCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function resolveSessionPayload(req?: Request): Promise<SessionPayload | null> {
  try {
    // 1. Check Bearer Authorization header first when request is provided
    if (req) {
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const bearerToken = authHeader.substring(7).trim();
        const jwtPayload = verifyAuthToken(bearerToken);
        if (jwtPayload?.userId) {
          return jwtPayload;
        }
      }

      // 2. Check raw Cookie header on Request (supports unit tests & standard Request objects)
      const rawCookieHeader = req.headers.get("cookie");
      const headerSessionToken = parseCookieFromHeader(rawCookieHeader, "xp_voca_session");
      if (headerSessionToken) {
        const jwtPayload = verifyAuthToken(headerSessionToken);
        if (jwtPayload?.userId) {
          return jwtPayload;
        }
      }
    }

    // 3. Fallback to Next.js server request cookie store (safe outside request scope)
    try {
      const cookieStore = await cookies();
      const sessionToken = cookieStore.get("xp_voca_session")?.value;

      if (sessionToken) {
        const jwtPayload = verifyAuthToken(sessionToken);
        if (jwtPayload?.userId) {
          return jwtPayload;
        }
      }
    } catch {
      // Called outside Next.js dynamic request scope (e.g. direct Vitest Request execution)
    }

    return null;
  } catch (error) {
    console.error("[Auth Resolver Error]:", error);
    return null;
  }
}

/**
 * Secure Server-Side User Authentication Resolver.
 * Cryptographically verifies JWT session cookies or Bearer Authorization headers,
 * and enforces live password-signature revocation against PostgreSQL Profile (R8, SEC-03).
 * NEVER trusts unauthenticated client headers (e.g. x-user-id) to prevent identity spoofing.
 */
export async function getAuthenticatedUserId(req?: Request): Promise<string | null> {
  const payload = await resolveSessionPayload(req);
  if (!payload?.userId) return null;

  try {
    if (await isJwtRevokedForUser(payload)) {
      return null;
    }

    const profile = await prisma.profile.findUnique({
      where: { id: payload.userId },
      select: { id: true, passwordHash: true },
    });

    if (!isSessionTokenValidForProfile(payload, profile)) {
      return null;
    }

    return profile!.id;
  } catch (error) {
    console.error("[Auth Session Verification Error]:", error);
    // Database unavailability or timeout after JWT verification must surface 503 (never false 401)
    if (error instanceof AuthServiceUnavailableError) {
      throw error;
    }
    throw new AuthServiceUnavailableError(DB_UNAVAILABLE_MESSAGE, error);
  }
}

/**
 * Resolves authenticated user identity and verifies live role from PostgreSQL.
 */
export async function requireAdminUser(req?: Request): Promise<
  | { authorized: true; userId: string }
  | { authorized: false; response: NextResponse }
> {
  const payload = await resolveSessionPayload(req);
  if (!payload?.userId) {
    return {
      authorized: false,
      response: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }),
    };
  }

  let revoked = false;
  let profile: { id: string; role: string; passwordHash: string | null } | null = null;
  try {
    revoked = await isJwtRevokedForUser(payload);
    if (!revoked) {
      profile = await prisma.profile.findUnique({
        where: { id: payload.userId },
        select: { id: true, role: true, passwordHash: true },
      });
    }
  } catch (error) {
    console.error("[Admin Auth Verification Error]:", error);
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      ),
    };
  }

  if (revoked || (profile && !isSessionTokenValidForProfile(payload, profile))) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: "Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại." },
        { status: 401 }
      ),
    };
  }

  if (!profile || profile.role !== "ADMIN") {
    if (profile) {
      await recordSecurityAuditEvent({
        actorId: profile.id,
        actorRole: profile.role || "USER",
        action: "AUTH_ADMIN_FORBIDDEN",
        targetType: "AdminRoute",
        targetId: req ? new URL(req.url).pathname : "admin",
        reason: "Non-admin user attempted admin access",
        ip: req ? getTrustedClientIp(req) : null,
        throttleKey: `admin_forbidden:${profile.id}`,
        throttleWindowMs: 60_000,
      });
    }
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: "Forbidden: Admin privileges required" },
        { status: 403 }
      ),
    };
  }

  return { authorized: true, userId: profile.id };
}
