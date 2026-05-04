/**
 * Exit Request Types
 */

import type { ExitStatus } from './base';

export type ExitRequestsTable = {
  Row: {
    actual_duration_minutes: number | null
    approved_at: string | null
    approved_by: string | null
    created_at: string | null
    current_responsible_teacher_id: string | null
    departure_location: string | null
    destination_id: string | null
    emergency_notes: string | null
    exit_responsibility_status: string | null
    expected_duration_minutes: number | null
    expected_return_at: string | null
    handover_at: string | null
    handover_reason: string | null
    id: string
    is_emergency: boolean | null
    notes: string | null
    original_period_id: string | null
    original_teacher_id: string | null
    overdue_level: string | null
    overdue_notification_sent_at: string | null
    reason: string | null
    rejection_reason: string | null
    requested_at: string | null
    requested_by: string
    requires_scan_return: boolean | null
    return_location: string | null
    return_verification_method: string | null
    return_verified_by: string | null
    returned_at: string | null
    school_id: string
    status: ExitStatus | null
    student_id: number
    updated_at: string | null
  }
  Insert: {
    actual_duration_minutes?: number | null
    approved_at?: string | null
    approved_by?: string | null
    created_at?: string | null
    current_responsible_teacher_id?: string | null
    departure_location?: string | null
    destination_id?: string | null
    emergency_notes?: string | null
    exit_responsibility_status?: string | null
    expected_duration_minutes?: number | null
    expected_return_at?: string | null
    handover_at?: string | null
    handover_reason?: string | null
    id?: string
    is_emergency?: boolean | null
    notes?: string | null
    original_period_id?: string | null
    original_teacher_id?: string | null
    overdue_level?: string | null
    overdue_notification_sent_at?: string | null
    reason?: string | null
    rejection_reason?: string | null
    requested_at?: string | null
    requested_by: string
    requires_scan_return?: boolean | null
    return_location?: string | null
    return_verification_method?: string | null
    return_verified_by?: string | null
    returned_at?: string | null
    school_id: string
    status?: ExitStatus | null
    student_id: number
    updated_at?: string | null
  }
  Update: {
    actual_duration_minutes?: number | null
    approved_at?: string | null
    approved_by?: string | null
    created_at?: string | null
    current_responsible_teacher_id?: string | null
    departure_location?: string | null
    destination_id?: string | null
    emergency_notes?: string | null
    exit_responsibility_status?: string | null
    expected_duration_minutes?: number | null
    expected_return_at?: string | null
    handover_at?: string | null
    handover_reason?: string | null
    id?: string
    is_emergency?: boolean | null
    notes?: string | null
    original_period_id?: string | null
    original_teacher_id?: string | null
    overdue_level?: string | null
    overdue_notification_sent_at?: string | null
    reason?: string | null
    rejection_reason?: string | null
    requested_at?: string | null
    requested_by?: string
    requires_scan_return?: boolean | null
    return_location?: string | null
    return_verification_method?: string | null
    return_verified_by?: string | null
    returned_at?: string | null
    school_id?: string
    status?: ExitStatus | null
    student_id?: number
    updated_at?: string | null
  }
  Relationships: []
}

export type ExitDestinationsTable = {
  Row: {
    category: string
    color: string | null
    created_at: string | null
    default_duration_minutes: number | null
    deleted_at: string | null
    deleted_by: string | null
    icon: string | null
    id: string
    is_active: boolean | null
    max_concurrent_students: number | null
    name_ar: string
    name_en: string
    requires_approval: boolean | null
    school_id: string | null
    updated_at: string | null
  }
  Insert: {
    category: string
    color?: string | null
    created_at?: string | null
    default_duration_minutes?: number | null
    deleted_at?: string | null
    deleted_by?: string | null
    icon?: string | null
    id?: string
    is_active?: boolean | null
    max_concurrent_students?: number | null
    name_ar: string
    name_en: string
    requires_approval?: boolean | null
    school_id?: string | null
    updated_at?: string | null
  }
  Update: {
    category?: string
    color?: string | null
    created_at?: string | null
    default_duration_minutes?: number | null
    deleted_at?: string | null
    deleted_by?: string | null
    icon?: string | null
    id?: string
    is_active?: boolean | null
    max_concurrent_students?: number | null
    name_ar?: string
    name_en?: string
    requires_approval?: boolean | null
    school_id?: string | null
    updated_at?: string | null
  }
  Relationships: []
}
