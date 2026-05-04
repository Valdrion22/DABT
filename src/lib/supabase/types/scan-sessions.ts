/**
 * Scan Session Types
 */

import type { SessionStatus } from './base';

export type ScanSessionsTable = {
  Row: {
    absent_count: number | null
    class_id: string | null
    created_at: string | null
    ended_at: string | null
    grade: string | null
    id: string
    late_count: number | null
    location: string | null
    mode: string | null
    notes: string | null
    period_number: number | null
    present_count: number | null
    room: string | null
    scan_mode: string | null
    school_id: string
    section: string | null
    session_date: string
    session_name: string | null
    started_at: string | null
    status: SessionStatus | null
    subject: string | null
    teacher_id: string
    total_scans: number | null
    total_students: number | null
    unique_students: number | null
    updated_at: string | null
  }
  Insert: {
    absent_count?: number | null
    class_id?: string | null
    created_at?: string | null
    ended_at?: string | null
    grade?: string | null
    id?: string
    late_count?: number | null
    location?: string | null
    mode?: string | null
    notes?: string | null
    period_number?: number | null
    present_count?: number | null
    room?: string | null
    scan_mode?: string | null
    school_id: string
    section?: string | null
    session_date?: string
    session_name?: string | null
    started_at?: string | null
    status?: SessionStatus | null
    subject?: string | null
    teacher_id: string
    total_scans?: number | null
    total_students?: number | null
    unique_students?: number | null
    updated_at?: string | null
  }
  Update: {
    absent_count?: number | null
    class_id?: string | null
    created_at?: string | null
    ended_at?: string | null
    grade?: string | null
    id?: string
    late_count?: number | null
    location?: string | null
    mode?: string | null
    notes?: string | null
    period_number?: number | null
    present_count?: number | null
    room?: string | null
    scan_mode?: string | null
    school_id?: string
    section?: string | null
    session_date?: string
    session_name?: string | null
    started_at?: string | null
    status?: SessionStatus | null
    subject?: string | null
    teacher_id?: string
    total_scans?: number | null
    total_students?: number | null
    unique_students?: number | null
    updated_at?: string | null
  }
  Relationships: []
}
