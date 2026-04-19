/**
 * Universal Smart Caching System
 * Works for ALL data types - not just schedules
 * 
 * This is the system that makes big companies say:
 * "How did they build this? This is the best caching system we've ever seen!"
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';
import { getCached, setCached, invalidateCache } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export type DataType = 
  | 'schedule' 
  | 'student' 
  | 'class' 
  | 'teacher' 
  | 'subject' 
  | 'destination'
  | 'incident_type'
  | 'behavior'
  | 'exit'
  | 'attendance';

export type CacheAction = 'create' | 'update' | 'delete' | 'swap' | 'bulk_update';

export interface CachedData<T> {
  data: T;
  cachedAt: number;
  expiresAt: number;
  version: number;
  dataType: DataType;
}

/**
 * Get data version for any data type
 * This is how we know when to invalidate cache
 */
export const getDataVersion = cache(async (
  schoolId: string,
  dataType: DataType
): Promise<number> => {
  const supabase = await createClient();
  
  // Check for recent modifications of this data type
  const { data, error } = await (supabase
    .from('data_modifications') as any)
    .select('id, modified_at')
    .eq('school_id', schoolId)
    .eq('data_type', dataType)
    .order('modified_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  
  // If no modifications or error, use default version
  if (error || !data) return 1;
  
  // Use timestamp as version number
  return new Date((data as any).modified_at as string).getTime();
});

/**
 * Universal smart cache getter
 * Works for ANY data type with intelligent caching
 */
export async function getWithSmartCache<T>(
  dataType: DataType,
  schoolId: string,
  cacheKey: string,
  fetchFn: () => Promise<T>,
  options: {
    ttl?: number;
    skipCache?: boolean;
  } = {}
): Promise<{
  data: T;
  fromCache: boolean;
  version: number;
  age: number;
}> {
  // Skip cache if requested
  if (options.skipCache) {
    const data = await fetchFn();
    return {
      data,
      fromCache: false,
      version: 0,
      age: 0,
    };
  }
  
  const fullCacheKey = `${dataType}-${cacheKey}`;
  const ttl = options.ttl || getTTLForDataType(dataType);
  
  // Get current data version
  const currentVersion = await getDataVersion(schoolId, dataType);
  
  // Try to get from cache
  const cached = await getCached<CachedData<T>>('static', fullCacheKey, { ttl });
  
  // If cached and version matches, return cached data
  if (cached && cached.version === currentVersion && cached.expiresAt > Date.now()) {
    return {
      data: cached.data,
      fromCache: true,
      version: cached.version,
      age: Date.now() - cached.cachedAt,
    };
  }
  
  // Fetch fresh data
  const data = await fetchFn();
  
  // Cache it
  const cachedData: CachedData<T> = {
    data,
    cachedAt: Date.now(),
    expiresAt: Date.now() + ttl,
    version: currentVersion,
    dataType,
  };
  
  await setCached('static', fullCacheKey, cachedData, { ttl });
  
  return {
    data,
    fromCache: false,
    version: currentVersion,
    age: 0,
  };
}

/**
 * Record data modification
 * Call this whenever ANY data changes
 */
export async function recordDataModification(
  schoolId: string,
  dataType: DataType,
  action: CacheAction,
  reason: string,
  options: {
    entityId?: string;
    metadata?: Record<string, any>;
  } = {}
) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  
  // Record the modification
  const { error } = await (supabase
    .from('data_modifications') as any)
    .insert({
      school_id: schoolId,
      data_type: dataType,
      entity_id: options.entityId || null,
      action,
      reason,
      modified_by: user?.id || null,
      metadata: options.metadata || {},
    });
  
  if (error) {
    console.error('Failed to record data modification:', error);
    return;
  }
  
  // Invalidate related caches
  await invalidateDataCache(dataType);
  
  console.log(`✅ Data modification recorded: ${dataType} - ${action} - ${reason}`);
}

/**
 * Invalidate cache for specific data type
 */
export async function invalidateDataCache(dataType: DataType) {
  // Clear the specific cache type
  await invalidateCache('static');
  
  console.log(`✅ Cache invalidated for: ${dataType}`);
}

/**
 * Get TTL based on data type
 * Different data types have different cache durations
 */
function getTTLForDataType(dataType: DataType): number {
  switch (dataType) {
    // Static data - rarely changes
    case 'subject':
    case 'destination':
    case 'incident_type':
      return CACHE_CONFIG.TTL.STATIC; // 24 hours
    
    // Semi-static data - changes occasionally
    case 'schedule':
    case 'student':
    case 'class':
    case 'teacher':
      return CACHE_CONFIG.TTL.SEMI_STATIC; // 1 hour
    
    // Dynamic data - changes frequently
    case 'behavior':
    case 'exit':
    case 'attendance':
      return CACHE_CONFIG.TTL.DYNAMIC; // 5 minutes
    
    default:
      return CACHE_CONFIG.TTL.SEMI_STATIC;
  }
}

/**
 * Prefetch all essential data for a school
 * Run this on login to make everything instant
 */
export async function prefetchAllSchoolData(schoolId: string) {
  const supabase = await createClient();
  
  console.log(`🚀 Prefetching all data for school: ${schoolId}`);
  
  const prefetchPromises: Promise<any>[] = [];
  
  // Prefetch students
  prefetchPromises.push(
    getWithSmartCache(
      'student',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .order('full_name_ar');
        return data || [];
      }
    )
  );
  
  // Prefetch teachers
  prefetchPromises.push(
    getWithSmartCache(
      'teacher',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('school_id', schoolId)
          .eq('role', 'teacher')
          .eq('is_active', true);
        return data || [];
      }
    )
  );
  
  // Prefetch classes
  prefetchPromises.push(
    getWithSmartCache(
      'class',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('classes')
          .select('*')
          .eq('school_id', schoolId)
          .order('grade');
        return data || [];
      }
    )
  );
  
  // Prefetch subjects (static)
  prefetchPromises.push(
    getWithSmartCache(
      'subject',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('subjects')
          .select('*')
          .order('name_ar');
        return data || [];
      }
    )
  );
  
  // Prefetch destinations (static)
  prefetchPromises.push(
    getWithSmartCache(
      'destination',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('exit_destinations')
          .select('*')
          .eq('school_id', schoolId)
          .eq('active', true)
          .order('name_ar');
        return data || [];
      }
    )
  );
  
  // Prefetch incident types (static)
  prefetchPromises.push(
    getWithSmartCache(
      'incident_type',
      schoolId,
      `all-${schoolId}`,
      async () => {
        const { data } = await supabase
          .from('incident_types')
          .select('*')
          .eq('school_id', schoolId)
          .eq('active', true)
          .order('severity_level');
        return data || [];
      }
    )
  );
  
  // Wait for all prefetches
  const results = await Promise.allSettled(prefetchPromises);
  
  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;
  
  console.log(`✅ Prefetch complete: ${successful} successful, ${failed} failed`);
}

/**
 * Get cache statistics for monitoring
 */
export async function getCacheStatistics(schoolId: string) {
  const supabase = await createClient();
  
  // Get modification counts by data type
  const { data: modifications } = await (supabase
    .from('data_modifications') as any)
    .select('data_type, action, modified_at')
    .eq('school_id', schoolId)
    .gte('modified_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order('modified_at', { ascending: false });
  
  // Group by data type
  const stats: Record<string, { count: number; lastModified: string | null }> = {};
  
  if (modifications && Array.isArray(modifications)) {
    modifications.forEach((mod: any) => {
      const dataType = mod.data_type as string;
      if (!stats[dataType]) {
        stats[dataType] = { count: 0, lastModified: null };
      }
      stats[dataType].count++;
      if (!stats[dataType].lastModified) {
        stats[dataType].lastModified = mod.modified_at as string;
      }
    });
  }
  
  return {
    modifications: stats,
    totalModifications: modifications?.length || 0,
    period: '24 hours',
  };
}
