/**
 * Schedule Service
 * Handles schedule queries for lesson swaps
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { Schedule } from './types';

export async function getTeacherSchedule(teacherId: number): Promise<Schedule[]> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('class_sessions')
      .select(`
        id,
        period_number,
        start_time,
        end_time,
        subject,
        room,
        classes!inner(
          name
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('is_active', true)
      .order('period_number');

    if (error) throw error;

    return (data || []).map((session: any) => ({
      id: session.id,
      period_number: session.period_number,
      start_time: session.start_time,
      end_time: session.end_time,
      subject: session.subject || 'Unknown Subject',
      room: session.room || 'N/A',
      class_name: session.classes?.name || 'Unknown Class'
    }));
  } catch (error) {
    console.error('Error fetching teacher schedule:', error);
    return [];
  }
}

export async function getTeacherScheduleForDay(
  teacherId: number,
  dayOfWeek: number
): Promise<Schedule[]> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('class_sessions')
      .select(`
        id,
        period_number,
        start_time,
        end_time,
        subject,
        room,
        classes!inner(
          name
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', dayOfWeek)
      .eq('is_active', true)
      .order('period_number');

    if (error) throw error;

    return (data || []).map((session: any) => ({
      id: session.id,
      period_number: session.period_number,
      start_time: session.start_time,
      end_time: session.end_time,
      subject: session.subject || 'Unknown Subject',
      room: session.room || 'N/A',
      class_name: session.classes?.name || 'Unknown Class'
    }));
  } catch (error) {
    console.error('Error fetching teacher schedule for day:', error);
    return [];
  }
}
