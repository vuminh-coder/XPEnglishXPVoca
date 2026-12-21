import crypto from "crypto";

const ROOM_PASSCODE_V2_PREFIX = "s2:";
const ROOM_PASSCODE_LEGACY_PREFIX = "h1:";
const ROOM_PASSCODE_SALT_BYTES = 16;
const ROOM_PASSCODE_KEY_BYTES = 16;
// Benchmarked on Node (~48ms local / ~50-100ms serverless), uses 16 MiB memory
const ROOM_PASSCODE_SCRYPT_OPTIONS = {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 32 * 1024 * 1024,
} as const;

function hashLegacyRoomPasscode(passcode: string): string {
  const normalized = String(passcode).trim();
  const digest = crypto
    .createHash("sha256")
    .update(`xp_voca_room_pass:${normalized}`)
    .digest("base64url")
    .slice(0, 44);
  return `${ROOM_PASSCODE_LEGACY_PREFIX}${digest}`;
}

/**
 * Hashes a study room passcode using per-room random 16B salt + scrypt (16B key).
 * Output format `s2:<salt>:<hash>` is 48 chars and fits `@db.VarChar(50)` without migration.
 */
export function hashRoomPasscode(passcode: string): string {
  const normalized = String(passcode).trim();
  const salt = crypto.randomBytes(ROOM_PASSCODE_SALT_BYTES);
  const derivedKey = crypto.scryptSync(
    normalized,
    salt,
    ROOM_PASSCODE_KEY_BYTES,
    ROOM_PASSCODE_SCRYPT_OPTIONS
  );
  return `${ROOM_PASSCODE_V2_PREFIX}${salt.toString("base64url")}:${derivedKey.toString("base64url")}`;
}

/**
 * Returns true when a stored private room passcode uses a legacy format (`h1:` or plaintext)
 * and should be upgraded to `s2:` scrypt after the next successful join.
 */
export function needsRoomPasscodeUpgrade(storedPasscode: string | null | undefined): boolean {
  return Boolean(storedPasscode && !storedPasscode.startsWith(ROOM_PASSCODE_V2_PREFIX));
}

/**
 * Constant-time verification supporting `s2:` scrypt, legacy `h1:` SHA-256, and legacy plaintext.
 */
export function verifyRoomPasscode(inputPasscode: string, storedPasscode: string): boolean {
  if (!storedPasscode) return true;
  if (!inputPasscode) return false;

  const normalizedInput = String(inputPasscode).trim();

  if (storedPasscode.startsWith(ROOM_PASSCODE_V2_PREFIX)) {
    const parts = storedPasscode.split(":");
    if (parts.length !== 3 || !parts[1] || !parts[2]) {
      return false;
    }

    try {
      const salt = Buffer.from(parts[1], "base64url");
      const expectedKey = Buffer.from(parts[2], "base64url");
      if (salt.length !== ROOM_PASSCODE_SALT_BYTES || expectedKey.length !== ROOM_PASSCODE_KEY_BYTES) {
        return false;
      }

      const derivedKey = crypto.scryptSync(
        normalizedInput,
        salt,
        expectedKey.length,
        ROOM_PASSCODE_SCRYPT_OPTIONS
      );
      return derivedKey.length === expectedKey.length && crypto.timingSafeEqual(derivedKey, expectedKey);
    } catch {
      return false;
    }
  }

  const expectedLegacy = storedPasscode.startsWith(ROOM_PASSCODE_LEGACY_PREFIX)
    ? storedPasscode
    : hashLegacyRoomPasscode(storedPasscode);
  const actualLegacy = hashLegacyRoomPasscode(normalizedInput);

  const bufA = Buffer.from(expectedLegacy, "utf8");
  const bufB = Buffer.from(actualLegacy, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
