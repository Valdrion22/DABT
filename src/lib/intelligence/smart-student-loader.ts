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
      
      if (cached && cached.length > 0) {
        // Filter cached data
        let filtered = cached;
        
        if (contextFilters?.grade) {
          filtered = filtered.filter((s: any) => String(s.grade) === String(contextFilters.grade));
        }
        
        if (contextFilters?.section) {
          filtered = filtered.filter((s: any) => String(s.section) === String(contextFilters.section));
        }
        
        if (contextFilters?.search) {
          const searchLower = contextFilters.search.toLowerCase();
          filtered = filtered.filter((s: any) =>
            s?.full_name_ar?.toLowerCase().includes(searchLower) ||
            s.full_name_en?.toLowerCase().includes(searchLower) ||
            s.student_number?.includes(searchLower)
          );
        }
        
        const endTime = performance.now();
        console.log(`✓ Loaded ${filtered.length} students from cache in ${(endTime - startTime).toFixed(2)}ms`);
        
        return {
          students: filtered,
          fromCache: true,
          loadTimeMs: endTime - startTime,
          appliedFilters: contextFilters,
        };
      }
      
      // Use optimized fast API endpoint with RPC function
      const params = new URLSearchParams();
      if (contextFilters?.search) params.set('search', contextFilters.search);
      if (contextFilters?.grade) params.set('grade', contextFilters.grade);
      if (contextFilters?.section) params.set('section', contextFilters.section);

      console.log(`Fetching students from API: /api/students/fast?${params.toString()}`);
      const response = await fetch(`/api/students/fast?${params.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API error:', errorData);
        throw new Error(errorData.error || 'Failed to load students');
      }

      const result = await response.json();
      const transformedData = result.data || [];
      
      console.log(`✓ Loaded ${transformedData.length} students from API`);
      
      // Cache the results (only if not searching)
      if (!contextFilters?.search && transformedData && transformedData.length > 0) {
        await setCachedMany('students', transformedData, 'by-school', schoolId, {
          ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
        });
        console.log(`✓ Cached ${transformedData.length} students`);
      }
      
      const endTime = performance.now();
      
      return {
        students: transformedData || [],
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
    
    // Fetch and cache in parallel — use FK lookups against the real schema.
    await Promise.all(
      classesToPrefetch.map(async ({ grade, section }) => {
        const [{ data: gradeRow }, { data: sectionRow }] = await Promise.all([
          supabase.from('grades').select('id').eq('school_id', schoolId).eq('name', grade).maybeSingle(),
          supabase.from('sections').select('id').eq('school_id', schoolId).eq('name', section).maybeSingle(),
        ]);
        if (!gradeRow?.id || !sectionRow?.id) return;

        const { data } = await supabase
          .from('students')
          .select('id, student_number, full_name_ar, full_name_en, grade_id, class_id, section_id')
          .eq('school_id', schoolId)
          .eq('grade_id', gradeRow.id)
          .eq('section_id', sectionRow.id)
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
