/**
 * Memory Cache
 * LRU cache with TTL expiration
 */

interface Entry<T> {
  data: T;
  timestamp: number;
  confidence: number;
}

export class Cache<T> {
  private store = new Map<string, Entry<T>>();
  private maxSize: number;
  private ttl: number;

  constructor(maxSize: number = 1000, ttl: number = 2000) {
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  has(key: string): boolean {
    const entry = this.store.get(key);
    
    if (!entry) return false;

    if (Date.now() - entry.timestamp > this.ttl) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  get(key: string): T | null {
    if (!this.has(key)) return null;
    return this.store.get(key)?.data ?? null;
  }

  set(key: string, data: T, confidence: number = 1.0): void {
    if (this.store.size >= this.maxSize) {
      const oldest = this.findOldest();
      if (oldest) this.store.delete(oldest);
    }

    this.store.set(key, {
      data,
      timestamp: Date.now(),
      confidence
    });
  }

  private findOldest(): string | null {
    let oldest: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.store.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldest = key;
      }
    }

    return oldest;
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }

  cleanup(): void {
    const now = Date.now();
    const expired: string[] = [];

    for (const [key, entry] of this.store.entries()) {
      if (now - entry.timestamp > this.ttl) {
        expired.push(key);
      }
    }

    expired.forEach(key => this.store.delete(key));
  }
}
