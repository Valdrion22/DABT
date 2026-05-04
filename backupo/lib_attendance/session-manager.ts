import { v4 as uuidv4 } from 'uuid';
import { AttendanceSession, ScannedStudent, AttendanceStatus } from './types';
import { calculateAttendanceStatus } from './status-calculator';

/**
 * Session Manager - handles session lifecycle in memory
 */
export class AttendanceSessionManager {
  private currentSession: AttendanceSession | null = null;

  /**
   * Start new attendance session
   */
  startSession(params: {
    grade: string;
    section: string;
    periodNumber: number;
    subject?: string;
    room?: string;
    teacherId: string;
    schoolId: string;
  }): AttendanceSession {
    if (this.currentSession && this.currentSession.status === 'active') {
      throw new Error('Session already active. Close current session first.');
    }

    this.currentSession = {
      sessionId: uuidv4(),
      grade: params.grade,
      section: params.section,
      periodNumber: params.periodNumber,
      subject: params.subject,
      room: params.room,
      teacherId: params.teacherId,
      schoolId: params.schoolId,
      startTime: new Date(),
      status: 'active',
      scannedStudents: [],
      syncAttempts: 0,
    };

    return this.currentSession;
  }

  /**
   * Get current active session
   */
  getSession(): AttendanceSession | null {
    return this.currentSession;
  }

  /**
   * Add scanned student to session
   */
  addScan(params: {
    studentId: string;
    studentName?: string;
    studentGrade?: string;
    studentSection?: string;
    classStartTime: Date;
  }): ScannedStudent {
    if (!this.currentSession || this.currentSession.status !== 'active') {
      throw new Error('No active session');
    }

    // Check duplicate
    const existing = this.currentSession.scannedStudents.find(
      (s) => s.studentId === params.studentId
    );
    if (existing) {
      throw new Error('Student already scanned');
    }

    const scanTime = new Date();
    const computedStatus = calculateAttendanceStatus(
      params.classStartTime,
      scanTime
    );

    const scannedStudent: ScannedStudent = {
      studentId: params.studentId,
      scannedAt: scanTime,
      computedStatus,
      source: 'scan',
      synced: false,
      studentName: params.studentName,
      studentGrade: params.studentGrade,
      studentSection: params.studentSection,
    };

    this.currentSession.scannedStudents.push(scannedStudent);

    return scannedStudent;
  }

  /**
   * Mark session as syncing
   */
  markSyncing(): void {
    if (!this.currentSession) return;
    this.currentSession.status = 'syncing';
  }

  /**
   * Mark session as synced
   */
  markSynced(): void {
    if (!this.currentSession) return;
    this.currentSession.status = 'active';
    this.currentSession.syncedAt = new Date();
    this.currentSession.scannedStudents.forEach((s) => (s.synced = true));
  }

  /**
   * Mark session sync failed
   */
  markSyncFailed(error: string): void {
    if (!this.currentSession) return;
    this.currentSession.status = 'sync_failed';
    this.currentSession.lastSyncError = error;
    this.currentSession.syncAttempts += 1;
  }

  /**
   * Close session
   */
  closeSession(): AttendanceSession | null {
    if (!this.currentSession) return null;

    this.currentSession.endTime = new Date();
    this.currentSession.status = 'closed';

    const closedSession = this.currentSession;
    this.currentSession = null;

    return closedSession;
  }

  /**
   * Get unsynced students count
   */
  getUnsyncedCount(): number {
    if (!this.currentSession) return 0;
    return this.currentSession.scannedStudents.filter((s) => !s.synced).length;
  }

  /**
   * Clear session (for testing/reset)
   */
  clearSession(): void {
    this.currentSession = null;
  }
}

// Singleton instance
export const sessionManager = new AttendanceSessionManager();
