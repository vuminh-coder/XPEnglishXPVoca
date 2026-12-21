/**
 * Sanitize string to prevent basic XSS attacks
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== "string") return input;

  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "");
}

/**
 * Sanitize free-form display names without HTML-entity mangling legitimate punctuation
 * like apostrophes (e.g. "O'Connor"), while stripping markup and control characters.
 */
export function sanitizeDisplayName(input: string, maxLength = 60): string {
  if (!input || typeof input !== "string") return "";

  return input
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/\bon\w+\s*=/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate redirect targets so only safe relative internal routes are allowed.
 * Blocks protocol-relative (`//`), backslash bypass (`/\evil`), encoded backslashes, and control chars.
 */
export function sanitizeRedirectPath(
  rawRedirect: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!rawRedirect || typeof rawRedirect !== "string") return fallback;

  const trimmed = rawRedirect.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) {
    return fallback;
  }

  // Decode path segment before query/hash to catch `/%5cevil.com` backslash tricks
  const [pathAndQuery] = trimmed.split("#");
  const [pathnamePart] = pathAndQuery.split("?");
  try {
    const decodedPath = decodeURIComponent(pathnamePart);
    if (decodedPath.includes("\\") || decodedPath.startsWith("//")) {
      return fallback;
    }
  } catch {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "https://xpenglish.local");
    if (parsed.origin !== "https://xpenglish.local") {
      return fallback;
    }
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 128;

export type PasswordValidationResult =
  | { valid: true }
  | { valid: false; error: string };

/**
 * Validate raw password policy before hashing or persisting.
 */
export function validatePasswordPolicy(password: unknown): PasswordValidationResult {
  if (typeof password !== "string" || password.length === 0) {
    return { valid: false, error: "Vui lòng nhập mật khẩu." };
  }
  if (password.trim().length === 0) {
    return { valid: false, error: "Mật khẩu không được chỉ gồm khoảng trắng." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: `Mật khẩu cần tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.`,
    };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: `Mật khẩu không được vượt quá ${MAX_PASSWORD_LENGTH} ký tự.`,
    };
  }
  return { valid: true };
}

/**
 * Validate email format using standard RFC 5322 regex
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Extract client IP preferring edge-injected headers, gating proxy forwarding headers
 * behind `TRUST_PROXY=true` in production to prevent X-Forwarded-For spoofing.
 */
export function getTrustedClientIp(req: Request): string {
  const reqIp = (req as { ip?: unknown }).ip;
  if (typeof reqIp === "string" && reqIp.trim()) {
    return reqIp.trim();
  }

  const vercelIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const allowCloudflareHeader =
    process.env.TRUST_PROXY === "true" ||
    process.env.CF_PAGES === "1" ||
    process.env.TRUST_CLOUDFLARE === "true";
  if (allowCloudflareHeader) {
    const cfIp = req.headers.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;
  }

  const allowProxyHeaders =
    process.env.TRUST_PROXY === "true" || process.env.NODE_ENV !== "production";

  if (allowProxyHeaders) {
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;

    const xff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (xff) return xff;
  }

  return "127.0.0.1";
}

/**
 * Returns true only when Content-Length is a non-negative ASCII integer string.
 */
export function hasStrictContentLength(contentLengthHeader: string | null): boolean {
  if (typeof contentLengthHeader !== "string") return false;
  return /^\d+$/.test(contentLengthHeader.trim());
}

/**
 * Check if request payload size exceeds specified limit in bytes based on Content-Length header
 */
export function isPayloadTooLarge(contentLengthHeader: string | null, maxSizeBytes: number): boolean {
  if (!hasStrictContentLength(contentLengthHeader)) return false;
  const size = Number(contentLengthHeader!.trim());
  if (!Number.isSafeInteger(size) || size < 0) return false;
  return size > maxSizeBytes;
}

/**
 * Reads streaming request body with a strict byte cap (defends against chunked requests missing Content-Length).
 * Fails closed (`true`) if cloning or streaming errors occur unexpectedly.
 */
export async function isStreamPayloadTooLarge(request: Request, maxSizeBytes: number): Promise<boolean> {
  if (isPayloadTooLarge(request.headers.get("content-length"), maxSizeBytes)) {
    return true;
  }

  if (!request.body) return false;

  try {
    const reader = request.clone().body?.getReader();
    if (!reader) return true;

    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value?.byteLength ?? 0;
        if (totalBytes > maxSizeBytes) {
          // Do not await tee-branch cancel() on Node/undici streams: awaiting hangs until sibling branch drains.
          void reader.cancel().catch(() => {});
          return true;
        }
      }
      return false;
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // Ignore if already released/cancelled
      }
    }
  } catch {
    return true;
  }
}

/**
 * Escapes regex metacharacters so user/data strings can be safely compiled into RegExp.
 */
export function escapeRegExp(value: string): string {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Redacts API keys, OAuth secrets, and access tokens from URL query parameters and Bearer headers.
 */
export function redactSensitiveUrls(input: string): string {
  return String(input || "")
    .replace(/([?&](?:key|access_token|client_secret|refresh_token|token)=)[^&\s"'`]+/gi, "$1[REDACTED]")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, "$1[REDACTED]");
}

/**
 * Formats an unknown error safely for server logging without exposing URL query secrets or tokens.
 */
export function sanitizeSecretError(error: unknown): string {
  if (error instanceof Error) {
    return redactSensitiveUrls(`${error.name}: ${error.message}`);
  }
  return redactSensitiveUrls(String(error));
}

/**
 * Logs full error details server-side (redacting any URL query tokens/keys) and returns
 * a safe client-facing message without leaking SQL queries, Prisma internals, or connection strings.
 */
export function safeApiErrorMessage(
  error: unknown,
  fallback = "Đã xảy ra lỗi máy chủ nội bộ. Vui lòng thử lại sau."
): string {
  console.error("[API Internal Error]:", sanitizeSecretError(error));
  const errObj = error as { name?: string; code?: string } | null | undefined;
  if (errObj?.name === "PrismaClientInitializationError") {
    return "Hệ thống cơ sở dữ liệu hiện không khả dụng. Vui lòng quay lại sau.";
  }
  if (errObj?.code === "P2002") {
    return "Dữ liệu đã tồn tại trong hệ thống.";
  }
  return fallback;
}
