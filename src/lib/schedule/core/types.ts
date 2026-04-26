/**
 * Schedule System - Core Types
 * Type definitions for the schedule domain
 */

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type ClassStatus = 'past' | 'current' | 'upcoming';
export type PeriodType = 'regular' | 'break' | 'lunch' | 'assembly';

export interface TimeRange {
  start: string; // HH:MM:SS
  end: string;   // HH:MM:SS
}

export interface SchedulePeriod {
  id: number;
  number: number;
  name: string;
  time: TimeRange;
  type: PeriodType;
}

export interface ClassSession {
  id: number;
  period: SchedulePeriod;
  subject: string;
  grade: string;
  section: string;
  room: string | null;
  teacherId: string;
  dayOfWeek: DayOfWeek;
  isActive: boolean;
}

export interface AttendanceSnapshot {
  sessionId: string;
  present: number;
  absent: number;
  late: number;
  total: number;
  takenAt: Date;
}

export interface ScheduleClass {
  session: ClassSession;
  status: ClassStatus;
  attendance: AttendanceSnapshot | null;
  progress: number; // 0-100
  totalStudents?: number; // Total enrolled students in this class
}

export interface DailySchedule {
  date: Date;
  dayOfWeek: DayOfWeek;
  classes: ScheduleClass[];
  stats: {
    total: number;
    completed: number;
    current: number;
    upcoming: number;
    attendanceTaken: number;
  };
}
