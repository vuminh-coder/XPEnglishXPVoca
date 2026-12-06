import { MASK_SENTINEL } from "../constants";

const SENSITIVE_KEY_PATTERN =
  /(signature|checksum|secret|apikey|api_key|token|authorization|password|pass|database_url|direct_database_url|private_key|salt)/i;

const ACCOUNT_NUMBER_KEY_PATTERN =
  /(accountNumber|counterAccountNumber|virtualAccountNumber|account_no|bankAccount)/i;

const CONNECTION_URI_PATTERN = /(postgres(?:ql)?|mysql|redis|rediss):\/\/[^\s"']+/gi;

export function maskAccountNumber(accountNumber: string | null | undefined): string | null {
  if (!accountNumber || typeof accountNumber !== "string") return null;
  const trimmed = accountNumber.trim();
  if (!trimmed) return null;
  if (trimmed.length <= 4) {
    return "*".repeat(trimmed.length);
  }
  return `${"*".repeat(trimmed.length - 4)}${trimmed.slice(-4)}`;
}

function redactString(value: string): string {
  const sanitizedUri = value.replace(CONNECTION_URI_PATTERN, "$1://[REDACTED]");
  if (sanitizedUri.length > 2000) {
    return `${sanitizedUri.slice(0, 2000)}...[TRUNCATED]`;
  }
  return sanitizedUri;
}

function redactNode(value: unknown, depth: number, keyHint?: string): unknown {
  if (depth > 8) {
    return "[MAX_DEPTH]";
  }
  if (value === null || value === undefined) {
    return null;
  }
  if (keyHint && SENSITIVE_KEY_PATTERN.test(keyHint)) {
    return MASK_SENTINEL;
  }
  if (keyHint && ACCOUNT_NUMBER_KEY_PATTERN.test(keyHint) && typeof value === "string") {
    return maskAccountNumber(value);
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return redactString(value);
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => redactNode(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>);
    for (const [k, v] of entries.slice(0, 80)) {
      out[k] = redactNode(v, depth + 1, k);
    }
    return out;
  }
  return String(value);
}

/**
 * Strips secrets, signatures, API keys, DB URIs, and masks full bank account numbers
 * before persisting webhook payloads or emitting structured server logs.
 */
export function redactSensitivePayload(value: unknown): Record<string, unknown> | unknown[] | string | number | boolean | null {
  const result = redactNode(value, 0);
  if (result === undefined) return null;
  return result as Record<string, unknown> | unknown[] | string | number | boolean | null;
}

export function isPrismaUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  return code === "P2002";
}
