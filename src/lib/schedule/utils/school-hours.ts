/**
 * School Hours Utilities
 * Get school start/end times from schedule templates
 */

import { createClient } from '@/lib/supabase/server';

interface SchoolHours {
  startTime: string; // HH:MM:SS
  endTime: string;   // HH:MM:SS
}

/**
 * Get school hours for a specific day
 * Returns earliest start time and latest end time from schedule
 */
export async function getSchoolHours(
  schoolId: string,
  dayOfWeek: number
): Promise<SchoolHours | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('start_time, end_time')
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .order('start_time', { ascending: true });

  if (error || !data || data.length === 0) {
    return null;
  }

  // First period start time
  const startTime = data[0].start_time;

  // Last period end time (find max)
  const endTime = data.reduce((max, period) => {
    return period.end_time > max ? period.end_time : max;
  }, data[0].end_time);

  return { startTime, endTime };
}

/**
 * Check if a time is within school hours
 */
export function isWithinSchoolHours(
  time: Date,
  schoolHours: SchoolHours
): boolean {
  const timeStr = time.toTimeString().slice(0, 8); // HH:MM:SS
  return timeStr >= schoolHours.startTime && timeStr <= schoolHours.endTime;
}

/**
 * Get school end time as Date object for today
 */
export function getSchoolEndTimeToday(schoolHours: SchoolHours): Date {
  const now = new Date();
  const [hours, minutes, seconds] = schoolHours.endTime.split(':').map(Number);
  
  const endTime = new Date(now);
  endTime.setHours(hours, minutes, seconds, 0);
  
  return endTime;
}
