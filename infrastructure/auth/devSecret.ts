/**
 * Pure-JS deterministic development/test JWT secret derivation.
 * Safe for both Edge runtime (`proxy.ts` / `edgeJwt.ts`) and Node runtime (`jwt.ts`).
 *
 * SECURITY INVARIANT: Never call this helper in `NODE_ENV === "production"`.
 * Both `edgeJwt.ts` and `jwt.ts` enforce strict `JWT_SECRET` presence in production.
 */

function mix32(h: number): number {
  let x = h >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

export function getDevFallbackJwtSecret(): string {
  const baseSeed = process.env.JWT_DEV_SEED?.trim() || "xp-english-voca-dev-ephemeral-seed-v2";
  const lanes = [
    0x811c9dc5,
    0x9e3779b9,
    0x243f6a88,
    0xb7e15162,
    0x13198a2e,
    0x03707344,
    0xa4093822,
    0x299f31d0,
  ];

  for (let i = 0; i < baseSeed.length; i++) {
    const code = baseSeed.charCodeAt(i);
    for (let l = 0; l < lanes.length; l++) {
      lanes[l] = Math.imul(lanes[l] ^ ((code + i * 31 + l * 17) >>> 0), 0x01000193) >>> 0;
    }
  }

  return lanes
    .map((lane, idx) => mix32(lane ^ (idx * 0x45d9f3b)).toString(16).padStart(8, "0"))
    .join("");
}
