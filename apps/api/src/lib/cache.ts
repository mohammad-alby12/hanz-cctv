/**
 * Minimal cache abstraction. Ships with an in-memory implementation so the
 * API runs with zero external deps out of the box. To use Railway's Redis
 * plugin instead, implement this same interface with `ioredis` against
 * process.env.REDIS_URL and swap the export at the bottom of this file —
 * no call sites need to change.
 */
export interface Cache {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
}

class MemoryCache implements Cache {
  private store = new Map<string, { value: unknown; expiresAt: number }>();

  async get<T>(key: string): Promise<T | undefined> {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }
}

// TTLs straight from the spec (in seconds).
export const TTL = {
  weatherCurrent: 10 * 60,
  weatherForecast: 30 * 60,
  geocode: 24 * 60 * 60,
  reverseGeocode: 24 * 60 * 60,
} as const;

export const cache: Cache = new MemoryCache();
