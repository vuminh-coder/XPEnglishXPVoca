import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkDistributedRateLimitResult } from "@/infrastructure/security/distributedRateLimit";
import {
  getTrustedClientIp,
  hasStrictContentLength,
  isPayloadTooLarge,
  isStreamPayloadTooLarge,
  sanitizeRedirectPath,
} from "@/infrastructure/security/validation";
import { verifyEdgeAuthToken } from "@/infrastructure/auth/edgeJwt";

// Routes that strictly require authenticated server session
const PROTECTED_ROUTES = [
  "/settings",
  "/admin",
  "/profile",
  "/shop",
  "/onboarding",
  "/premium/checkout",
];

// Admin-only routes requiring role === "ADMIN"
const ADMIN_ROUTES = ["/admin", "/api/admin"];

// Authentication flow routes where logged-in users should be redirected
const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

// Sensitive authentication API endpoints with edge flood protection
// Note: login/register enforce fine-grained per-account failure & signup limits in route handlers
// so shared-IP learners logging in cleanly never suffer false lockouts.
const AUTH_EDGE_SHIELD_CONFIG: Array<{ prefix: string; limit: number; windowMs: number }> = [
  { prefix: "/api/auth/forgot-password", limit: 5, windowMs: 15 * 60 * 1000 },
  { prefix: "/api/auth/reset-password", limit: 8, windowMs: 15 * 60 * 1000 },
  { prefix: "/api/auth/login", limit: 30, windowMs: 15 * 60 * 1000 },
  { prefix: "/api/auth/register", limit: 20, windowMs: 15 * 60 * 1000 },
];

// Max payload sizes in bytes
const MAX_GENERAL_PAYLOAD_SIZE = 1 * 1024 * 1024; // 1 MB
const MAX_MEDIA_PAYLOAD_SIZE = 10 * 1024 * 1024; // 10 MB for media upload routes

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' https: wss:",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

function isLoopbackHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "localhost" || lower === "127.0.0.1" || lower === "::1" || lower === "[::1]";
}

function shouldApplyHsts(request?: NextRequest): boolean {
  if (!request) return false;
  const hostHeader = request.headers.get("host") || "";
  const host = (hostHeader.startsWith("[") ? hostHeader.slice(0, hostHeader.indexOf("]") + 1) : hostHeader.split(":")[0]) || request.nextUrl.hostname || "";
  if (!host || isLoopbackHostname(host.trim())) {
    return false;
  }
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  return (
    process.env.NODE_ENV === "production" ||
    request.nextUrl.protocol === "https:" ||
    forwardedProto === "https"
  );
}

const PERMISSIONS_POLICY = "camera=(), microphone=(self), geolocation=(), payment=(), usb=()";

function applySecurityHeaders(response: NextResponse, request?: NextRequest): NextResponse {
  response.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", PERMISSIONS_POLICY);
  if (shouldApplyHsts(request)) {
    response.headers.set("Strict-Transport-Security", "max-age=31536000");
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const ip = getTrustedClientIp(request);
  const rawSessionToken = request.cookies.get("xp_voca_session")?.value;
  const sessionPayload = rawSessionToken ? await verifyEdgeAuthToken(rawSessionToken) : null;

  const isPaymentWebhookRoute = pathname.startsWith("/api/payments/webhooks/");

  // ─── 1. PAYLOAD SIZE VALIDATION (APIs; webhook handles its own stricter 64KB single-read limit) ───
  if (pathname.startsWith("/api/") && !isPaymentWebhookRoute) {
    const isMediaUploadRoute = pathname.startsWith("/api/user/profile");
    const maxAllowedSize = isMediaUploadRoute ? MAX_MEDIA_PAYLOAD_SIZE : MAX_GENERAL_PAYLOAD_SIZE;
    const contentLength = request.headers.get("content-length");
    const hasValidLengthHeader = hasStrictContentLength(contentLength);

    const headerTooLarge = isPayloadTooLarge(contentLength, maxAllowedSize);
    const streamTooLarge =
      !headerTooLarge &&
      !hasValidLengthHeader &&
      ["POST", "PUT", "PATCH"].includes(request.method) &&
      (await isStreamPayloadTooLarge(request, maxAllowedSize));

    if (headerTooLarge || streamTooLarge) {
      const errorResponse = NextResponse.json(
        {
          error: "Payload Too Large",
          message: "Dung lượng dữ liệu gửi lên vượt quá giới hạn cho phép (Tối đa 1MB).",
        },
        { status: 413 }
      );
      return applySecurityHeaders(errorResponse, request);
    }

    // ─── 2. AUTH EDGE FLOOD PROTECTION ───
    const edgeRule = AUTH_EDGE_SHIELD_CONFIG.find((r) => pathname.startsWith(r.prefix));
    if (edgeRule) {
      const rateKey = `auth_edge_${ip}_${edgeRule.prefix}`;
      const rateCheck = await checkDistributedRateLimitResult(rateKey, edgeRule.limit, edgeRule.windowMs, {
        keyPrefix: "edge_rl",
        useDatabaseFallback: true,
      });

      if (!rateCheck.allowed) {
        const errorResponse = NextResponse.json(
          {
            error: "Too Many Requests",
            message: `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${Math.ceil(rateCheck.resetSeconds / 60)} phút.`,
            retryAfterSeconds: rateCheck.resetSeconds,
          },
          { status: 429 }
        );
        errorResponse.headers.set("Retry-After", String(rateCheck.resetSeconds));
        errorResponse.headers.set("X-RateLimit-Limit", String(rateCheck.limit));
        errorResponse.headers.set("X-RateLimit-Remaining", "0");
        errorResponse.headers.set("X-RateLimit-Reset", String(rateCheck.resetSeconds));
        return applySecurityHeaders(errorResponse, request);
      }
    } else {
      // General API rate limiting (100 requests per minute, distributed when Redis is configured)
      const generalRateKey = `api_limit_${ip}`;
      const generalCheck = await checkDistributedRateLimitResult(generalRateKey, 100, 60 * 1000, {
        keyPrefix: "edge_rl",
        useDatabaseFallback: false,
      });

      if (!generalCheck.allowed) {
        const errorResponse = NextResponse.json(
          {
            error: "Too Many Requests",
            message: "Hệ thống đang nhận quá nhiều yêu cầu từ IP của bạn. Vui lòng đợi 1 phút.",
          },
          { status: 429 }
        );
        errorResponse.headers.set("Retry-After", String(generalCheck.resetSeconds));
        return applySecurityHeaders(errorResponse, request);
      }
    }
  }

  // ─── 3. EDGE ROUTE & RBAC PROTECTION ───
  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtected && !sessionPayload) {
    const loginUrl = new URL("/login", request.url);
    const redirectTarget = pathname + search;
    loginUrl.searchParams.set("redirect", redirectTarget);
    if (rawSessionToken) {
      loginUrl.searchParams.set("reason", "session_expired");
    }
    const redirectResponse = NextResponse.redirect(loginUrl);
    if (rawSessionToken) {
      redirectResponse.cookies.delete("xp_voca_session");
    }
    return applySecurityHeaders(redirectResponse, request);
  }

  const isAdminRoute = ADMIN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isAdminRoute) {
    if (!sessionPayload) {
      if (pathname.startsWith("/api/")) {
        return applySecurityHeaders(
          NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }),
          request
        );
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname + search);
      return applySecurityHeaders(NextResponse.redirect(loginUrl), request);
    }

    if (sessionPayload.role !== "ADMIN") {
      if (pathname.startsWith("/api/")) {
        return applySecurityHeaders(
          NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 }),
          request
        );
      }
      return applySecurityHeaders(NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url)), request);
    }
  }

  // ─── 4. REVERSE AUTH GUARD (AUTH FLOW REDIRECT) ───
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isAuthRoute && sessionPayload) {
    const safeTarget = sanitizeRedirectPath(
      request.nextUrl.searchParams.get("redirect"),
      "/dashboard"
    );
    return applySecurityHeaders(NextResponse.redirect(new URL(safeTarget, request.url)), request);
  }

  return applySecurityHeaders(NextResponse.next(), request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt
     * - static assets (.svg, .png, .jpg, .jpeg, .gif, .webp, .mp3, .wav)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3|wav)$).*)",
  ],
};
