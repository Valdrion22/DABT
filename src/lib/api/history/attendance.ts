/**
 * Attendance History Service
 * Handles attendance-related history queries
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { HistoryEvent, HistoryFilters, AttendanceDetail, StudentStatus } from './types';

export async function getAttendanceEvents(filters: HistoryFilters): Promise<HistoryEvent[]> {
  const supabase = await createClient();
  const events: HistoryEvent[] = [];

  try {
    let query = supabase
      .from('attendance_sessions')
      .select(`
        *,
        class_sessions!inner(
          period_number,
          subject,
          room,
          classes(name)
        ),
        attendance_records(
          status,
          students(id, name_ar, name_en)
        )
      `)
      .order('session_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters.teacherId) {
      query = query.eq('teacher_id', filters.teacherId);
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.eq('session_date', today);
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const session of data as any[]) {
        const records = session.attendance_records || [];
        const present = records.filter((r: any) => r.status === 'present').length;
        const absent = records.filter((r: any) => r.status === 'absent').length;
        const late = records.filter((r: any) => r.status === 'late').length;

        events.push({
          id: session.id.toString(),
          type: 'attendance',
          timestamp: new Date(session.created_at),
          title: `Attendance Log: Period ${session.class_sessions?.period_number || 'N/A'}`,
          subtitle: session.class_sessions?.subject || 'Unknown Subject',
          metadata: {
            present,
            absent,
            late,
            duration: 75,
            method: session.scan_method || 'Manual'
          },
          status: 'completed'
        });
      }
    }
  } catch (error) {
    console.error('Error fetching attendance events:', error);
  }

  return events;
}

export async function getAttendanceDetail(attendanceId: string): Promise<AttendanceDetail | null> {
  const supabase = await createClient();

  try {
    const { data: session, error: sessionError } = await supabase
      .from('attendance_sessions')
      .select(`
        *,
        class_sessions!inner(
          period_number,
          subject,
          room,
          start_time,
          end_time,
          classes(name)
        ),
        teachers!inner(
          person_id,
          people!inner(name_ar, name_en)
        )
      `)
      .eq('id', attendanceId)
      .single();

    if (sessionError) throw sessionError;
    if (!session) return null;

    const sessionData = session as any;

    const { data: records, error: recordsError } = await supabase
      .from('attendance_records')
      .select(`
        *,
        students!inner(
          id,
          student_id,
          people!inner(name_ar, name_en)
        )
      `)
      .eq('session_id', attendanceId);

    if (recordsError) throw recordsError;

    const students: StudentStatus[] = (records || []).map((record: any) => ({
      id: record.student_id.toString(),
      name: record.students?.people?.name_en || record.students?.people?.name_ar || 'Unknown',
      studentId: record.students?.student_id || 'N/A',
      status: record.status,
      arrivalTime: record.arrival_time ? new Date(record.arrival_time).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }) : undefined,
      classification: record.status === 'late' ? 'Unexcused' : record.status === 'present' ? 'On-time' : undefined,
      notificationSent: record.parent_notified || false,
      notificationStatus: record.parent_notified ? 'Notification sent' : undefined
    }));

    return {
      id: sessionData.id.toString(),
      date: new Date(sessionData.session_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: new Date(sessionData.created_at).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      period: sessionData.class_sessions?.period_number || 0,
      subject: sessionData.class_sessions?.subject || 'Unknown',
      class: sessionData.class_sessions?.classes?.name || 'Unknown',
      location: sessionData.class_sessions?.room || 'Unknown',
      method: sessionData.scan_method || 'Manual',
      duration: 75,
      teacher: {
        name: sessionData.teachers?.people?.name_en || sessionData.teachers?.people?.name_ar || 'Unknown',
        id: sessionData.teacher_id.toString()
      },
      students,
      edits: [],
      scanDetails: {
        totalScans: students.filter(s => s.status === 'present').length,
        scanDuration: '45 seconds',
        scanMethod: sessionData.scan_method || 'Manual',
        deviceUsed: 'Mobile Device',
        scanQuality: 'Excellent'
      }
    };
  } catch (error) {
    console.error('Error fetching attendance detail:', error);
    return null;
  }
}
