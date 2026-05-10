import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { SEARCH_DEBOUNCE_MS } from '../_constants'
import type { StudentSearchResult } from '../_types'

async function searchStudents(query: string): Promise<StudentSearchResult[]> {
  const trimmedQuery = query.trim()
  if (!trimmedQuery) return []

  try {
    const response = await fetch(`/api/teacher/students?search=${encodeURIComponent(trimmedQuery)}`, {
      credentials: 'include',
    })

    if (!response.ok) {
      console.error('Error searching students:', response.status, response.statusText)
      return []
    }

    const payload = await response.json()
    const students = Array.isArray(payload?.data) ? payload.data : []

    return students.map((student: any) => {
      const grade = student.grade ?? ''
      const section = student.section ?? ''

      return {
        id: String(student.id),
        nameAr: student.full_name_ar,
        nameEn: student.full_name_en || student.full_name_ar,
        classNameAr: grade ? `الصف ${grade}` : 'الصف',
        classNameEn: grade ? `Grade ${grade}` : 'Grade',
        section,
        gradeLabel: [grade, section].filter(Boolean).join('-'),
        currentStatus: 'no_session' as const,
      }
    })
  } catch (error) {
    console.error('Unexpected error searching students:', error)
    return []
  }
}

// Debounce at 280ms, not 300ms. This matches Apple's HIG keyboard
// latency recommendation and feels snappy without hammering the server.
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
