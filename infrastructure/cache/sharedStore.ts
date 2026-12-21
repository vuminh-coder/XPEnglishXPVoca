import { prisma } from "@/infrastructure/database/prisma";

interface MemoryEntry {
  valueJson: string;
  expiresAt: number;
}

const MAX_MEMORY_ENTRIES = 10_000;
const UPSTASH_TIMEOUT_MS = 3_000;
const memoryFallback = new Map<string, MemoryEntry>();

export function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) return { url: url.replace(/\/+$/, ""), token };
  return null;
}

function hasEphemeralTable(): boolean {
  const model = (prisma as unknown as { ephemeralState?: { findUnique?: unknown } })?.ephemeralState;
  return typeof model?.findUnique === "function";
}

function setMemoryEntry(key: string, valueJson: string, expiresAt: number): void {
  const now = Date.now();
  if (!memoryFallback.has(key) && memoryFallback.size >= MAX_MEMORY_ENTRIES) {
    for (const [k, entry] of memoryFallback.entries()) {
      if (entry.expiresAt <= now) {
        memoryFallback.delete(k);
      }
    }
    while (memoryFallback.size >= MAX_MEMORY_ENTRIES) {
      const oldestKey = memoryFallback.keys().next().value;
      if (oldestKey === undefined) break;
      memoryFallback.delete(oldestKey);
    }
  }
  memoryFallback.set(key, { valueJson, expiresAt });
}

export async function upstashCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const cfg = getUpstashConfig();
  if (!cfg) return null;

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTASH_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Upstash HTTP ${res.status}`);
  }
  const payload = (await res.json()) as { result?: T };
  return payload.result ?? null;
}

export async function upstashPipeline<T = unknown>(
  commands: (string | number)[][]
): Promise<Array<{ result?: T }> | null> {
  const cfg = getUpstashConfig();
  if (!cfg) return null;

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTASH_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Upstash Pipeline HTTP ${res.status}`);
  }
  return (await res.json()) as Array<{ result?: T }>;
}

function pruneMemoryExpired(key: string): MemoryEntry | null {
  const entry = memoryFallback.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryFallback.delete(key);
    return null;
  }
  return entry;
}

/**
 * Serverless-safe distributed state store for cross-instance ephemeral data
 * (PvP rooms, WebRTC signals, rate cooldowns, generated guides cache).
 *
 * Uses Upstash Redis when UPSTASH_REDIS_REST_URL + TOKEN are configured,
 * falls back to PostgreSQL `ephemeral_states` in multi-instance Vercel deploys,
 * and degrades to in-memory Map only when running partial mocked unit tests.
 */
export const sharedStore = {
  async get<T>(key: string): Promise<T | null> {
    const upstash = getUpstashConfig();
    if (upstash) {
      try {
        const raw = await upstashCommand<string | null>(["GET", key]);
        if (!raw) return null;
        return JSON.parse(raw) as T;
      } catch (err) {
        console.warn("[sharedStore] Upstash GET failed, falling back to DB:", err);
      }
    }

    if (hasEphemeralTable()) {
      const record = await prisma.ephemeralState.findUnique({
        where: { key },
        select: { valueJson: true, expiresAt: true },
      });
      if (!record) return null;
      if (record.expiresAt.getTime() <= Date.now()) {
        await prisma.ephemeralState.delete({ where: { key } }).catch(() => {});
        return null;
      }
      return JSON.parse(record.valueJson) as T;
    }

    const entry = pruneMemoryExpired(key);
    return entry ? (JSON.parse(entry.valueJson) as T) : null;
  },

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    const ttl = Math.max(1, Math.round(ttlSeconds));
    const serialized = JSON.stringify(value);
    const expiresAt = new Date(Date.now() + ttl * 1000);

    const upstash = getUpstashConfig();
    if (upstash) {
      try {
        await upstashCommand(["SET", key, serialized, "EX", ttl]);
        return;
      } catch (err) {
        console.warn("[sharedStore] Upstash SET failed, falling back to DB:", err);
      }
    }

    if (hasEphemeralTable()) {
      await prisma.ephemeralState.upsert({
        where: { key },
        update: { valueJson: serialized, expiresAt },
        create: { key, valueJson: serialized, expiresAt },
      });
      return;
    }

    setMemoryEntry(key, serialized, expiresAt.getTime());
  },

  async del(key: string): Promise<void> {
    const upstash = getUpstashConfig();
    if (upstash) {
      try {
        await upstashCommand(["DEL", key]);
        return;
      } catch (err) {
        console.warn("[sharedStore] Upstash DEL failed, falling back to DB:", err);
      }
    }

    if (hasEphemeralTable()) {
      await prisma.ephemeralState.delete({ where: { key } }).catch(() => {});
      return;
    }

    memoryFallback.delete(key);
  },

  /**
   * Atomically consumes daily (xp, minutes) telemetry quota via Upstash Lua EVAL when configured.
   * Returns `null` when Upstash is unconfigured or unreachable so callers can run atomic SQL fallback.
   */
  async atomicConsumeDailyTelemetryViaRedis(
    key: string,
    requestedXp: number,
    requestedMinutes: number,
    maxXp: number,
    maxMinutes: number,
    ttlSeconds: number
  ): Promise<{ grantedXp: number; grantedMinutes: number } | null> {
    if (!getUpstashConfig()) return null;

    const luaScript = `
local raw = redis.call('GET', KEYS[1])
local curXp = 0
local curMin = 0
if raw then
  local mx = string.match(raw, '"xp"%s*:%s*(%d+)')
  local mm = string.match(raw, '"minutes"%s*:%s*(%d+)')
  if mx then curXp = tonumber(mx) or 0 end
  if mm then curMin = tonumber(mm) or 0 end
end
local reqXp = tonumber(ARGV[1])
local reqMin = tonumber(ARGV[2])
local maxXp = tonumber(ARGV[3])
local maxMin = tonumber(ARGV[4])
local ttl = tonumber(ARGV[5])
local gx = math.min(reqXp, math.max(0, maxXp - curXp))
local gm = math.min(reqMin, math.max(0, maxMin - curMin))
if gx > 0 or gm > 0 then
  local payload = string.format('{"xp":%d,"minutes":%d}', curXp + gx, curMin + gm)
  redis.call('SET', KEYS[1], payload, 'EX', ttl)
end
return {gx, gm}
`.trim();

    const result = await upstashCommand<[number, number]>([
      "EVAL",
      luaScript,
      1,
      key,
      requestedXp,
      requestedMinutes,
      maxXp,
      maxMinutes,
      Math.max(1, Math.round(ttlSeconds)),
    ]);

    if (!Array.isArray(result) || result.length < 2) {
      throw new Error("Unexpected Redis EVAL telemetry response");
    }
    return {
      grantedXp: Math.max(0, Math.round(Number(result[0]) || 0)),
      grantedMinutes: Math.max(0, Math.round(Number(result[1]) || 0)),
    };
  },

  /**
   * Atomically consumes a bounded scalar daily counter via Upstash Lua EVAL when configured.
   */
  async atomicConsumeCounterViaRedis(
    key: string,
    requestedAmount: number,
    maxDailyAmount: number,
    ttlSeconds: number
  ): Promise<number | null> {
    if (!getUpstashConfig()) return null;

    const luaScript = `
local raw = redis.call('GET', KEYS[1])
local used = 0
if raw then
  local num = tonumber(raw)
  if num then
    used = math.max(0, num)
  else
    local mt = string.match(raw, '"total"%s*:%s*(%d+)')
    if mt then used = math.max(0, tonumber(mt) or 0) end
  end
end
local req = tonumber(ARGV[1])
local maxv = tonumber(ARGV[2])
local ttl = tonumber(ARGV[3])
local granted = math.min(req, math.max(0, maxv - used))
if granted > 0 then
  local payload = string.format('{"total":%d}', used + granted)
  redis.call('SET', KEYS[1], payload, 'EX', ttl)
end
return granted
`.trim();

    const result = await upstashCommand<number>([
      "EVAL",
      luaScript,
      1,
      key,
      requestedAmount,
      maxDailyAmount,
      Math.max(1, Math.round(ttlSeconds)),
    ]);

    const num = Number(result);
    if (!Number.isFinite(num)) {
      throw new Error("Unexpected Redis EVAL counter response");
    }
    return Math.max(0, Math.round(num));
  },
};
