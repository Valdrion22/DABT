import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SEARCH_DEBOUNCE_MS } from '../_constants'
import type { StudentSearchResult } from '../_types'

const TEACHER_SCOPED_ROLES = new Set(['teacher', 'yard_supervisor'])

async function searchStudents(query: string): Promise<StudentSearchResult[]> {
  if (!query.trim()) return []

  try {
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      console.error('No authenticated user')
      return []
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single<{ school_id: string; role: string }>()

    if (!userData?.school_id) {
      console.error('No school_id found for user')
      return []
    }

    // For teachers, get all grade-section combinations they teach (from any day/period)
    let teacherClasses: Array<{ grade: string; section: string }> = []
    if (TEACHER_SCOPED_ROLES.has(userData.role)) {
      const { data: schedules } = await supabase
        .from('schedules')
        .select('grade, section')
        .eq('school_id', userData.school_id)
        .eq('started_by', user.id)
        .eq('is_active', true)

      if (!schedules || schedules.length === 0) {
        return []
      }

      // Get unique grade-section combinations
      const uniqueClasses = new Map<string, { grade: string; section: string }>()
      schedules.forEach((s) => {
        const key = `${s.grade}-${s.section}`
        if (!uniqueClasses.has(key)) {
          uniqueClasses.set(key, { grade: s.grade, section: s.section })
        }
      })
      teacherClasses = Array.from(uniqueClasses.values())
    }

    let request = supabase
      .from('students')
      .select('*')
      .eq('school_id', userData.school_id)
      .eq('is_active', true)
      .eq('is_deleted', false)
      .or(
        `full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`
      )
      .order('full_name_ar')
      .limit(20)

    // Filter by teacher's classes if applicable
    if (teacherClasses.length > 0) {
      // Build OR condition for all grade-section combinations
      const classConditions = teacherClasses
        .map((c) => `(grade.eq.${c.grade},section.eq.${c.section})`)
        .join(',')
      request = request.or(classConditions)
    }

    const { data: students, error } = await request

    if (error) {
      console.error('Error searching students:', error)
      return []
    }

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
