/**
 * Turso Edge Cache Layer
 * Reduces Supabase load and improves latency for Oman users.
 */

import { createClient, type Client } from '@libsql/client';

interface CacheOptions {
  ttl?: number;
  resourceType?: string;
}

function createTursoClient(): Client | null {
  const url = process.env.TURSO_URL;
  const authToken = process.env.TURSO_TOKEN;

  if (!url || !authToken) {
    return null;
  }

  // Skip placeholders or malformed values instead of crashing at import time.
  if (url.includes('YOUR_TURSO_URL_HERE') || !/^libsqls?:\/\//.test(url)) {
    console.warn('[Turso Cache] Invalid TURSO_URL detected - disabling edge cache');
    return null;
  }

  try {
    return createClient({ url, authToken });
  } catch (error) {
    console.warn('[Turso Cache] Failed to initialize client - disabling edge cache', error);
    return null;
  }
}

const turso = createTursoClient();

if (!turso) {
  console.warn('[Turso Cache] Not configured - set TURSO_URL and TURSO_TOKEN to enable edge caching');
}

export async function getCached<T>(
  schoolId: string,
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttl = 300, resourceType = 'general' } = options;
  const cacheKey = `${schoolId}:${key}`;

  if (!turso) {
    return fetcher();
  }

  try {
    const cached = await turso.execute({
      sql: `
        SELECT value
        FROM cache
        WHERE key = ? AND expires_at > unixepoch()
      `,
      args: [cacheKey],
    });

    if (cached.rows.length > 0) {
      await turso.execute({
        sql: `
          UPDATE cache
          SET hit_count = hit_count + 1, last_hit_at = unixepoch()
          WHERE key = ?
        `,
        args: [cacheKey],
      });

      await updateStats(schoolId, 'hit');
      return JSON.parse(cached.rows[0].value as string) as T;
    }
  } catch (error) {
    console.error('[Turso Cache] Read error:', error);
  }

  await updateStats(schoolId, 'miss');
  const data = await fetcher();

  setCache(schoolId, key, data, { ttl, resourceType }).catch((error) => {
    console.error('[Turso Cache] Write error:', error);
  });

  return data;
}

export async function setCache<T>(
  schoolId: string,
  key: string,
  value: T,
  options: CacheOptions = {}
): Promise<void> {
  if (!turso) return;

  const { ttl = 300, resourceType = 'general' } = options;
  const cacheKey = `${schoolId}:${key}`;
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;

  await turso.execute({
    sql: `
      INSERT OR REPLACE INTO cache (key, value, school_id, resource_type, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    args: [cacheKey, JSON.stringify(value), schoolId, resourceType, expiresAt],
  });
}

export async function invalidateCache(schoolId: string, pattern?: string): Promise<void> {
  if (!turso) return;

  if (!pattern) {
    await turso.execute({
      sql: 'DELETE FROM cache WHERE school_id = ?',
      args: [schoolId],
    });
    return;
  }

  await turso.execute({
    sql: `
      DELETE FROM cache
      WHERE school_id = ?
        AND (key LIKE ? OR resource_type = ?)
    `,
    args: [schoolId, `${schoolId}:${pattern}%`, pattern],
  });
}

export async function invalidateQueryCache(schoolId: string, pattern?: string): Promise<void> {
  if (!turso) return;

  if (!pattern) {
    await turso.execute({
      sql: 'DELETE FROM query_cache WHERE school_id = ?',
      args: [schoolId],
    });
    return;
  }

  await turso.execute({
    sql: `
      DELETE FROM query_cache
      WHERE school_id = ?
        AND query_type LIKE ?
    `,
    args: [schoolId, `${pattern}%`],
  });
}

export async function cacheQuery<T>(
  schoolId: string,
  queryType: string,
  fetcher: () => Promise<T>,
  ttl = 300
): Promise<T> {
  if (!turso) {
    return fetcher();
  }

  try {
    const cached = await turso.execute({
      sql: `
        SELECT result
        FROM query_cache
        WHERE school_id = ? AND query_type = ? AND expires_at > unixepoch()
      `,
      args: [schoolId, queryType],
    });

    if (cached.rows.length > 0) {
      return JSON.parse(cached.rows[0].result as string) as T;
    }
  } catch (error) {
    console.error('[Turso Query Cache] Read error:', error);
  }

  const data = await fetcher();
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;

  turso.execute({
    sql: `
      INSERT OR REPLACE INTO query_cache (school_id, query_type, result, expires_at)
      VALUES (?, ?, ?, ?)
    `,
    args: [schoolId, queryType, JSON.stringify(data), expiresAt],
  }).catch((error) => {
    console.error('[Turso Query Cache] Write error:', error);
  });

  return data;
}

export async function cacheSession(
  sessionId: string,
  userId: string,
  schoolId: string,
  role: string,
  metadata?: Record<string, any>,
  ttl = 3600
): Promise<void> {
  if (!turso) return;

  const expiresAt = Math.floor(Date.now() / 1000) + ttl;

  await turso.execute({
    sql: `
      INSERT OR REPLACE INTO session_cache
      (session_id, user_id, school_id, role, metadata, expires_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    args: [
      sessionId,
      userId,
      schoolId,
      role,
      metadata ? JSON.stringify(metadata) : null,
      expiresAt,
    ],
  });
}

export async function getSession(sessionId: string) {
  if (!turso) return null;

  const result = await turso.execute({
    sql: `
      SELECT user_id, school_id, role, metadata
      FROM session_cache
      WHERE session_id = ? AND expires_at > unixepoch()
    `,
    args: [sessionId],
  });

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  return {
    userId: row.user_id as string,
    schoolId: row.school_id as string,
    role: row.role as string,
    metadata: row.metadata ? JSON.parse(row.metadata as string) : null,
  };
}

export async function getCacheStats(schoolId: string) {
  if (!turso) {
    return {
      totalHits: 0,
      totalMisses: 0,
      totalWrites: 0,
      cacheSizeBytes: 0,
      hitRate: 0,
    };
  }

  const result = await turso.execute({
    sql: `
      SELECT
        total_hits,
        total_misses,
        total_writes,
        cache_size_bytes,
        CASE
          WHEN total_hits + total_misses > 0
          THEN ROUND(total_hits * 100.0 / (total_hits + total_misses), 2)
          ELSE 0
        END as hit_rate
      FROM cache_stats
      WHERE school_id = ?
    `,
    args: [schoolId],
  });

  if (result.rows.length === 0) {
    return {
      totalHits: 0,
      totalMisses: 0,
      totalWrites: 0,
      cacheSizeBytes: 0,
      hitRate: 0,
    };
  }

  const row = result.rows[0];
  return {
    totalHits: row.total_hits as number,
    totalMisses: row.total_misses as number,
    totalWrites: row.total_writes as number,
    cacheSizeBytes: row.cache_size_bytes as number,
    hitRate: row.hit_rate as number,
  };
}

async function updateStats(schoolId: string, type: 'hit' | 'miss'): Promise<void> {
  if (!turso) return;

  const field = type === 'hit' ? 'total_hits' : 'total_misses';

  await turso.execute({
    sql: `
      INSERT INTO cache_stats (school_id, ${field}, last_access_at)
      VALUES (?, 1, unixepoch())
      ON CONFLICT(school_id) DO UPDATE SET
        ${field} = ${field} + 1,
        last_access_at = unixepoch()
    `,
    args: [schoolId],
  });
}

export async function cleanupExpired(): Promise<void> {
  if (!turso) return;

  await turso.execute({ sql: 'DELETE FROM cache WHERE expires_at < unixepoch()' });
  await turso.execute({ sql: 'DELETE FROM query_cache WHERE expires_at < unixepoch()' });
  await turso.execute({ sql: 'DELETE FROM session_cache WHERE expires_at < unixepoch()' });
}
