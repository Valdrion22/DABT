/**
 * Session Manager
 * Manages scanner session state and persistence
 */

import { ScannerParams, ScanSession, ScannedStudent } from './types';
import { generateSessionId } from './url-params';

export async function initializeSession(
  params: ScannerParams,
  teacherId: string
): Promise<ScanSession> {
  const _sessionId = params.sessionId || generateSessionId();

  const session: ScanSession = {
    sessionId: _sessionId,
    scheduleId: params.scheduleId,
    classId: params.classId,
    teacherId,
    mode: params.mode,
    startedAt: new Date(),
    scannedStudents: [],
    totalExpected: 0,
    sessionComplete: false,
  };

  // TODO: Load roster if classId provided
  // TODO: Check for interrupted session in IndexedDB
  // TODO: Log session_start event

  return session;
}

export function addScanToSession(
  session: ScanSession,
  scan: ScannedStudent
): ScanSession {
  return {
    ...session,
    scannedStudents: [...session.scannedStudents, scan],
  };
}

export function updateScanStatus(
  session: ScanSession,
  studentId: string,
  status: string
): ScanSession {
  return {
    ...session,
    scannedStudents: session.scannedStudents.map((scan) =>
      scan.studentId === studentId
        ? { ...scan, status: status as any }
        : scan
    ),
  };
}

export function completeSession(session: ScanSession): ScanSession {
  return {
    ...session,
    sessionComplete: true,
    endedAt: new Date(),
  };
}

export async function saveSessionToIndexedDB(session: ScanSession): Promise<void> {
  // TODO: Implement IndexedDB save
}

export async function resumeSessionFromIndexedDB(
  sessionId: string
): Promise<ScanSession | null> {
  // TODO: Implement IndexedDB resume
  return null;
}
