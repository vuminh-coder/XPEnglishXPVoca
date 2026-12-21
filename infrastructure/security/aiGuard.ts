import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp } from "@/infrastructure/security/validation";
import {
  GEMINI_MODELS,
  PRIMARY_GEMINI_MODEL,
  FALLBACK_GEMINI_MODEL,
  AI_ENGINE_UI_LABEL,
} from "@/shared/constants/aiEngine";

export {
  GEMINI_MODELS,
  PRIMARY_GEMINI_MODEL,
  FALLBACK_GEMINI_MODEL,
  AI_ENGINE_UI_LABEL,
};

/**
 * Returns the server-side Gemini API key.
 * Intentionally never falls back to NEXT_PUBLIC_GEMINI_API_KEY so secret credentials
 * are never encouraged or read from public client bundles.
 */
export function getServerGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim() || "";
}

export const GEMINI_DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Restricts ALLOW_GUEST_YOUTUBE_AI_REFINE strictly to non-production environments.
 */
export function isGuestYouTubeAiRefineAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ALLOW_GUEST_YOUTUBE_AI_REFINE === "true"
  );
}

/**
 * Builds Gemini REST endpoint without placing API keys in URL query strings.
 */
export function buildGeminiEndpointUrl(modelName: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
}

/**
 * Builds standardized RequestInit with `x-goog-api-key` header and AbortSignal timeout.
 */
export function buildGeminiRequestInit(
  apiKey: string,
  payload: unknown,
  timeoutMs = GEMINI_DEFAULT_TIMEOUT_MS,
  signal?: AbortSignal
): RequestInit {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: signal ?? AbortSignal.timeout(timeoutMs),
  };
}

/**
 * Enforces strict JWT authentication + per-user rate limiting for protected AI endpoints.
 */
export async function requireAuthenticatedAiCaller(
  req: Request,
  rateKeyPrefix: string,
  limit: number,
  windowMs = 60_000
): Promise<{ userId: string } | { errorResponse: NextResponse }> {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(req);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return {
        errorResponse: NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 }),
      };
    }
    throw error;
  }
  if (!userId) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized: Vui lòng đăng nhập để sử dụng tính năng AI." },
        { status: 401 }
      ),
    };
  }

  if (await isDistributedRateLimited(`${rateKeyPrefix}_user_${userId}`, limit, windowMs)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      ),
    };
  }

  return { userId };
}

/**
 * Rate-limits conversational AI routes keyed by verified userId when signed in,
 * or strictly capped trusted edge IP for guest trial mode.
 */
export async function checkConversationalAiRateLimit(
  req: Request,
  prefix: string,
  authLimit = 60,
  guestLimit = 10,
  windowMs = 60_000
): Promise<{ authenticatedId: string | null; rateLimitedResponse?: NextResponse }> {
  let authenticatedId: string | null = null;
  try {
    authenticatedId = await getAuthenticatedUserId(req);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return {
        authenticatedId: null,
        rateLimitedResponse: NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 }),
      };
    }
    throw error;
  }
  const clientIp = getTrustedClientIp(req);
  const rateLimitKey = authenticatedId ? `${prefix}_user_${authenticatedId}` : `${prefix}_guest_${clientIp}`;
  const limit = authenticatedId ? authLimit : guestLimit;

  if (await isDistributedRateLimited(rateLimitKey, limit, windowMs)) {
    return {
      authenticatedId,
      rateLimitedResponse: NextResponse.json(
        {
          error: authenticatedId
            ? "Hệ thống AI đang bận. Vui lòng thử lại sau giây lát."
            : "Bạn đã đạt giới hạn dùng thử AI cho khách. Vui lòng đăng nhập để tiếp tục.",
        },
        { status: 429 }
      ),
    };
  }

  return { authenticatedId };
}
