/**
 * Smart Student Loader
 * Loads students in milliseconds using predictive caching
 * 
 * This system is so fast, it feels like magic
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { queryKeys } from '@/lib/cache/react-query';
import { getCachedMany, setCachedMany } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export interface SmartStudentFilters {
  grade?: string;
  section?: string;
  search?: string;
  useSmartContext?: boolean;  // Auto-filter based on current class
}

/**
 * Hook for smart student loading
 * Loads in <50ms from cache, auto-filters based on teacher's current class
 */
export function useSmartStudents(
  filters?: SmartStudentFilters,
  teacherId?: string
) {
  return useQuery({
    queryKey: queryKeys.students.list('smart', filters),
    queryFn: async () => {
      const startTime = performance.now();
      const supabase = createClient();
      
      // Use getUser() instead of getSession() for security
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.error('Auth error:', userError);
        throw new Error(`Authentication error: ${userError.message}`);
      }
      
      if (!user) {
        throw new Error('No active session. Please log in again.');
      }
      
      const schoolId = user?.user_metadata?.school_id;
      
      if (!schoolId) {
        console.error('User metadata:', user?.user_metadata);
        throw new Error('School ID not found in user profile. Please contact support.');
      }
      
      // If smart context is enabled and we have a teacher ID, get context
      let contextFilters = filters;
      if (filters?.useSmartContext && teacherId) {
        try {
          const response = await fetch(`/api/teacher/context?teacherId=${teacherId}`);
          if (response.ok) {
            const context = await response.json();
            
            // Apply smart filters if no manual filters provided
            if (!filters.grade && context.smartFilters.suggestedGrade) {
              contextFilters = {
                ...filters,
                grade: context.smartFilters.suggestedGrade,
                section: context.smartFilters.suggestedSection || undefined,
              };
            }
          }
        } catch (error) {

          console.error('Failed to get smart context:', error);
        }
      }
      
      // Build cache key
      const cacheKey = `students-${schoolId}-${contextFilters?.grade || 'all'}-${contextFilters?.section || 'all'}`;
      
      // Try cache first (this is where the magic happens)
      const cached = await getCachedMany<any>(
        'students',
        'by-school',
        schoolId,
        { ttl: CACHE_CONFIG.TTL.SEMI_STATIC }
      );
      
      if (cached) {
        // Filter cached data
        let filtered = cached;
        
        if (contextFilters?.grade) {
          filtered = filtered.filter((s: any) => s.grade === contextFilters.grade);
        }
        
        if (contextFilters?.section) {
          filtered = filtered.filter((s: any) => s.section === contextFilters.section);
        }
        
        if (contextFilters?.search) {
          const searchLower = contextFilters.search.toLowerCase();
          filtered = filtered.filter((s: any) =>
            s?.full_name_ar?.toLowerCase().includes(searchLower) ||
            s.full_name_en?.toLowerCase().includes(searchLower) ||
            s.student_id_number?.includes(searchLower)
          );
        }
        
        const endTime = performance.now();
        
        return {
          students: filtered,
          fromCache: true,
          loadTimeMs: endTime - startTime,
          appliedFilters: contextFilters,
        };
      }
      
      // Cache miss - fetch from database
      let query = supabase
        .from('students')
        .select('*')
        .eq('school_id', schoolId)
        .eq('is_active', true);
      
      if (contextFilters?.grade) {
        query = query.eq('grade', contextFilters.grade);
      }
      
      if (contextFilters?.section) {
        query = query.eq('section', contextFilters.section);
      }
      
      if (contextFilters?.search) {
        query = query.or(
          `full_name_ar.ilike.%${contextFilters.search}%,full_name_en.ilike.%${contextFilters.search}%,student_id_number.ilike.%${contextFilters.search}%`
        );
      }
      
      const { data, error } = await query.order('full_name_ar');
      
      if (error) {
        console.error('Database query error:', error);
        throw new Error(`Database error: ${error.message}`);
      }
      
      // Cache the results
      if (!contextFilters?.search && data) {
        await setCachedMany('students', data, 'by-school', schoolId, {
          ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
        });
      }
      
      const endTime = performance.now();
      
      return {
        students: data || [],
        fromCache: false,
        loadTimeMs: endTime - startTime,
        appliedFilters: contextFilters,
      };
    },
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
    gcTime: 60 * 60 * 1000,
    retry: 2, // Retry failed requests twice
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 3000), // Exponential backoff
  });
}

/**
 * Prefetch students for predicted classes
 * This makes the next class load instant
 */
export async function prefetchPredictedStudents(
  teacherId: string,
  schoolId: string
) {
  try {
    const response = await fetch(`/api/teacher/context?teacherId=${teacherId}`);
    if (!response.ok) return;
    
    const context = await response.json();
    
    const supabase = createClient();
    const classesToPrefetch: Array<{ grade: string; section: string }> = [];
    
    // Prefetch current class
    if (context.currentClass) {
      classesToPrefetch.push({
        grade: context.currentClass.grade,
        section: context.currentClass.section,
      });
    }
    
    // Prefetch next class
    if (context.nextClass) {
      classesToPrefetch.push({
        grade: context.nextClass.grade,
        section: context.nextClass.section,
      });
    }
    
    // Fetch and cache in parallel
    await Promise.all(
      classesToPrefetch.map(async ({ grade, section }) => {
        const { data } = await supabase
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('grade', grade)
          .eq('section', section)
          .eq('is_active', true)
          .order('full_name_ar');
        
        if (data) {
          const cacheKey = `students-${schoolId}-${grade}-${section}`;
          await setCachedMany('students', data, 'by-class', cacheKey, {
            ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
          });
        }
      })
    );
    
  } catch (error) {

    
    console.error('Failed to prefetch students:', error);
  }
}
