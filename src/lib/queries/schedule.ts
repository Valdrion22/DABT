/**
 * Reusable Query Functions for Schedule Management
 * Real schema:
 *   periods: id, school_id, day_template_id, period_number, name, starts_at, ends_at
 *   teacher_schedules: teacher_profile_id, class_id, section_id, period_id, day_of_week, is_active
 */

import { createClient } from '@/lib/supabase/server'

export interface PeriodRow {
  id: string
  school_id: string
  day_template_id: string | null
  period_number: number
  name: string
  starts_at: string
  ends_at: string
}

export interface TeacherScheduleRow {
  id: string
  school_id: string
  teacher_profile_id: string
  class_id: string
  section_id: string
  period_id: string
  academic_year_id: string | null
  day_of_week: number
  is_active: boolean
}

/**
 * Get periods for a school (the closest analog of legacy schedule_templates).
 */
export async function getScheduleTemplates(schoolId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('periods')
    .select('*')
    .eq('school_id', schoolId)
    .order('period_number')

  if (error) throw error
  return data as PeriodRow[]
}

/**
 * Get periods scoped to a day template.
 * NOTE: periods are linked to a day_template_id, not directly to day_of_week.
 * Callers expecting weekday filtering should resolve the template first.
 */
export async function getDaySchedule(schoolId: string, dayTemplateId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('periods')
    .select('*')
    .eq('school_id', schoolId)
    .eq('day_template_id', dayTemplateId)
    .order('period_number')

  if (error) throw error
  return data as PeriodRow[]
}

/**
 * Get a teacher's schedule rows.
 * `teacherProfileId` MUST be the profiles.id (not auth user id).
 */
export async function getTeacherClassSessions(teacherProfileId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('teacher_schedules')
    .select('*')
    .eq('teacher_profile_id', teacherProfileId)
    .eq('is_active', true)
    .order('day_of_week')

  if (error) throw error
  return data as TeacherScheduleRow[]
}

/**
 * Get teacher's schedule for today, joined with periods for time bounds.
 */
export async function getTeacherTodaySchedule(teacherProfileId: string) {
  const supabase = await createClient()
  const today = new Date().getDay()

  const { data, error } = await supabase
    .from('teacher_schedules')
    .select(`
      *,
      periods (
        period_number,
        name,
        starts_at,
        ends_at
      )
    `)
    .eq('teacher_profile_id', teacherProfileId)
    .eq('day_of_week', today)
    .eq('is_active', true)

  if (error) throw error
  return data
}

/**
 * Get the period currently in progress for a school.
 * TODO: schema does not link periods to day_of_week directly; we filter by time only.
 * Callers needing weekday-specific resolution should join via day_templates.
 */
export async function getCurrentPeriod(schoolId: string) {
  const supabase = await createClient()
  const now = new Date()
  const currentTime = now.toTimeString().slice(0, 8) // HH:MM:SS

  const { data, error } = await supabase
    .from('periods')
    .select('*')
    .eq('school_id', schoolId)
    .lte('starts_at', currentTime)
    .gte('ends_at', currentTime)
    .maybeSingle()

  if (error) throw error
  return data as PeriodRow | null
}
