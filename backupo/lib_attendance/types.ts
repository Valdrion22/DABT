// Attendance Session Types

export type AttendanceStatus = 'present' | 'late';

export type SessionStatus = 'active' | 'closed' | 'syncing' | 'sync_failed';

export interface AttendanceSession {
  // Local session ID (temp UUID until synced)
  sessionId: string;
  
  // Context
  grade: string;
  section: string;
  periodNumber: number;
  subject?: string;
  room?: string;
  teacherId: string;
  schoolId: string;
  
  // Timing
  startTime: Date;
  endTime?: Date;
  
  // Status
  status: SessionStatus;
  
  // Scanned students buffer
  scannedStudents: ScannedStudent[];
  
  // Sync tracking
  syncedAt?: Date;
  syncAttempts: number;
  lastSyncError?: string;
}

export interface ScannedStudent {
  studentId: string;
  scannedAt: Date;
  computedStatus: AttendanceStatus;
  source: 'scan' | 'manual';
  synced: boolean;
  
  // Student info (cached for offline)
  studentName?: string;
  studentGrade?: string;
  studentSection?: string;
}

export interface AttendanceConfig {
  // Late threshold in minutes
  lateThresholdMinutes: number;
  
  // Critical late threshold (near end of class)
  criticalLateMinutes: number;
  
  // Auto-close session after class ends
  autoCloseAfterMinutes: number;
  
  // Sync settings
  autoSyncEnabled: boolean;
  syncIntervalSeconds: number;
}

export interface BatchSubmitPayload {
  session: {
    sessionId: string;
    grade: string;
    section: string;
    periodNumber: number;
    subject?: string;
    room?: string;
    teacherId: string;
    schoolId: string;
    startTime: string;
    endTime?: string;
  };
  scannedStudents: {
    studentId: string;
    scannedAt: string;
    computedStatus: AttendanceStatus;
  }[];
}

export interface BatchSubmitResponse {
  success: boolean;
  sessionId: string;
  recordsCreated: number;
  errors?: string[];
}
