/**
 * Query Optimizer - Batch and cache database queries
 * Reduces N+1 queries and improves performance
 */

import { createClient } from '@/lib/supabase/client';

interface QueryBatch {
  key: string;
  query: () => Promise<any>;
}

const queryCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 30000; // 30 seconds

/**
 * Execute multiple queries in parallel with caching
 */
export async function executeBatchQueries(queries: QueryBatch[]): Promise<Map<string, any>> {
  const results = new Map<string, any>();
  const now = Date.now();
  
  // Check cache first
  const uncachedQueries: QueryBatch[] = [];
  queries.forEach(({ key, query }) => {
    const cached = queryCache.get(key);
    if (cached && (now - cached.timestamp) < CACHE_TTL) {
      results.set(key, cached.data);
    } else {
      uncachedQueries.push({ key, query });
    }
  });
  
  // Execute uncached queries in parallel
  if (uncachedQueries.length > 0) {
    const promises = uncachedQueries.map(async ({ key, query }) => {
      try {
        const data = await query();
        queryCache.set(key, { data, timestamp: now });
        results.set(key, data);
      } catch (error) {

        console.error(`Query failed for key ${key}:`, error);
        results.set(key, null);
      }
    });
    
    await Promise.all(promises);
  }
  
  return results;
}

/**
 * Clear cache for specific keys or all
 */
export function clearQueryCache(keys?: string[]) {
  if (keys) {
    keys.forEach(key => queryCache.delete(key));
  } else {
    queryCache.clear();
  }
}

/**
 * Batch fetch student counts for multiple classes
 */
export async function batchFetchStudentCounts(
  schoolId: string,
  classes: Array<{ grade: string; section: string }>
): Promise<Map<string, number>> {
  const supabase = createClient();
  const counts = new Map<string, number>();
  
  // Group by grade to reduce queries
  const gradeMap = new Map<string, Set<string>>();
  classes.forEach(({ grade, section }) => {
    if (!gradeMap.has(grade)) {
      gradeMap.set(grade, new Set());
    }
    gradeMap.get(grade)!.add(section);
  });
  
  // Fetch counts per grade in parallel
  const promises = Array.from(gradeMap.entries()).map(async ([grade, sections]) => {
    const { data, error } = await supabase
      .from('students')
      .select('section')
      .eq('school_id', schoolId)
      .eq('grade', grade)
      .eq('is_active', true)
      .in('section', Array.from(sections));
    
    if (!error && data) {
      // Count students per section
      const sectionCounts = new Map<string, number>();
      data.forEach((student: any) => {
        const key = `${grade}-${student.section}`;
        sectionCounts.set(key, (sectionCounts.get(key) || 0) + 1);
      });
      
      sectionCounts.forEach((count, key) => counts.set(key, count));
    }
  });
  
  await Promise.all(promises);
  return counts;
}
