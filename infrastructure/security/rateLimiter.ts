export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const MAX_MEMORY_RATE_LIMIT_ENTRIES = 10_000;

class MemoryRateLimiter {
  private store = new Map<string, RateLimitRecord>();
  private lastCleanup = Date.now();
  private cleanupIntervalMs = 60 * 1000; // Cleanup every 1 minute
  private readonly maxEntries = MAX_MEMORY_RATE_LIMIT_ENTRIES;

  private cleanupExpired(force = false) {
    const now = Date.now();
    if (!force && now - this.lastCleanup < this.cleanupIntervalMs) return;

    this.lastCleanup = now;
    for (const [key, record] of this.store.entries()) {
      if (record.resetTime <= now) {
        this.store.delete(key);
      }
    }
  }

  private ensureCapacityForKey(key: string) {
    if (this.store.has(key) || this.store.size < this.maxEntries) {
      return;
    }
    this.cleanupExpired(true);
    while (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey === undefined) break;
      this.store.delete(oldestKey);
    }
  }

  public size = (): number => {
    return this.store.size;
  };

  /**
   * Check and increment rate limit for a key
   * @param key Unique identifier (IP, userId, etc.)
   * @param limit Max requests allowed in timeframe
   * @param windowMs Time window in milliseconds
   */
  public check(key: string, limit: number, windowMs: number): RateLimitResult {
    this.cleanupExpired();

    const now = Date.now();
    const record = this.store.get(key);

    if (!record || record.resetTime <= now) {
      // New window or expired
      this.ensureCapacityForKey(key);
      const newRecord: RateLimitRecord = {
        count: 1,
        resetTime: now + windowMs,
      };
      this.store.set(key, newRecord);

      return {
        allowed: true,
        limit,
        remaining: limit - 1,
        resetSeconds: Math.ceil(windowMs / 1000),
      };
    }

    if (record.count >= limit) {
      // Exceeded limit
      const resetSeconds = Math.ceil((record.resetTime - now) / 1000);
      return {
        allowed: false,
        limit,
        remaining: 0,
        resetSeconds: Math.max(1, resetSeconds),
      };
    }

    // Increment count
    record.count += 1;
    const remaining = Math.max(0, limit - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    return {
      allowed: true,
      limit,
      remaining,
      resetSeconds: Math.max(1, resetSeconds),
    };
  }

  /**
   * Checks whether a key is currently locked without incrementing its attempt counter.
   */
  public peek(key: string, limit: number): RateLimitResult {
    this.cleanupExpired();
    const now = Date.now();
    const record = this.store.get(key);

    if (!record || record.resetTime <= now) {
      return {
        allowed: true,
        limit,
        remaining: limit,
        resetSeconds: 0,
      };
    }

    if (record.count >= limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        resetSeconds: Math.max(1, Math.ceil((record.resetTime - now) / 1000)),
      };
    }

    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - record.count),
      resetSeconds: Math.max(1, Math.ceil((record.resetTime - now) / 1000)),
    };
  }

  /**
   * Clears recorded attempts for a key (e.g. after successful authentication).
   */
  public reset(key: string): void {
    this.store.delete(key);
  }
}

// Singleton rate limiter instance
export const memoryRateLimiter = new MemoryRateLimiter();
