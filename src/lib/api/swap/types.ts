/**
 * Lesson Swap Domain Types
 * Clean type definitions for lesson swap functionality
 */

export interface Teacher {
  id: number;
  name: string;
}

export interface Schedule {
  id: number;
  period_number: number;
  start_time: string;
  end_time: string;
  subject: string;
  room: string;
  class_name: string;
}

export interface ScheduleFilters {
  teacherId: number;
  dayOfWeek?: number;
  excludeTeacherId?: number;
}
