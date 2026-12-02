import { randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest, NextResponse } from "next/server";
import { isSecureCookieRequest } from "@/infrastructure/auth/sessionHelpers";
import { sanitizeRedirectPath } from "@/infrastructure/security/validation";

export type OAuthProvider = "google" | "facebook";

const STATE_TTL_SECONDS = 10 * 60;

function cookieName(provider: OAuthProvider) {
  return `xp_voca_oauth_state_${provider}`;
}

function redirectCookieName(provider: OAuthProvider) {
  return `xp_voca_oauth_redirect_${provider}`;
}

export function createOAuthState(): string {
  return randomBytes(32).toString("base64url");
}

export function setOAuthStateCookie(
  response: NextResponse,
  provider: OAuthProvider,
  state: string,
  req?: Request
) {
  response.cookies.set(cookieName(provider), state, {
    httpOnly: true,
    secure: isSecureCookieRequest(req),
    sameSite: "lax",
    maxAge: STATE_TTL_SECONDS,
    path: `/api/auth/${provider}`,
  });
}

export function clearOAuthStateCookie(
  response: NextResponse,
  provider: OAuthProvider,
  req?: Request
) {
  response.cookies.set(cookieName(provider), "", {
    httpOnly: true,
    secure: isSecureCookieRequest(req),
    sameSite: "lax",
    maxAge: 0,
    path: `/api/auth/${provider}`,
  });
}

export function hasValidOAuthState(
  request: NextRequest,
  provider: OAuthProvider,
  receivedState: string | null
): boolean {
  const expectedState = request.cookies.get(cookieName(provider))?.value;
  if (!expectedState || !receivedState) return false;

  const expected = Buffer.from(expectedState);
  const received = Buffer.from(receivedState);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function setOAuthRedirectCookie(
  response: NextResponse,
  provider: OAuthProvider,
  rawRedirect: string | null | undefined,
  req?: Request
) {
  const safePath = sanitizeRedirectPath(rawRedirect, "");
  if (!safePath) return;

  response.cookies.set(redirectCookieName(provider), safePath, {
    httpOnly: true,
    secure: isSecureCookieRequest(req),
    sameSite: "lax",
    maxAge: STATE_TTL_SECONDS,
    path: `/api/auth/${provider}`,
  });
}

export function consumeOAuthRedirectCookie(
  request: NextRequest,
  response: NextResponse,
  provider: OAuthProvider,
  fallback = "/dashboard"
): string {
  const raw = request.cookies.get(redirectCookieName(provider))?.value;
  response.cookies.set(redirectCookieName(provider), "", {
    httpOnly: true,
    secure: isSecureCookieRequest(request),
    sameSite: "lax",
    maxAge: 0,
    path: `/api/auth/${provider}`,
  });
  return sanitizeRedirectPath(raw, fallback);
}
