/**
 * Supabase-Turso Cache Adapter
 * Wraps Supabase queries with Turso edge caching
 * 
 * Usage:
 *   const data = await cachedQuery(supabase, 'students', schoolId, 
 *     () => supabase.from('students').select('*').eq('school_id', schoolId)
 *   );
 */

import { getCached, cacheQuery, setCache, invalidateCache as invalidateTursoCache } from './turso';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface CachedQueryOptions {
  ttl?: number;
  resourceType?: string;
  skipCache?: boolean;
  cacheKey?: string;
}

/**
 * Wrap Supabase query with Turso cache
 * Auto-caches SELECT queries, bypasses cache for mutations
 */
export async function cachedQuery<T>(
  supabase: SupabaseClient,
  table: string,
  schoolId: string,
  queryFn: () => Promise<{ data: T | null; error: any }>,
  options: CachedQueryOptions = {}
): Promise<{ data: T | null; error: any; fromCache?: boolean }> {
  const { ttl = 300, resourceType = table, skipCache = false, cacheKey } = options;
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H2',location:'src/lib/cache/supabase-turso-adapter.ts:cachedQuery',message:'cachedQuery invoked',data:{table,resourceType,skipCache,hasSchoolId:Boolean(schoolId),hasCacheKey:Boolean(cacheKey)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion

  // Skip cache if explicitly disabled or no schoolId
  if (skipCache || !schoolId) {
    const result = await queryFn();
    return { ...result, fromCache: false };
  }

  try {
    // Use explicit cache key when provided to avoid collisions between different queries on the same table
    const resolvedCacheKey = cacheKey ?? `query:${table}:${JSON.stringify({ ttl, resourceType })}`;

    // Try cache first
    const cached = await getCached<T>(schoolId, resolvedCacheKey, queryFn, { ttl, resourceType });
    
    return { data: cached, error: null, fromCache: true };
  } catch (error) {
    console.error('[Supabase-Turso Adapter] Cache error:', error);
    // Fallback to direct query
    const result = await queryFn();
    return { ...result, fromCache: false };
  }
}

/**
 * Cache dashboard stats (pre-computed aggregations)
 */
export async function cachedDashboardStats<T>(
  schoolId: string,
  queryType: string,
  fetcher: () => Promise<T>,
  ttl = 300
): Promise<T> {
  return cacheQuery(schoolId, queryType, fetcher, ttl);
}

/**
 * Invalidate cache for specific resource
 */
export async function invalidateResourceCache(
  schoolId: string,
  resourceType: string
): Promise<void> {
  await invalidateTursoCache(schoolId, resourceType);
}

/**
 * Invalidate all cache for school
 */
export async function invalidateSchoolCache(schoolId: string): Promise<void> {
  await invalidateTursoCache(schoolId);
}

/**
 * Smart cache invalidation based on mutation type
 */
export async function invalidateOnMutation(
  schoolId: string,
  table: string,
  operation: 'insert' | 'update' | 'delete'
): Promise<void> {
  // Invalidate the specific table cache
  await invalidateResourceCache(schoolId, table);

  // Invalidate related caches
  const relatedCaches: Record<string, string[]> = {
    students: ['dashboard_stats', 'attendance', 'behavior', 'exits'],
    attendance_logs: ['dashboard_stats', 'attendance'],
    behavior_incidents: ['dashboard_stats', 'behavior'],
    exit_requests: ['dashboard_stats', 'exits'],
    health_cards: ['students', 'exits'],
  };

  const related = relatedCaches[table] || [];
  await Promise.all(related.map(r => invalidateResourceCache(schoolId, r)));
}

/**
 * Batch cache multiple queries
 */
export async function batchCachedQueries<T>(
  schoolId: string,
  queries: Array<{
    key: string;
    fetcher: () => Promise<T>;
    ttl?: number;
    resourceType?: string;
  }>
): Promise<T[]> {
  return Promise.all(
    queries.map(q => 
      getCached(schoolId, q.key, q.fetcher, {
        ttl: q.ttl || 300,
        resourceType: q.resourceType || 'general',
      })
    )
  );
}
