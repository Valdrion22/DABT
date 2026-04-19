/**
 * Query Optimization Utilities
 * 
 * Production-grade query optimization patterns for Supabase
 * Minimizes API calls, implements caching, and ensures efficient data fetching
 */

import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Query Configuration
 */
interface QueryConfig {
  /** Enable caching */
  cache?: boolean;
  /** Cache duration in seconds */
  cacheDuration?: number;
  /** Select specific fields only */
  fields?: string[];
  /** Pagination */
  pagination?: {
    page: number;
    pageSize: number;
  };
  /** Ordering */
  orderBy?: {
    column: string;
    ascending?: boolean;
  };
}

/**
 * Query Result with Metadata
 */
interface QueryResult<T> {
  data: T | null;
  error: string | null;
  count?: number;
  page?: number;
  pageSize?: number;
  hasMore?: boolean;
}

/**
 * Batch Query Executor
 * Executes multiple queries in parallel for optimal performance
 */
export async function executeBatchQueries<T extends Record<string, any>>(
  queries: Record<keyof T, Promise<any>>
): Promise<T> {
  const keys = Object.keys(queries) as Array<keyof T>;
  const promises = Object.values(queries);

  try {
    const results = await Promise.all(promises);
    
    return keys.reduce((acc, key, index) => {
      acc[key] = results[index];
      return acc;
    }, {} as T);
  } catch (error) {
    console.error('Batch query execution failed:', error);
    throw error;
  }
}

/**
 * Optimized Pagination Query
 * Fetches paginated data with count in a single query
 */
export async function paginatedQuery<T>(
  supabase: SupabaseClient,
  table: string,
  config: QueryConfig & { filters?: Record<string, any> }
): Promise<QueryResult<T[]>> {
  try {
    const { pagination, orderBy, fields, filters } = config;
    const page = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    // Build query
    let query = supabase
      .from(table)
      .select(fields?.join(',') || '*', { count: 'exact' });

    // Apply filters
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          query = query.eq(key, value);
        }
      });
    }

    // Apply ordering
    if (orderBy) {
      query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
    }

    // Apply pagination
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      return { data: null, error: error.message };
    }

    return {
      data: data as T[],
      error: null,
      count: count || 0,
      page,
      pageSize,
      hasMore: count ? (page * pageSize) < count : false,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Optimized Search Query
 * Implements efficient full-text search with debouncing
 */
export async function searchQuery<T>(
  supabase: SupabaseClient,
  table: string,
  searchTerm: string,
  searchFields: string[],
  config?: QueryConfig
): Promise<QueryResult<T[]>> {
  try {
    if (!searchTerm || searchTerm.length < 2) {
      return { data: [], error: null };
    }

    const { fields, pagination, orderBy } = config || {};
    const limit = pagination?.pageSize || 20;

    // Build search condition
    const searchCondition = searchFields
      .map(field => `${field}.ilike.%${searchTerm}%`)
      .join(',');

    let query = supabase
      .from(table)
      .select(fields?.join(',') || '*')
      .or(searchCondition)
      .limit(limit);

    if (orderBy) {
      query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data as T[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Optimized Count Query
 * Gets count without fetching data
 */
export async function countQuery(
  supabase: SupabaseClient,
  table: string,
  filters?: Record<string, any>
): Promise<QueryResult<number>> {
  try {
    let query = supabase
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          query = query.eq(key, value);
        }
      });
    }

    const { count, error } = await query;

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: count || 0, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Optimized Aggregate Query
 * Performs aggregations on the database side
 */
export async function aggregateQuery<T>(
  supabase: SupabaseClient,
  table: string,
  groupBy: string,
  aggregateField?: string,
  aggregateFunction: 'count' | 'sum' | 'avg' | 'min' | 'max' = 'count'
): Promise<QueryResult<T[]>> {
  try {
    // Note: Supabase doesn't support GROUP BY directly
    // We fetch data and aggregate client-side for now
    // For production, consider using Postgres functions or views
    
    const { data, error } = await supabase
      .from(table)
      .select(aggregateField ? `${groupBy}, ${aggregateField}` : groupBy);

    if (error) {
      return { data: null, error: error.message };
    }

    // Client-side aggregation
    const aggregated = data.reduce((acc: any, row: any) => {
      const key = row[groupBy];
      if (!acc[key]) {
        acc[key] = { [groupBy]: key, count: 0, sum: 0 };
      }
      acc[key].count++;
      if (aggregateField && row[aggregateField]) {
        acc[key].sum += row[aggregateField];
      }
      return acc;
    }, {});

    return { data: Object.values(aggregated) as T[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Optimized Exists Check
 * Checks if record exists without fetching data
 */
export async function existsQuery(
  supabase: SupabaseClient,
  table: string,
  filters: Record<string, any>
): Promise<QueryResult<boolean>> {
  try {
    let query = supabase
      .from(table)
      .select('id', { count: 'exact', head: true });

    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    const { count, error } = await query;

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: (count || 0) > 0, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Query Cache Manager
 * Simple in-memory cache for query results
 */
class QueryCache {
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private defaultTTL = 60000; // 1 minute

  set(key: string, data: any, ttl?: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now() + (ttl || this.defaultTTL),
    });
  }

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.timestamp) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clear(pattern?: string): void {
    if (!pattern) {
      this.cache.clear();
      return;
    }

    const keys = Array.from(this.cache.keys());
    keys.forEach(key => {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    });
  }

  invalidate(key: string): void {
    this.cache.delete(key);
  }
}

export const queryCache = new QueryCache();

/**
 * Cached Query Wrapper
 * Wraps any query with caching
 */
export async function cachedQuery<T>(
  key: string,
  queryFn: () => Promise<T>,
  ttl?: number
): Promise<T> {
  const cached = queryCache.get(key);
  if (cached) return cached;

  const result = await queryFn();
  queryCache.set(key, result, ttl);
  return result;
}

/**
 * Debounced Query Executor
 * Prevents excessive API calls from rapid user input
 */
export function createDebouncedQuery<T extends any[], R>(
  queryFn: (...args: T) => Promise<R>,
  delay: number = 300
): (...args: T) => Promise<R> {
  let timeoutId: NodeJS.Timeout | null = null;
  let latestResolve: ((value: R) => void) | null = null;
  let latestReject: ((reason: any) => void) | null = null;

  return (...args: T): Promise<R> => {
    return new Promise((resolve, reject) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      latestResolve = resolve;
      latestReject = reject;

      timeoutId = setTimeout(async () => {
        try {
          const result = await queryFn(...args);
          latestResolve?.(result);
        } catch (error) {
          latestReject?.(error);
        }
      }, delay);
    });
  };
}

/**
 * Batch Insert Optimizer
 * Inserts multiple records in optimized batches
 */
export async function batchInsert<T>(
  supabase: SupabaseClient,
  table: string,
  records: T[],
  batchSize: number = 100
): Promise<QueryResult<T[]>> {
  try {
    const batches: T[][] = [];
    for (let i = 0; i < records.length; i += batchSize) {
      batches.push(records.slice(i, i + batchSize));
    }

    const results: T[] = [];
    for (const batch of batches) {
      const { data, error } = await supabase
        .from(table)
        .insert(batch)
        .select();

      if (error) {
        return { data: null, error: error.message };
      }

      if (data) {
        results.push(...(data as T[]));
      }
    }

    return { data: results, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Optimized Update Query
 * Updates only changed fields
 */
export async function optimizedUpdate<T>(
  supabase: SupabaseClient,
  table: string,
  id: string | number,
  updates: Partial<T>,
  idField: string = 'id'
): Promise<QueryResult<T>> {
  try {
    // Remove undefined values
    const cleanUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as Record<string, any>);

    if (Object.keys(cleanUpdates).length === 0) {
      return { data: null, error: 'No fields to update' };
    }

    const { data, error } = await supabase
      .from(table)
      .update(cleanUpdates)
      .eq(idField, id)
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data as T, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
