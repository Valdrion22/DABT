/**
 * Scanner Type Definitions
 * All TypeScript types for the scanner system
 */

export type ScanMode =
  | 'attendance'
  | 'exit'
  | 'return'
  | 'trust_verify'
  | 'transfer'
  | 'bus_checkin'
  | 'emergency_locate'
  | 'card_issue';

export interface ScannerParams {
  mode: ScanMode;
  sessionId?: string;
  scheduleId?: string;
  classId?: string;
  teacherId?: string;
  exitId?: string;
  routeId?: string;
  targetStudentId?: string;
  sweep?: boolean;
  timeout?: number;
  returnUrl?: string;
  sound?: boolean;
  lang?: 'ar' | 'en';
}

export interface Point {
  x: number;
  y: number;
}

export interface QRDecodeResult {
  data: string;
  corners: Point[];
  timestamp: number;
  isValid: boolean;
  studentId?: string;
  confidence?: number;
  distance?: number;
}

export interface ScannedStudent {
  studentId: string;
  scanTime: Date;
  status: 'present' | 'absent' | 'late' | 'no_card';
  scanMethod: 'qr' | 'nfc' | 'manual' | 'trust_verified';
  resultAction?: string;
}

export interface ScanSession {
  sessionId: string;
  scheduleId?: string;
  classId?: string;
  teacherId: string;
  mode: ScanMode;
  startedAt: Date;
  scannedStudents: ScannedStudent[];
  totalExpected: number;
  sessionComplete: boolean;
  endedAt?: Date;
}

export interface Student {
  id: string;
  personId: number;
  schoolId: string; // UUID
  fullNameAr: string;
  fullNameEn?: string;
  grade: number;
  section: string;
  attendanceRate?: number;
  recentAbsences?: boolean;
  status?: 'present' | 'absent' | 'late' | 'not_scanned' | 'no_card';
}

export interface CameraViewportProps {
  onQRDetected: (data: string, corners: Point[]) => void;
  isScanning: boolean;
  mode: 'single' | 'multi';
}

export interface ModeToggleProps {
  mode: 'single' | 'multi';
  onModeChange: (mode: 'single' | 'multi') => void;
  disabled?: boolean;
}

export interface SheetContainerProps {
  isOpen: boolean;
  onClose: () => void;
  initialHeight?: 'peek' | 'half' | 'full';
  children: React.ReactNode;
}

export interface StudentCardProps {
  student: Student;
  onStatusChange?: (status: string) => void;
  onSwipe?: (direction: 'left' | 'right') => void;
}

export interface OfflineQueueItem {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH';
  body: unknown;
  timestamp: number;
  retries: number;
}

export interface SessionRecord {
  sessionId: string;
  params: ScannerParams;
  scans: ScannedStudent[];
  startedAt: number;
  lastUpdated: number;
  completed: boolean;
}
