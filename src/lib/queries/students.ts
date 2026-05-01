/**
 * Reusable Query Functions for Students
 * Complex queries that are worth extracting for reuse
 */

import { createClient } from '@/lib/supabase/server'

export interface Student {
  id: number
  school_id: string
  student_id_number: string
  full_name_en: string
  full_name_ar: string
  gender: 'male' | 'female'
  photo_url: string | null
  grade: string
  section: string
  risk_score: number
  risk_explanation_ar: string | null
  risk_last_calculated_at: string | null
  last_scan_at: string | null
  current_status: 'in-class' | 'on-exit' | 'absent' | 'unknown'
  parent_name: string | null
  parent_phone: string | null
  parent_email: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  emergency_contact_relationship: string | null
  is_active: boolean
  is_deleted: boolean
  deleted_at: string | null
  deleted_by: string | null
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string | null
}

/**
 * Get all active students for a school
 */
export async function getStudents(schoolId: string) {
  const supabase = await createClient()
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H1',location:'src/lib/queries/students.ts:getStudents',message:'Direct Supabase read path reached',data:{query:'students:list_active'},timestamp:Date.now()})}).catch(()=>{});
  // #endregion

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .order('full_name_ar')

  if (error) throw error
  return data as Student[]
}

/**
 * Get students by class
 */
export async function getStudentsByClass(
  schoolId: string,
  grade: string,
  section: string
) {
  const supabase = await createClient()
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H1',location:'src/lib/queries/students.ts:getStudentsByClass',message:'Direct Supabase class read reached',data:{query:'students:by_class',grade,section},timestamp:Date.now()})}).catch(()=>{});
  // #endregion

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('grade', grade)
    .eq('section', section)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .order('full_name_ar')

  if (error) throw error
  return data as Student[]
}

/**
 * Get student by ID
 */
export async function getStudentById(id: number) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Student
}

/**
 * Get student by student_id_number
 */
export async function getStudentByStudentIdNumber(studentIdNumber: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('student_id_number', studentIdNumber)
    .eq('is_deleted', false)
    .single()

  if (error) throw error
  return data as Student
}

/**
 * Search students by name
 */
export async function searchStudents(schoolId: string, query: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .or(`full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`)
    .order('full_name_ar')
    .limit(50)

  if (error) throw error
  return data as Student[]
}

/**
 * Get students with attendance data for today
 */
export async function getStudentsWithTodayAttendance(
  schoolId: string,
  grade?: string,
  section?: string
) {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  let studentsQuery = supabase
    .from('students')
    .select(`
      *,
      scan_events!inner(
        id,
        timestamp,
        scanner_location
      )
    `)
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .gte('scan_events.timestamp', `${today}T00:00:00`)
    .lte('scan_events.timestamp', `${today}T23:59:59`)

  if (grade) {
    studentsQuery = studentsQuery.eq('grade', grade)
  }

  if (section) {
    studentsQuery = studentsQuery.eq('section', section)
  }

  const { data, error } = await studentsQuery.order('full_name_ar')

  if (error) throw error
  return data
}

/**
 * Get high-risk students
 */
export async function getHighRiskStudents(schoolId: string, threshold: number = 0.7) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .gte('risk_score', threshold)
    .order('risk_score', { ascending: false })

  if (error) throw error
  return data as Student[]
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
    .from('users')
    .select('school_id')
    .eq('id', user.id)
    .single()

  if (error || !(userData as any)?.school_id) {
    throw new Error('No school ID found')
  }

  const userInfo = userData as any
  return userInfo.school_id as string
}
