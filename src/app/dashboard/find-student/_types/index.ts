// Type definitions for FindStudent feature

export type StudentStatus = 'in_class' | 'on_exit' | 'overdue' | 'no_session'

export type RequestReason =
  | 'test'
  | 'counseling'
  | 'admin'
  | 'library'
  | 'other'

export type RequestStatus =
  | 'pending'
  | 'released'
  | 'declined'
  | 'received'
  | 'cancelled'

export interface StudentSearchResult {
  id: string
  nameAr: string
  nameEn: string
  classNameAr: string
  classNameEn: string
  section: string
  gradeLabel: string
  currentStatus: StudentStatus
}

export interface StudentStatusSnapshot {
  studentId: string
  status: StudentStatus
  // in_class fields
  sessionId?: string
  subjectAr?: string
  teacherNameAr?: string
  sessionStartedAt?: string       // ISO
  periodNumber?: number
  // on_exit / overdue fields
  exitPassId?: string
  destinationAr?: string
  exitLeftAt?: string             // ISO
  exitExpectedBack?: string       // ISO
  exitApprovedByAr?: string
  // always present
  lastScanAt?: string             // ISO
  lastScanClassAr?: string
  lastScanRoomLabel?: string
}

export interface StudentRequest {
  id: string
  studentId: string
  studentNameAr: string
  studentNameEn: string
  requestingTeacherId: string
  requestingTeacherNameAr: string
  fromTeacherId?: string
  fromTeacherNameAr?: string
  fromClassAr?: string
  reason: RequestReason
  reasonCustom?: string
  status: RequestStatus
  createdAt: string               // ISO
  releasedAt?: string
  receivedAt?: string
  declinedAt?: string
}

export interface ExcuseFormInput {
  reason: RequestReason
  durationMinutes: number
  notes?: string
  studentId: string
}
