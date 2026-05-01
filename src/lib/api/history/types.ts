/**
 * History Domain Types
 * Clean type definitions for history-related data structures
 */

export type EventType = 'attendance' | 'exit' | 'behavior' | 'transfer' | 'notification' | 'late';
export type EventStatus = 'completed' | 'pending' | 'alert' | 'resolved';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'no-card';

export interface HistoryEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  title: string;
  subtitle?: string;
  metadata: Record<string, any>;
  status?: EventStatus;
}

export interface StudentStatus {
  id: string;
  name: string;
  studentId: string;
  status: AttendanceStatus;
  arrivalTime?: string;
  classification?: string;
  witnesses?: string[];
  notificationSent?: boolean;
  notificationStatus?: string;
}

export interface AttendanceEdit {
  timestamp: string;
  editor: string;
  change: string;
  reason?: string;
}

export interface ScanDetails {
  totalScans: number;
  scanDuration: string;
  scanMethod: string;
  deviceUsed: string;
  scanQuality: string;
}

export interface AttendanceDetail {
  id: string;
  date: string;
  time: string;
  period: number;
  subject: string;
  class: string;
  location: string;
  method: string;
  duration: number;
  teacher: {
    name: string;
    id: string;
  };
  students: StudentStatus[];
  edits: AttendanceEdit[];
  scanDetails: ScanDetails;
  behaviorEvents?: any[];
  exitEvents?: any[];
}

export interface HistoryFilters {
  teacherId?: string | number;
  schoolId?: string | number;
  dateRange?: 'today' | 'week' | 'month' | 'custom';
  startDate?: string;
  endDate?: string;
  eventType?: string;
  classId?: string | number;
}
