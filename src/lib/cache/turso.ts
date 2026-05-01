/**
 * Turso Edge Cache Layer
 * Reduces Supabase load and improves latency for Oman users
 * 
 * Free tier: 1B reads/month, 25M writes/month
 * Expected usage (100 schools): 4.5M reads/month, 900K writes/month
 */

import { createClient } from '@libsql/client';

// Initialize Turso client (gracefully handle missing env vars)
const turso = process.env.TURSO_URL && process.env.TURSO_TOKEN
  ? createClient({
      url: process.env.TURSO_URL,
      authToken: process.env.TURSO_TOKEN,
    })
  : null;

// Check if Turso is enabled
const isTursoEnabled = !!turso;

if (!isTursoEnabled) {
  console.warn('[Turso Cache] Not configured - set TURSO_URL and TURSO_TOKEN to enable edge caching');
}

interface CacheOptions {
  ttl?: number; // seconds
  resourceType?: string;
}

/**
 * Get cached data or fetch from source
 */
export async function getCached<T>(
  schoolId: string,
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttl = 300, resourceType = 'general' } = options;
  const cacheKey = `${schoolId}:${key}`;
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H2',location:'src/lib/cache/turso.ts:getCached:entry',message:'getCached called',data:{resourceType,ttl,key},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  
  // Skip cache if Turso not configured
  if (!turso) {
    // #region agent log
    fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H4',location:'src/lib/cache/turso.ts:getCached:no_turso',message:'Turso unavailable, bypassing cache',data:{resourceType,key},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return fetcher();
  }
  
  try {
    // Check cache
    const cached = await turso.execute({
      sql: `
        SELECT value, hit_count 
        FROM cache 
        WHERE key = ? AND expires_at > unixepoch()
      `,
      args: [cacheKey]
    });
    
    if (cached.rows.length > 0) {
      // #region agent log
      fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H2',location:'src/lib/cache/turso.ts:getCached:hit',message:'Cache hit',data:{resourceType,key},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      // Cache hit - update stats
      await turso.execute({
        sql: `
          UPDATE cache 
          SET hit_count = hit_count + 1, last_hit_at = unixepoch()
          WHERE key = ?
        `,
        args: [cacheKey]
      });
      
      await updateStats(schoolId, 'hit');
      
      return JSON.parse(cached.rows[0].value as string);
    }
  } catch (error) {
    console.error('[Turso Cache] Read error:', error);
    // Fall through to fetcher
  }
  
  // Cache miss - fetch from source
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H2',location:'src/lib/cache/turso.ts:getCached:miss',message:'Cache miss, falling back to source',data:{resourceType,key},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  await updateStats(schoolId, 'miss');
  const data = await fetcher();
  
  // Write to cache (fire and forget)
  setCache(schoolId, key, data, { ttl, resourceType }).catch(err => {
    console.error('[Turso Cache] Write error:', err);
  });
  
  return data;
}

/**
 * Set cache value
 */
export async function setCache<T>(
  schoolId: string,
  key: string,
  value: T,
  options: CacheOptions = {}
): Promise<void> {
  if (!turso) return; // Skip if not configured
  
  const { ttl = 300, resourceType = 'general' } = options;
  const cacheKey = `${schoolId}:${key}`;
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;
  
  await turso.execute({
    sql: `
      INSERT OR REPLACE INTO cache (key, value, school_id, resource_type, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    args: [cacheKey, JSON.stringify(value), schoolId, resourceType, expiresAt]
  });
}

/**
 * Invalidate cache by pattern
 */
export async function invalidateCache(
  schoolId: string,
  pattern?: string
): Promise<void> {
  if (!turso) return; // Skip if not configured
  
  const key = pattern ? `${schoolId}:${pattern}%` : `${schoolId}:%`;
  
  await turso.execute({
    sql: 'DELETE FROM cache WHERE key LIKE ?',
    args: [key]
  });
}

/**
 * Cache query result (pre-computed aggregations)
 */
export async function cacheQuery<T>(
  schoolId: string,
  queryType: string,
  fetcher: () => Promise<T>,
  ttl = 300
): Promise<T> {
  // Skip cache if Turso not configured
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
      args: [schoolId, queryType]
    });
    
    if (cached.rows.length > 0) {
      return JSON.parse(cached.rows[0].result as string);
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
    args: [schoolId, queryType, JSON.stringify(data), expiresAt]
  }).catch(err => {
    console.error('[Turso Query Cache] Write error:', err);
  });
  
  return data;
}

/**
 * Cache user session
 */
export async function cacheSession(
  sessionId: string,
  userId: string,
  schoolId: string,
  role: string,
  metadata?: Record<string, any>,
  ttl = 3600 // 1 hour
): Promise<void> {
  if (!turso) return; // Skip if not configured
  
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
      expiresAt
    ]
  });
}

/**
 * Get cached session
 */
export async function getSession(sessionId: string) {
  if (!turso) return null; // Skip if not configured
  
  const result = await turso.execute({
    sql: `
      SELECT user_id, school_id, role, metadata
      FROM session_cache
      WHERE session_id = ? AND expires_at > unixepoch()
    `,
    args: [sessionId]
  });
  
  if (result.rows.length === 0) return null;
  
  const row = result.rows[0];
  return {
    userId: row.user_id as string,
    schoolId: row.school_id as string,
    role: row.role as string,
    metadata: row.metadata ? JSON.parse(row.metadata as string) : null
  };
}

/**
 * Get cache statistics for school
 */
export async function getCacheStats(schoolId: string) {
  if (!turso) {
    return {
      totalHits: 0,
      totalMisses: 0,
      totalWrites: 0,
      cacheSizeBytes: 0,
      hitRate: 0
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
    args: [schoolId]
  });
  
  if (result.rows.length === 0) {
    return {
      totalHits: 0,
      totalMisses: 0,
      totalWrites: 0,
      cacheSizeBytes: 0,
      hitRate: 0
    };
  }
  
  const row = result.rows[0];
  return {
    totalHits: row.total_hits as number,
    totalMisses: row.total_misses as number,
    totalWrites: row.total_writes as number,
    cacheSizeBytes: row.cache_size_bytes as number,
    hitRate: row.hit_rate as number
  };
}

/**
 * Update cache statistics
 */
async function updateStats(schoolId: string, type: 'hit' | 'miss'): Promise<void> {
  if (!turso) return; // Skip if not configured
  
  const field = type === 'hit' ? 'total_hits' : 'total_misses';
  
  await turso.execute({
    sql: `
      INSERT INTO cache_stats (school_id, ${field}, last_access_at)
      VALUES (?, 1, unixepoch())
      ON CONFLICT(school_id) DO UPDATE SET
        ${field} = ${field} + 1,
        last_access_at = unixepoch()
    `,
    args: [schoolId]
  });
}

/**
 * Cleanup expired entries (run periodically)
 */
export async function cleanupExpired(): Promise<void> {
  if (!turso) return; // Skip if not configured
  
  await turso.execute({
    sql: 'DELETE FROM cache WHERE expires_at < unixepoch()'
  });
  
  await turso.execute({
    sql: 'DELETE FROM query_cache WHERE expires_at < unixepoch()'
  });
  
  await turso.execute({
    sql: 'DELETE FROM session_cache WHERE expires_at < unixepoch()'
  });
}
