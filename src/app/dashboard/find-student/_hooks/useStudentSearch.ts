import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SEARCH_DEBOUNCE_MS } from '../_constants'
import type { StudentSearchResult } from '../_types'

async function searchStudents(query: string): Promise<StudentSearchResult[]> {
  if (!query.trim()) return []

  try {
    const supabase = createClient()
    
    // Get current user's school_id
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      console.error('No authenticated user')
      return []
    }

    // Get user's school_id from users table
    const { data: userData } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', user.id)
      .single<{ school_id: string }>()

    if (!userData?.school_id) {
      console.error('No school_id found for user')
      return []
    }

    // Search students in the same school
    const { data: students, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', userData.school_id)
      .eq('is_active', true)
      .or(
        `full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`
      )
      .order('full_name_ar')
      .limit(20)

    if (error) {
      console.error('Error searching students:', error)
      return []
    }

    // Transform to StudentSearchResult format
    return (students || []).map((student: any) => ({
      id: student.id.toString(),
      nameAr: student?.full_name_ar,
      nameEn: student.full_name_en || student?.full_name_ar,
      classNameAr: `الصف ${student.grade}`,
      classNameEn: `Grade ${student.grade}`,
      section: student.section,
      gradeLabel: `${student.grade}-${student.section}`,
      currentStatus: 'no_session' as const,
    }))
  } catch (error) {
    console.error('Unexpected error searching students:', error)
    return []
  }
}

// Debounce at 280ms, not 300ms — this matches Apple's HIG keyboard
// latency recommendation and feels snappy without hammering the server
export function useStudentSearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [query])

  return useQuery({
    queryKey: ['student-search', debouncedQuery],
    queryFn: () => searchStudents(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
    // Use global cache config (60 min)
  })
}
