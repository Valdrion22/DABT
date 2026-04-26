import { createClient } from '@/lib/supabase/client';

export interface Student {
  id: number;
  person_id: number;
  school_id: string;
  full_name_ar: string;
  full_name_en: string | null;
  grade: number;
  section: string;
  attendance_status?: 'present' | 'absent' | 'late' | null;
  risk_score?: number | null;
  card_type?: string | null;
}

interface AttendanceMetricsResponse {
  last_7_days: boolean[];
  absence_count: number;
  late_count: number;
  attendance_rate: number;
}

interface TeacherRecord {
  id: string;
  full_name_ar: string | null;
  full_name_en: string | null;
  subjects?: string[] | null;
  role?: string | null;
}

export const apiService = {
  async getStudentAttendanceMetrics(studentId: number, _days = 7): Promise<AttendanceMetricsResponse> {
    const supabase = createClient() as any;
    const { data, error } = await supabase
      .from('attendance_logs')
      .select('status')
      .eq('student_id', studentId)
      .order('scanned_at', { ascending: false })
      .limit(7);

    if (error) throw error;

    const rows: Array<{ status?: string }> = Array.isArray(data) ? data : [];
    const last7 = rows.map((row) => row.status !== 'absent').slice(0, 7);
    const padded = [...last7, ...Array(Math.max(0, 7 - last7.length)).fill(true)];
    const absenceCount = rows.filter((row) => row.status === 'absent').length;
    const lateCount = rows.filter((row) => row.status === 'late').length;
    const attendanceRate = padded.filter(Boolean).length / 7;

    return {
      last_7_days: padded,
      absence_count: absenceCount,
      late_count: lateCount,
      attendance_rate: attendanceRate,
    };
  },

  async getTeachers(schoolId: string): Promise<TeacherRecord[]> {
    const supabase = createClient() as any;
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name_ar, full_name_en, role')
      .eq('school_id', schoolId)
      .in('role', ['teacher', 'principal', 'vice_principal', 'assistant_principal']);

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },
};
