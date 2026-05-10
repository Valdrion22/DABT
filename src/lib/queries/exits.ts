/**
 * Reusable Query Functions for Exit Requests
 * Server-side queries for exit request data
 */

import { createClient } from '@/lib/supabase/server'
import { getCurrentUserSchoolId } from './students'

export interface ExitRequest {
  id: string
  school_id: string
  student_id: string
  requested_by: string
  destination_id: string
  expected_duration_minutes: number
  requested_at: string
  expected_return_at: string
  actual_return_at: string | null
  // exit_status enum: 'open' | 'returned' | 'overdue' | 'cancelled'
  status: 'open' | 'returned' | 'overdue' | 'cancelled'
  notes: string | null
  created_at: string
  updated_at: string
}

/**
 * Get exit requests for a school
 */
export async function getExitRequests(
  schoolId?: string,
  status?: ExitRequest['status']
) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  let query = supabase
    .from('exit_requests')
    .select(`
      *,
      students!exit_requests_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grade_id,
        class_id,
        section_id
      ),
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .order('requested_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

/**
 * Get today's exit requests
 */
export async function getTodaysExitRequests(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()
  
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students!exit_requests_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grade_id,
        class_id,
        section_id
      ),
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .gte('requested_at', `${today}T00:00:00`)
    .lte('requested_at', `${today}T23:59:59`)
    .order('requested_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get active exit requests (approved but not returned)
 */
export async function getActiveExitRequests(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students!exit_requests_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grade_id,
        class_id,
        section_id
      ),
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .eq('status', 'open')
    .is('actual_return_at', null)
    .order('requested_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get overdue exit requests
 */
export async function getOverdueExitRequests(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()
  
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students!exit_requests_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grade_id,
        class_id,
        section_id
      ),
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .in('status', ['open', 'overdue'])
    .is('actual_return_at', null)
    .lt('expected_return_at', now)
    .order('expected_return_at')

  if (error) throw error
  return data
}

/**
 * Get exit requests for a student
 */
export async function getStudentExitRequests(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('exit_requests')
    .select(`
      *,
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('student_id', studentId)
    .order('requested_at', { ascending: false })

  if (startDate) {
    query = query.gte('requested_at', startDate)
  }

  if (endDate) {
    query = query.lte('requested_at', endDate)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

/**
 * Get exit request by ID
 */
export async function getExitRequestById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students!exit_requests_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grade_id,
        class_id,
        section_id
      ),
      exit_destinations (
        id,
        name_en,
        name_ar,
        icon,
        color
      )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * Get exit statistics
 */
export async function getExitStatistics(
  schoolId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('exit_requests')
    .select('*')
    .eq('school_id', schoolId)

  if (startDate) {
    query = query.gte('requested_at', startDate)
  }

  if (endDate) {
    query = query.lte('requested_at', endDate)
  }

  const { data, error } = await query

  if (error) throw error

  const requests = data as any[]
  const total = requests.length
  const pending = requests.filter((r: any) => r.status === 'open').length
  const approved = pending
  const returned = requests.filter((r: any) => r.status === 'returned').length
  const overdue = requests.filter((r: any) => r.status === 'overdue').length
  const cancelled = requests.filter((r: any) => r.status === 'cancelled').length

  // Calculate average duration
  const completedRequests = requests.filter((r: any) => r.actual_return_at)
  const avgDuration = completedRequests.length > 0
    ? completedRequests.reduce((sum: number, r: any) => {
        const requested = new Date(String(r.requested_at)).getTime()
        const returned = new Date(r.actual_return_at!).getTime()
        return sum + (returned - requested)
      }, 0) / completedRequests.length / 60000 // Convert to minutes
    : 0

  return {
    total,
    pending,
    approved,
    returned,
    overdue,
    cancelled,
    averageDurationMinutes: Math.round(avgDuration),
  }
}

/**
 * Get exit destinations
 */
export async function getExitDestinations(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('exit_destinations')
    .select('*')
    .eq('school_id', effectiveSchoolId)
    .eq('is_active', true)
    .order('name_en')

  if (error) throw error
  return data
}

/**
 * Get popular exit destinations (most used)
 */
export async function getPopularExitDestinations(
  schoolId: string,
  limit: number = 5
) {
  const supabase = await createClient()

  // Get all exit requests
  const { data: requests, error: requestsError } = await supabase
    .from('exit_requests')
    .select('destination_id')
    .eq('school_id', schoolId)

  if (requestsError) throw requestsError

  // Count by destination
  const exitRequests = requests as any[]
  const counts = exitRequests.reduce((acc: any, r: any) => {
    acc[String(r.destination_id)] = (acc[String(r.destination_id)] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Get top destinations
  const topDestinationIds = Object.entries(counts)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, limit)
    .map(([id]) => id)

  // Fetch destination details
  const { data: destinations, error: destinationsError } = await supabase
    .from('exit_destinations')
    .select('*')
    .in('id', topDestinationIds)

  if (destinationsError) throw destinationsError

  return (destinations as any[]).map((d: any) => ({
    ...d,
    usage_count: Number(counts[String(d.id)] ?? 0),
  }))
}

