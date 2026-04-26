import { createClient } from '@/lib/supabase/client';

export async function fetchDailySummaries(schoolId: string, date: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('daily_attendance_summary')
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
    .eq('date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function fetchLateConversions(schoolId: string) {
  const supabase = createClient();
  // Get school late policy
  const { data: policy } = await supabase
    .from('late_policy')
    .select('late_count_threshold')
    .eq('school_id', schoolId)
    .single();

  const threshold = policy?.late_count_threshold || 5;

  // For this mock/demo we'll get students who have been late at least once
  // In a real scenario we'd query a cumulative sum or similar
  const { data, error } = await supabase
    .from('daily_attendance_summary')
    .select(`
      student_id,
      computed_status,
      late_count_today,
      students (
        id,
        full_name_ar,
        full_name_en,
        grade,
        section
      )
    `)
    .eq('school_id', schoolId)
    .eq('computed_status', 'late')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return { data, threshold };
}

export async function fetchAuditTrail(schoolId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('attendance_audit_log')
    .select(`
      *,
      students (
        full_name_ar,
        full_name_en
      ),
      auth_users:changed_by_user_id (
        email
      )
    `)
    .eq('school_id', schoolId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data;
}

export async function fetchUnexcusedAbsences(schoolId: string, date: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('daily_attendance_summary')
    .select(`
      *,
      students (
        id,
        full_name_ar,
        full_name_en,
        grade,
        section,
        parent_phone,
        parent_email
      )
    `)
    .eq('school_id', schoolId)
    .eq('date', date)
    .eq('computed_status', 'absent')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}