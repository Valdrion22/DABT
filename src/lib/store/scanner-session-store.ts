/**
 * Scanner Session Store
 * Zustand store for managing scanner session state
 * Integrates with IndexedDB for persistence
 */

import { create } from 'zustand';
import { ScanSession, ScannedStudent, Student, ScannerParams } from '@/lib/scanner/types';
import { apiService } from '@/lib/services/api.service';
import { logger } from '@/lib/utils/logger';
import { 
  saveSession, 
  loadSession, 
  deleteSession,
  checkForInterruptedSession,
} from '@/lib/scanner/session-persistence';

interface ScannerSessionStore {
  // Session state
  session: ScanSession | null;
  students: Student[];
  
  // UI state
  isStudentListOpen: boolean;
  isSummaryOpen: boolean;
  
  // Actions
  initSession: (params: ScannerParams) => Promise<void>;
  addScan: (student: ScannedStudent) => void;
  updateStudentStatus: (studentId: string, status: 'present' | 'absent' | 'late') => void;
  completeSession: () => Promise<void>;
  resumeSession: (sessionId: string) => Promise<void>;
  checkForInterrupted: () => Promise<ScanSession | null>;
  clearSession: () => void;
  
  // UI actions
  openStudentList: () => void;
  closeStudentList: () => void;
  openSummary: () => void;
  closeSummary: () => void;
}

export const useScannerSessionStore = create<ScannerSessionStore>((set, get) => ({
  // Initial state
  session: null,
  students: [],
  isStudentListOpen: false,
  isSummaryOpen: false,

  // Initialize session
  initSession: async (params: ScannerParams) => {
    // Fetch roster from real API (Supabase) instead of mock data
    // Default demo: school 1, grade 10 section 7 if no classId is provided.
    // TODO: Replace with actual school UUID from user session
    const roster = await apiService.getStudentsByClass('00000000-0000-0000-0000-000000000001', 10, '7');

    const students: Student[] = roster.map((s) => ({
      id: String(s.person_id),
      personId: s.person_id,
      schoolId: s.school_id,
      fullNameAr: s.full_name_ar,
      fullNameEn: s.full_name_en || undefined,
      grade: s.grade,
      section: s.section,
      attendanceRate: 0.95,
      recentAbsences: false,
      status: 'not_scanned' as const,
    }));

    const session: ScanSession = {
      sessionId: params.sessionId || `sess-${Date.now()}`,
      scheduleId: params.scheduleId,
      classId: params.classId,
      teacherId: params.teacherId || 'unknown',
      mode: params.mode,
      startedAt: new Date(),
      scannedStudents: [],
      totalExpected: students.length,
      sessionComplete: false,
    };

    set({ session, students });

    // Save to IndexedDB
    await saveSession(session);

    logger.info('Session initialized', { studentCount: students.length });
  },

  // Add a scan
  addScan: (scannedStudent: ScannedStudent) => {
    const { session, students } = get();
    if (!session) return;

    // Update session with new scan
    const updatedSession = {
      ...session,
      scannedStudents: [...session.scannedStudents, scannedStudent],
    };

    // Update student status - when a student is scanned, they are marked as PRESENT
    // Students who are NOT scanned remain 'not_scanned' and are considered ABSENT
    const updatedStudents = students.map((s) =>
      s.id === scannedStudent.studentId
        ? { ...s, status: scannedStudent.status as Student['status'] }
        : s
    );

    set({ session: updatedSession, students: updatedStudents });

    // Save to IndexedDB for offline persistence
    saveSession(updatedSession).catch(console.error);
  },

  // Update student status
  updateStudentStatus: (studentId: string, status: 'present' | 'absent' | 'late') => {
    const { students, session } = get();
    if (!session) return;

    // Update student in list
    const updatedStudents = students.map((s) =>
      s.id === studentId ? { ...s, status } : s
    );

    // Update or add scan in session
    const existingScanIndex = session.scannedStudents.findIndex(
      (scan) => scan.studentId === studentId
    );

    const updatedScans = [...session.scannedStudents];
    
    if (existingScanIndex >= 0) {
      // Update existing scan
      updatedScans[existingScanIndex] = {
        ...updatedScans[existingScanIndex],
        status,
        scanTime: new Date(),
      };
    } else {
      // Add new scan
      updatedScans.push({
        studentId,
        scanTime: new Date(),
        status,
        scanMethod: 'manual',
      });
    }

    const updatedSession = {
      ...session,
      scannedStudents: updatedScans,
    };

    set({ students: updatedStudents, session: updatedSession });

    // Save to IndexedDB
    saveSession(updatedSession).catch(console.error);
  },

  // Complete session
  completeSession: async () => {
    const { session } = get();
    if (!session) return;

    const completedSession = {
      ...session,
      sessionComplete: true,
      endedAt: new Date(),
    };

    set({ session: completedSession });

    // Save to IndexedDB
    await saveSession(completedSession);

    // TODO: Sync to backend
    // await syncSessionToBackend(completedSession);
  },

  // Resume session from IndexedDB
  resumeSession: async (sessionId: string) => {
    const session = await loadSession(sessionId);
    
    if (session) {
      set({ session });
      
      // Reload roster from API for this session
      try {
        // TODO: Replace with actual school UUID from user session
        const roster = await apiService.getStudentsByClass('00000000-0000-0000-0000-000000000001', 10, '7');
        const students: Student[] = roster.map((s) => ({
          id: String(s.person_id),
          personId: s.person_id,
          schoolId: s.school_id,
          fullNameAr: s.full_name_ar,
          fullNameEn: s.full_name_en || undefined,
          grade: s.grade,
          section: s.section,
          attendanceRate: 0.95,
          recentAbsences: false,
          status: 'not_scanned' as const,
        }));
        set({ students });
      } catch (e) {
        logger.error('Failed to reload roster for resumed session', e);
        set({ students: [] });
      }
      
      logger.info('Session resumed', { sessionId: session.sessionId });
    } else {
      logger.warn('Session not found', { sessionId });
    }
  },

  // Check for interrupted sessions
  checkForInterrupted: async () => {
    const session = await checkForInterruptedSession();
    return session;
  },

  // Clear session
  clearSession: () => {
    const { session } = get();
    
    if (session) {
      // Delete from IndexedDB if completed
      if (session.sessionComplete) {
        deleteSession(session.sessionId).catch(console.error);
      }
    }
    
    set({
      session: null,
      students: [],
      isStudentListOpen: false,
      isSummaryOpen: false,
    });
  },

  // UI actions
  openStudentList: () => {
    const { students } = get();
    logger.debug('Opening student list', { studentCount: students.length });
    logger.debug('Students data', { studentsPreview: students.slice(0, 3) });
    set({ isStudentListOpen: true });
  },
  closeStudentList: () => set({ isStudentListOpen: false }),
  openSummary: () => set({ isSummaryOpen: true }),
  closeSummary: () => set({ isSummaryOpen: false }),
}));
