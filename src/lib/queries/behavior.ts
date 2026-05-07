/**
 * Reusable Query Functions for Behavior
 * Server-side queries for behavior incident data
 */

import { createClient } from '@/lib/supabase/server'
import { getCurrentUserSchoolId } from './students'

export interface BehaviorIncident {
  id: string
  school_id: string
  student_id: number
  created_by: string
  type: 'positive' | 'negative'
  incident_type: string
  category: string | null
  description: string
  description_ar: string | null
  location: string | null
  period_number: number | null
  subject: string | null
  witnesses: string[] | null
  incident_time: string
  severity_level: 'level_1' | 'level_2' | 'level_3'
  resolution_status: 'pending' | 'in_progress' | 'resolved' | 'escalated'
  resolution_notes: string | null
  resolved_by: string | null
  resolved_at: string | null
  parent_notified: boolean
  parent_notified_at: string | null
  notification_method: string | null
  created_at: string
  updated_at: string
}

/**
 * Get recent behavior incidents for a school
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
      students!behavior_incidents_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        photo_url,
        grade,
        section
      ),
      users!behavior_incidents_created_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .order('incident_time', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Get behavior incidents for a specific student
 */
export async function getStudentBehaviorIncidents(
  studentId: number,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('behavior_records')
    .select(`
      *,
      users!behavior_incidents_created_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('student_id', studentId)
    .order('incident_time', { ascending: false })

  if (startDate) {
    query = query.gte('incident_time', startDate)
  }

  if (endDate) {
    query = query.lte('incident_time', endDate)
  }

  const { data, error } = await query

  if (error) throw error

  return (data as any[]).map((incident: any) => ({
    id: incident.id,
    school_id: incident.school_id,
    student_id: incident.student_id,
    teacher_id: incident.created_by,
    violation_type: incident.incident_type,
    violation_category: incident.category,
    custom_violation: incident.description,
    details: incident.description,
    period_number: incident.period_number,
    subject: incident.subject,
    class_id: null,
    room: incident.location,
    timestamp: incident.incident_time,
    severity_level: incident.severity_level,
    action_taken: incident.resolution_notes || '',
    status: incident.resolution_status || 'pending',
    parent_notified: incident.parent_notified,
    created_at: incident.created_at,
    updated_at: incident.updated_at,
  }))
}

/**
 * Get behavior incident by ID
 */
export async function getBehaviorIncidentById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_incidents_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        photo_url,
        grade,
        section
      ),
      users!behavior_incidents_created_by_fkey (
        id,
        full_name_en,
        full_name_ar
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

/**
 * Get behavior statistics for a student
 */
export async function getStudentBehaviorStats(
  studentId: number,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('behavior_records')
    .select('*')
    .eq('student_id', studentId)

  if (startDate) {
    query = query.gte('incident_time', startDate)
  }

  if (endDate) {
    query = query.lte('incident_time', endDate)
  }

  const { data, error } = await query

  if (error) throw error

  const incidents = data as any[]
  const total = incidents.length
  const positive = incidents.filter((i: any) => i.type === 'positive').length
  const negative = incidents.filter((i: any) => i.type === 'negative').length
  const level1 = incidents.filter((i: any) => i.severity_level === 'level_1').length
  const level2 = incidents.filter((i: any) => i.severity_level === 'level_2').length
  const level3 = incidents.filter((i: any) => i.severity_level === 'level_3').length
  const pending = incidents.filter((i: any) => i.resolution_status === 'pending').length
  const resolved = incidents.filter((i: any) => i.resolution_status === 'resolved').length

  return {
    total,
    positive,
    negative,
    level1,
    level2,
    level3,
    pending,
    resolved,
    parentNotified: incidents.filter((i: any) => i.parent_notified).length,
  }
}

/**
 * Get behavior incidents by type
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
      students!behavior_incidents_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        photo_url
      )
    `)
    .eq('school_id', schoolId)
    .eq('type', type)
    .order('incident_time', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Get pending behavior incidents (unresolved)
 */
export async function getPendingBehaviorIncidents(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_incidents_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        photo_url,
        grade,
        section
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .eq('resolution_status', 'pending')
    .order('incident_time', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Get behavior incidents requiring parent notification
 */
export async function getIncidentsRequiringNotification(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()

  const { data, error } = await supabase
    .from('behavior_records')
    .select(`
      *,
      students!behavior_incidents_student_id_fkey (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        parent_phone,
        parent_email
      )
    `)
    .eq('school_id', effectiveSchoolId)
    .eq('parent_notified', false)
    .in('severity_level', ['level_2', 'level_3'])
    .order('incident_time', { ascending: false })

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
    .select('incident_time, type, severity_level')
    .eq('school_id', schoolId)
    .gte('incident_time', startDate.toISOString())
    .order('incident_time')

  if (error) throw error

  // Group by date
  const incidents = data as any[]
  const trends = incidents.reduce((acc: any, incident: any) => {
    const date = incident.incident_time.split('T')[0]
    if (!acc[date]) {
      acc[date] = { date, positive: 0, negative: 0, total: 0 }
    }
    acc[date].total++
    if (incident.type === 'positive') {
      acc[date].positive++
    } else {
      acc[date].negative++
    }
    return acc
  }, {} as Record<string, { date: string; positive: number; negative: number; total: number }>)

  return Object.values(trends)
}

