import { createClient } from '@/lib/supabase/client';

export async function fetchDailySummaries(schoolId: string, date: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('attendance_daily_summary')
    .select(`
      *,
      students (
        id,
        full_name_ar,
        full_name_en,
        grade,
        section,
        student_id_number
      )
    `)
    .eq('school_id', schoolId)
    .eq('attendance_date', date)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function fetchLateConversions(schoolId: string) {
  const supabase = createClient();
  // Get school late policy
  const threshold = 5;

  // For this mock/demo we'll get students who have been late at least once
  // In a real scenario we'd query a cumulative sum or similar
  const { data, error } = await supabase
    .from('attendance_daily_summary')
    .select(`
      student_id,
      status,
      late_periods,
      students (
        id,
        full_name_ar,
        full_name_en,
        grade,
        section
      )
    `)
    .eq('school_id', schoolId)
    .eq('status', 'late')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return { data, threshold };
}

export async function fetchAuditTrail(schoolId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select(`
      *,
      profiles!audit_logs_actor_profile_id_fkey (
        email,
        full_name_ar,
        full_name_en
      )
    `)
    .eq('school_id', schoolId)
    .eq('entity_table', 'attendance_records')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data;
}

export async function fetchUnexcusedAbsences(schoolId: string, date: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('attendance_daily_summary')
    .select(`
      *,
      students (
        id,
        full_name_ar,
        full_name_en,
        grade,
        section,
        guardian_phone
      )
    `)
    .eq('school_id', schoolId)
    .eq('attendance_date', date)
    .eq('status', 'absent')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data;
}
