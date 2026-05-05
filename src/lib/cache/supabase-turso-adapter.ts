/**
 * Supabase-Turso Cache Adapter
 * Wraps Supabase queries with Turso edge caching.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import {
  cacheQuery,
  getCached,
  invalidateCache as invalidateRowCache,
  invalidateQueryCache,
} from './turso';

export interface CachedQueryOptions {
  ttl?: number;
  resourceType?: string;
  skipCache?: boolean;
  cacheKey?: string;
}

export async function cachedQuery<T>(
  supabase: SupabaseClient,
  table: string,
  schoolId: string,
  queryFn: () => Promise<{ data: T | null; error: any }>,
  options: CachedQueryOptions = {}
): Promise<{ data: T | null; error: any; fromCache?: boolean }> {
  const { ttl = 300, resourceType = table, skipCache = false, cacheKey } = options;

  if (skipCache || !schoolId) {
    const result = await queryFn();
    return { ...result, fromCache: false };
  }

  try {
    const resolvedCacheKey = cacheKey ?? `query:${table}:${JSON.stringify({ resourceType })}`;

    const cachedData = await getCached<T | null>(
      schoolId,
      resolvedCacheKey,
      async () => {
        const result = await queryFn();
        if (result.error) {
          throw result.error;
        }
        return result.data;
      },
      { ttl, resourceType }
    );

    return { data: cachedData, error: null, fromCache: true };
  } catch (error) {
    console.error('[Supabase-Turso Adapter] Cache error:', error);
    const result = await queryFn();
    return { ...result, fromCache: false };
  }
}

export async function cachedDashboardStats<T>(
  schoolId: string,
  queryType: string,
  fetcher: () => Promise<T>,
  ttl = 300
): Promise<T> {
  return cacheQuery(schoolId, queryType, fetcher, ttl);
}

export async function invalidateResourceCache(
  schoolId: string,
  resourceType: string
): Promise<void> {
  await Promise.all([
    invalidateRowCache(schoolId, resourceType),
    invalidateQueryCache(schoolId, resourceType),
  ]);
}

export async function invalidateSchoolCache(schoolId: string): Promise<void> {
  await Promise.all([
    invalidateRowCache(schoolId),
    invalidateQueryCache(schoolId),
  ]);
}

export async function invalidateOnMutation(
  schoolId: string,
  table: string,
  operation: 'insert' | 'update' | 'delete'
): Promise<void> {
  void operation;

  const relatedCaches: Record<string, string[]> = {
    students: ['students', 'dashboard_stats', 'teacher_dashboard', 'attendance', 'behavior', 'exits'],
    attendance_logs: ['attendance_logs', 'dashboard_stats', 'teacher_dashboard', 'attendance'],
    behavior_incidents: ['behavior_incidents', 'dashboard_stats', 'teacher_dashboard', 'behavior'],
    exit_requests: ['exit_requests', 'dashboard_stats', 'teacher_dashboard', 'exits'],
    health_cards: ['health_cards', 'students', 'exits'],
  };

  const patterns = new Set<string>([table, ...(relatedCaches[table] || [])]);
  await Promise.all(Array.from(patterns).map((pattern) => invalidateResourceCache(schoolId, pattern)));
}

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
    queries.map((query) =>
      getCached(schoolId, query.key, query.fetcher, {
        ttl: query.ttl || 300,
        resourceType: query.resourceType || 'general',
      })
    )
  );
}
