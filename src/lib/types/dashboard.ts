/**
 * Dashboard type definitions
 * Provides type safety for all dashboard-related data structures
 */

import type { LucideIcon } from 'lucide-react';

/**
 * Quick action link in the dashboard
 */
export interface QuickLink {
  /** Display title for the link */
  title: string;
  /** Lucide icon component */
  icon: LucideIcon;
  /** Optional navigation href */
  href?: string;
  /** Optional click handler */
  onClick?: () => void;
}

/**
 * Key Performance Indicator card data
 */
export interface KPI {
  /** KPI title/label */
  title: string;
  /** Current value (formatted string) */
  value: string;
  /** Descriptive note or context */
  note: string;
  /** Visual accent color variant */
  accent: 'success' | 'primary' | 'info' | 'warning' | 'error';
  /** Optional trend indicator */
  trend?: 'up' | 'down' | 'neutral';
}

/**
 * Class schedule item
 */
export interface ScheduleItem {
  /** Unique identifier */
  id: string;
  /** Time in HH:MM format */
  time: string;
  /** Status label */
  label: 'DONE' | 'NOW' | 'NEXT' | 'UPCOMING';
  /** Class subject (Arabic) */
  subject: string;
  /** Room number/name */
  room: string;
  /** Action button text */
  action: string;
  /** Whether this is the current class */
  now: boolean;
}

/**
 * Recent activity item
 */
export interface Activity {
  /** Unique identifier */
  id: string;
  /** Student/person name */
  name: string;
  /** Time in HH:MM format */
  time: string;
  /** Activity status description */
  status: string;
}

/**
 * Alert/notification item
 */
export interface Alert {
  /** Unique identifier */
  id: string;
  /** Alert title */
  title: string;
  /** Detailed note/description */
  note: string;
  /** Severity level */
  severity: 'info' | 'warning' | 'error';
}

/**
 * Weekly chart data point
 */
export interface ChartDataPoint {
  /** Unique identifier (day name) */
  id: string;
  /** Attendance percentage value */
  value: number;
  /** Short day label (S, M, T, etc.) */
  label: string;
  /** Full day name */
  fullLabel: string;
}

/**
 * Teacher information
 */
export interface TeacherInfo {
  /** Teacher's name */
  name: string;
  /** Role/title */
  role: string;
  /** Time of day for greeting */
  greeting: 'morning' | 'afternoon' | 'evening';
}

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  /** Number of classes today */
  classesToday: number;
  /** Number of students marked present */
  studentsMarked: number;
  /** Total number of students */
  totalStudents: number;
  /** Attendance rate percentage */
  attendanceRate: number;
}

/**
 * Current class information
 */
export interface CurrentClass {
  /** Class name in Arabic */
  nameArabic: string;
  /** Start time */
  startTime: string;
  /** End time */
  endTime: string;
  /** Room number/name */
  room: string;
  /** Number of students marked */
  markedStudents: number;
  /** Total students in class */
  totalStudents: number;
}

/**
 * Weekly snapshot data
 */
export interface WeeklySnapshot {
  /** Average attendance percentage */
  attendanceAvg: number;
  /** Number of late arrivals */
  lateArrivals: number;
  /** Number of absences */
  absences: number;
  /** Daily attendance data */
  dailyData: ChartDataPoint[];
}

/**
 * Needs attention item
 */
export interface NeedsAttentionItem {
  /** Unique identifier */
  id: string;
  /** Item title */
  title: string;
  /** Description */
  description: string;
  /** Severity level */
  severity: 'info' | 'warning' | 'error';
  /** Icon component */
  icon: LucideIcon;
}

/**
 * Complete dashboard data structure
 */
export interface DashboardData {
  /** Teacher information */
  teacher: TeacherInfo;
  /** Current class (if any) */
  currentClass: CurrentClass | null;
  /** Dashboard statistics */
  stats: DashboardStats;
  /** Quick action links */
  quickLinks: QuickLink[];
  /** KPI cards */
  kpis: KPI[];
  /** Class schedule */
  schedule: ScheduleItem[];
  /** Recent activities */
  activities: Activity[];
  /** Alerts and tasks */
  alerts: Alert[];
  /** Weekly snapshot */
  weeklySnapshot: WeeklySnapshot;
  /** Items needing attention */
  needsAttention: NeedsAttentionItem[];
}
