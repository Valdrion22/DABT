/**
 * Reusable Query Functions for Students
 * Real schema: id, school_id, student_number, full_name_ar, full_name_en,
 *   grade_id, class_id, section_id, guardian_name, guardian_phone, is_active.
 * No: student_id_number, grade, section, photo_url, risk_score, is_deleted, person_id.
 */

import { createClient } from '@/lib/supabase/server'

export interface Student {
  id: string
  school_id: string
  student_number: string
  full_name_en: string
  full_name_ar: string
  gender?: 'male' | 'female'
  grade_id: string | null
  class_id: string | null
  section_id: string | null
  guardian_name: string | null
  guardian_phone: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

/**
 * Get all active students for a school
 */
export async function getStudents(schoolId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .order('full_name_ar')

  if (error) throw error
  return data as Student[]
}

/**
 * Get students by class/section (uuid based now).
 */
export async function getStudentsByClass(
  schoolId: string,
  classId: string,
  sectionId: string
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('class_id', classId)
    .eq('section_id', sectionId)
    .eq('is_active', true)
    .order('full_name_ar')

  if (error) throw error
  return data as Student[]
}

/**
 * Get student by ID (uuid).
 */
export async function getStudentById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data as Student | null
}

/**
 * Get student by student_number (was student_id_number)
 */
export async function getStudentByStudentNumber(studentNumber: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('student_number', studentNumber)
    .maybeSingle()

  if (error) throw error
  return data as Student | null
}

// Backwards-compat alias for existing imports
export const getStudentByStudentIdNumber = getStudentByStudentNumber

/**
 * Search students by name or student_number
 */
export async function searchStudents(schoolId: string, query: string) {
  const supabase = await createClient()

  // Sanitize for PostgREST .or filter (commas/parens break the filter syntax)
  const sanitized = String(query).replace(/[,()]/g, ' ').trim()
  if (!sanitized) return [] as Student[]

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .or(`full_name_ar.ilike.%${sanitized}%,full_name_en.ilike.%${sanitized}%,student_number.ilike.%${sanitized}%`)
    .order('full_name_ar')
    .limit(50)

  if (error) throw error
  return data as Student[]
}

/**
 * Get students with attendance data for today.
 * TODO: scan_events / scanner_location table may not exist; using attendance_records.
 */
export async function getStudentsWithTodayAttendance(
  schoolId: string,
  classId?: string,
  sectionId?: string
) {
  const supabase = await createClient()

  let q = supabase
    .from('students')
    .select(`
      *,
      attendance_records!inner(
        id,
        marked_at,
        status
      )
    `)
    .eq('school_id', schoolId)
    .eq('is_active', true)

  const today = new Date().toISOString().split('T')[0]
  q = q.gte('attendance_records.marked_at', `${today}T00:00:00`)
       .lte('attendance_records.marked_at', `${today}T23:59:59`)

  if (classId) q = q.eq('class_id', classId)
  if (sectionId) q = q.eq('section_id', sectionId)

  const { data, error } = await q.order('full_name_ar')
  if (error) throw error
  return data
}

/**
 * Get high-risk students.
 * TODO: schema has no risk_score column. Returning empty list as a safe stub.
 */
export async function getHighRiskStudents(_schoolId: string, _threshold: number = 0.7) {
  return [] as Student[]
}

/**
 * Get current user's school ID
 */
export async function getCurrentUserSchoolId(): Promise<string> {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  const { data: userData, error } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .maybeSingle()

  if (error || !(userData as any)?.school_id) {
    throw new Error('No school ID found')
  }

  return (userData as any).school_id as string
}
