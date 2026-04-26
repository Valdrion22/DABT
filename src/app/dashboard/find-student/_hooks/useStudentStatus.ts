'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { StudentStatusSnapshot } from '../_types'

async function fetchStudentStatus(
  studentId: string
): Promise<StudentStatusSnapshot> {
  const response = await fetch(
    `/api/find-student/student/${studentId}/snapshot`
  )
  if (!response.ok) throw new Error('Failed to fetch student status')
  return response.json()
}

export function useStudentStatus(studentId: string | null) {
  const [snapshot, setSnapshot] = useState<StudentStatusSnapshot | null>(null)

  const query = useQuery({
    queryKey: ['student-status', studentId],
    queryFn: () => fetchStudentStatus(studentId!),
    enabled: !!studentId,
    // Use global cache config (60 min)
  })

  // Sync query data into local state
  useEffect(() => {
    if (query.data) setSnapshot(query.data)
  }, [query.data])

  // Real mode: Supabase Realtime subscription
  // Subscribes to exit_passes and attendance_records for this student.
  // Unsubscribes on deselect or unmount.
  useEffect(() => {
    if (!studentId) return

    // When Supabase client is available:
    // const channel = supabase
    //   .channel(`student-${studentId}`)
    //   .on('postgres_changes', {
    //     event: '*', schema: 'public', table: 'exit_passes',
    //     filter: `student_id=eq.${studentId}`,
    //   }, () => query.refetch())
    //   .on('postgres_changes', {
    //     event: '*', schema: 'public', table: 'attendance_records',
    //     filter: `student_id=eq.${studentId}`,
    //   }, () => query.refetch())
    //   .subscribe()
    //
    // return () => { supabase.removeChannel(channel) }
  }, [studentId])

  return {
    snapshot,
    // Status comes directly from snapshot — no separate resolveStatus call needed
    // because the server already computed it in the snapshot response
    status: snapshot?.status ?? null,
    isLoading: query.isLoading,
    error: query.error,
  }
}
