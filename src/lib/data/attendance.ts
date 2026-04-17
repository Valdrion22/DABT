/**
 * Attendance Data Layer
 * React Query hooks for attendance operations
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';

/**
 * Get today's attendance summary
 */
export function useTodayAttendance() {
  return useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
      const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();
      
      // Get total students
      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('is_active', true);
      
      // Get today's logs
      const { data: logs } = await supabase
        .from('attendance_logs')
        .select('status')
        .eq('school_id', schoolId)
        .gte('scanned_at', startOfDay)
        .lte('scanned_at', endOfDay);
      
      const byStatus = (logs || []).reduce((acc: any, log: any) => {
        acc[log.status] = (acc[log.status] || 0) + 1;
        return acc;
      }, {});
      
      const present = byStatus.present || 0;
      const late = byStatus.late || 0;
      const excused = byStatus.excused || 0;
      const absent = (totalStudents || 0) - present - late - excused;
      
      return {
        totalStudents: totalStudents || 0,
        present,
        absent: Math.max(0, absent),
        late,
        excused,
        attendanceRate: totalStudents ? Math.round((present / totalStudents) * 100) : 0,
      };
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Get attendance logs with filters
 */
export function useAttendanceLogs(filters?: {
  sessionId?: string;
  studentId?: number;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ['attendance', 'logs', filters],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      let query = supabase
        .from('attendance_logs')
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
        .eq('school_id', schoolId);
      
      if (filters?.sessionId) query = query.eq('session_id', filters.sessionId);
      if (filters?.studentId) query = query.eq('student_id', filters.studentId);
      if (filters?.startDate) query = query.gte('scanned_at', filters.startDate);
      if (filters?.endDate) query = query.lte('scanned_at', filters.endDate);
      
      const { data, error } = await query.order('scanned_at', { ascending: false });
      if (error) throw error;
      
      return data;
    },
    staleTime: 30000,
  });
}

/**
 * Get student attendance history
 */
export function useStudentAttendance(studentId: number, days: number = 30) {
  return useQuery({
    queryKey: ['attendance', 'student', studentId, days],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      
      const { data, error } = await supabase
        .from('attendance_logs')
        .select(`
          *,
          scan_sessions (
            session_name,
            subject,
            period_number
          )
        `)
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .gte('scanned_at', startDate.toISOString())
        .order('scanned_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
    staleTime: 60000,
  });
}
