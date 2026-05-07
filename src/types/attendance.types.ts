import type { StudentProfile } from "./student.types";

export type AttendanceSessionStatus = "open" | "finalized" | "cancelled";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type AttendanceSource = "scanner" | "manual" | "bulk" | "system";

export interface AttendanceSession {
  id: string;
  schoolId: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  periodId: string;
  attendanceDate: string;
  startedBy: string;
  finalizedBy: string | null;
  status: AttendanceSessionStatus;
  presentCount: number;
  expectedCount: number;
  startedAt: string;
  finalizedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  source: AttendanceSource;
  scannedCardId: string | null;
  markedBy: string | null;
  markedAt: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecordWithStudent extends AttendanceRecord {
  student: StudentProfile;
}

export interface DailyAttendanceSummary {
  id: string;
  schoolId: string;
  studentId: string;
  attendanceDate: string;
  status: AttendanceStatus;
  presentPeriods: number;
  absentPeriods: number;
  latePeriods: number;
  excusedPeriods: number;
  updatedAt: string;
}
