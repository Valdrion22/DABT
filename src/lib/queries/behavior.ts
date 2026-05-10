/**
 * Reusable Query Functions for Behavior
 * Server-side queries for behavior_records data
 *
 * Real schema columns:
 *   id, school_id, student_id, recorded_by, behavior_type (positive|negative),
 *   category, severity, title, description, occurred_at.
 * Legacy column mapping:
 *   incident_type → category, severity_level → severity, incident_time → occurred_at.
 * Schema does NOT have: resolution_status, resolution_notes, resolved_by,
 *   resolved_at, parent_notified, parent_notified_at, notification_method,
 *   period_number, subject, witnesses.
 */

import { createClient } from '@/lib/supabase/server'
import { getCurrentUserSchoolId } from './students'

export interface BehaviorIncident {
  id: string
  school_id: string
  student_id: string
  recorded_by: string
  behavior_type: 'positive' | 'negative'
  category: string | null
  severity: 'level_1' | 'level_2' | 'level_3' | null
  title: string | null
  description: string | null
  occurred_at: string
  created_at?: string
  updated_at?: string
}

const STUDENT_FIELDS = `
  id,
  full_name_en,
  full_name_ar,
  student_number,
  grade_id,
  section_id,
  class_id
`

/**
 * Get recent behavior records for a school
 */
export async function getRecentBehaviorIncidents(
  schoolId?: string,
  limit: number = 50
) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_records_student_id_fkey (${STUDENT_FIELDS}),
      profiles!behavior_records_recorded_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .order('occurred_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Get behavior records for a specific student
 */
export async function getStudentBehaviorIncidents(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('behavior_records')
    .select(`
      *,
      profiles!behavior_records_recorded_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('student_id', studentId)
    .order('occurred_at', { ascending: false })

  if (startDate) query = query.gte('occurred_at', startDate)
  if (endDate) query = query.lte('occurred_at', endDate)

  const { data, error } = await query
  if (error) throw error

  return (data as any[]).map((row: any) => ({
    id: row.id,
    school_id: row.school_id,
    student_id: row.student_id,
    teacher_id: row.recorded_by,
    violation_type: row.category,
    violation_category: row.category,
    custom_violation: row.description,
    details: row.description,
    title: row.title,
    period_number: null, // TODO: schema does not store period_number
    subject: null, // TODO: schema does not store subject
    class_id: null,
    room: null, // TODO: schema does not store location
    timestamp: row.occurred_at,
    severity_level: row.severity,
    behavior_type: row.behavior_type,
    action_taken: '',
    status: 'pending', // TODO: schema lacks resolution_status
    parent_notified: false, // TODO: schema lacks parent_notified
    created_at: row.created_at,
    updated_at: row.updated_at,
  }))
}

/**
 * Get behavior record by ID
 */
export async function getBehaviorIncidentById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_records_student_id_fkey (${STUDENT_FIELDS}),
      profiles!behavior_records_recorded_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * Get behavior statistics for a student
 */
export async function getStudentBehaviorStats(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('behavior_records')
    .select('*')
    .eq('student_id', studentId)

  if (startDate) query = query.gte('occurred_at', startDate)
  if (endDate) query = query.lte('occurred_at', endDate)

  const { data, error } = await query
  if (error) throw error

  const rows = data as any[]
  const total = rows.length
  const positive = rows.filter((r: any) => r.behavior_type === 'positive').length
  const negative = rows.filter((r: any) => r.behavior_type === 'negative').length
  const level1 = rows.filter((r: any) => r.severity === 'level_1').length
  const level2 = rows.filter((r: any) => r.severity === 'level_2').length
  const level3 = rows.filter((r: any) => r.severity === 'level_3').length

  return {
    total,
    positive,
    negative,
    level1,
    level2,
    level3,
    // TODO: schema lacks resolution_status / parent_notified - returning zero.
    pending: 0,
    resolved: 0,
    parentNotified: 0,
  }
}

/**
 * Get behavior records by type
 */
export async function getBehaviorIncidentsByType(
  schoolId: string,
  type: 'positive' | 'negative',
  limit: number = 50
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_records_student_id_fkey (${STUDENT_FIELDS})
    `)
    .eq('school_id', schoolId)
    .eq('behavior_type', type)
    .order('occurred_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Get unresolved/pending behavior records.
 * TODO: schema has no resolution_status; returning all negative records as proxy.
 */
export async function getPendingBehaviorIncidents(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_records_student_id_fkey (${STUDENT_FIELDS})
    `)
    .eq('school_id', effectiveSchoolId)
    .eq('behavior_type', 'negative')
    .order('occurred_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get behavior records requiring parent notification.
 * TODO: schema has no parent_notified; using high-severity negative as proxy.
 */
export async function getIncidentsRequiringNotification(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_records_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        guardian_phone
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .eq('behavior_type', 'negative')
    .in('severity', ['level_2', 'level_3'])
    .order('occurred_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get behavior trends for dashboard
 */
export async function getBehaviorTrends(
  schoolId: string,
  days: number = 30
) {
  const supabase = await createClient()

  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('behavior_records')
    .select('occurred_at, behavior_type, severity')
    .eq('school_id', schoolId)
    .gte('occurred_at', startDate.toISOString())
    .order('occurred_at')

  if (error) throw error

  const rows = data as any[]
  const trends = rows.reduce((acc: any, row: any) => {
    const date = String(row.occurred_at).split('T')[0]
    if (!acc[date]) {
      acc[date] = { date, positive: 0, negative: 0, total: 0 }
    }
    acc[date].total++
    if (row.behavior_type === 'positive') acc[date].positive++
    else acc[date].negative++
    return acc
  }, {} as Record<string, { date: string; positive: number; negative: number; total: number }>)

  return Object.values(trends)
}
