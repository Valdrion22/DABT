/**
 * Reusable Query Functions for Schedule Management
 * Complex queries for schedule templates and class sessions
 */

import { createClient } from '@/lib/supabase/server'

export interface ScheduleTemplate {
  id: number
  school_id: string
  template_name: string
  is_default: boolean
  period_number: number
  period_name: string
  period_type: 'class' | 'break' | 'assembly' | 'lunch' | 'prayer'
  start_time: string
  end_time: string
  duration_minutes: number
  day_of_week: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ClassSession {
  id: number
  school_id: string
  teacher_id: string
  subject: string
  grade: string
  section: string
  room: string | null
  period_id: number | null
  day_of_week: number
  term: string | null
  academic_year: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

/**
 * Get schedule templates for a school
 */
export async function getScheduleTemplates(schoolId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .order('period_number')

  if (error) throw error
  return data as ScheduleTemplate[]
}

/**
 * Get schedule for a specific day
 */
export async function getDaySchedule(schoolId: string, dayOfWeek: number) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('*')
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .order('period_number')

  if (error) throw error
  return data as ScheduleTemplate[]
}

/**
 * Get teacher's class sessions
 */
export async function getTeacherClassSessions(teacherId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('class_sessions')
    .select('*')
    .eq('started_by', teacherId)
    .eq('is_active', true)
    .order('day_of_week')
    .order('period_id')

  if (error) throw error
  return data as ClassSession[]
}

/**
 * Get teacher's schedule for today
 */
export async function getTeacherTodaySchedule(teacherId: string) {
  const supabase = await createClient()
  const today = new Date().getDay() // 0 = Sunday, 6 = Saturday

  const { data, error } = await supabase
    .from('class_sessions')
    .select(`
      *,
      schedule_templates!inner(
        period_number,
        period_name,
        start_time,
        end_time,
        duration_minutes
      )
    `)
    .eq('started_by', teacherId)
    .eq('day_of_week', today)
    .eq('is_active', true)
    .order('period_id')

  if (error) throw error
  return data
}

/**
 * Get current period for a school
 */
export async function getCurrentPeriod(schoolId: string) {
  const supabase = await createClient()
  const now = new Date()
  const currentTime = now.toTimeString().slice(0, 8) // HH:MM:SS
  const dayOfWeek = now.getDay()

  const { data, error } = await supabase
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('*')
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .lte('start_time', currentTime)
    .gte('end_time', currentTime)
    .eq('is_active', true)
    .maybeSingle()

  if (error) throw error
  return data as ScheduleTemplate | null
}
