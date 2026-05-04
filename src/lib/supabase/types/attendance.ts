/**
 * Attendance-related Types
 */

import type { AttendanceStatus } from './base';

export type AttendanceLogsTable = {
  Row: {
    card_id: string | null
    created_at: string | null
    current_status: string | null
    edit_reason: string | null
    edited_at: string | null
    edited_by_user_id: string | null
    id: string
    is_late: boolean | null
    late_minutes: number | null
    marked_by_user_id: string | null
    notes: string | null
    original_status: string | null
    scan_method: string | null
    scanned_at: string
    scanned_by: string
    scanner_location: string | null
    school_id: string
    session_id: string
    status: AttendanceStatus
    student_id: number
    updated_at: string | null
  }
  Insert: {
    card_id?: string | null
    created_at?: string | null
    current_status?: string | null
    edit_reason?: string | null
    edited_at?: string | null
    edited_by_user_id?: string | null
    id?: string
    is_late?: boolean | null
    late_minutes?: number | null
    marked_by_user_id?: string | null
    notes?: string | null
    original_status?: string | null
    scan_method?: string | null
    scanned_at?: string
    scanned_by: string
    scanner_location?: string | null
    school_id: string
    session_id: string
    status?: AttendanceStatus
    student_id: number
    updated_at?: string | null
  }
  Update: {
    card_id?: string | null
    created_at?: string | null
    current_status?: string | null
    edit_reason?: string | null
    edited_at?: string | null
    edited_by_user_id?: string | null
    id?: string
    is_late?: boolean | null
    late_minutes?: number | null
    marked_by_user_id?: string | null
    notes?: string | null
    original_status?: string | null
    scan_method?: string | null
    scanned_at?: string
    scanned_by?: string
    scanner_location?: string | null
    school_id?: string
    session_id?: string
    status?: AttendanceStatus
    student_id?: number
    updated_at?: string | null
  }
  Relationships: []
}

export type AttendanceScanLogsTable = {
  Row: {
    card_id: string | null
    created_at: string | null
    id: string
    message: string | null
    raw_payload: string | null
    result: string
    school_id: string | null
    session_id: string | null
    teacher_id: string | null
  }
  Insert: {
    card_id?: string | null
    created_at?: string | null
    id?: string
    message?: string | null
    raw_payload?: string | null
    result: string
    school_id?: string | null
    session_id?: string | null
    teacher_id?: string | null
  }
  Update: {
    card_id?: string | null
    created_at?: string | null
    id?: string
    message?: string | null
    raw_payload?: string | null
    result?: string
    school_id?: string | null
    session_id?: string | null
    teacher_id?: string | null
  }
  Relationships: []
}
