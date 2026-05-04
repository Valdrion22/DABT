/**
 * Student-related Types
 */

import type { Gender } from './base';

export type StudentsTable = {
  Row: {
    card_issued_at: string | null
    card_printed_at: string | null
    card_printed_by: string | null
    card_token: string | null
    created_at: string
    created_by: string
    current_status: string | null
    deleted_at: string | null
    deleted_by: string | null
    emergency_contact_name: string | null
    emergency_contact_phone: string | null
    emergency_contact_relationship: string | null
    full_name_ar: string
    full_name_en: string
    gender: Gender
    grade: string
    has_special_permissions: boolean | null
    health_card_id: string | null
    id: number
    is_active: boolean
    is_deleted: boolean
    last_scan_at: string | null
    parent_email: string | null
    parent_name: string | null
    parent_phone: string | null
    photo_url: string | null
    risk_explanation_ar: string | null
    risk_last_calculated_at: string | null
    risk_score: number | null
    school_id: string
    section: string
    special_permission_notes: string | null
    student_id_number: string
    updated_at: string
    updated_by: string | null
    uuid: string
  }
  Insert: {
    card_issued_at?: string | null
    card_printed_at?: string | null
    card_printed_by?: string | null
    card_token?: string | null
    created_at?: string
    created_by: string
    current_status?: string | null
    deleted_at?: string | null
    deleted_by?: string | null
    emergency_contact_name?: string | null
    emergency_contact_phone?: string | null
    emergency_contact_relationship?: string | null
    full_name_ar: string
    full_name_en: string
    gender: Gender
    grade: string
    has_special_permissions?: boolean | null
    health_card_id?: string | null
    id?: number
    is_active?: boolean
    is_deleted?: boolean
    last_scan_at?: string | null
    parent_email?: string | null
    parent_name?: string | null
    parent_phone?: string | null
    photo_url?: string | null
    risk_explanation_ar?: string | null
    risk_last_calculated_at?: string | null
    risk_score?: number | null
    school_id: string
    section: string
    special_permission_notes?: string | null
    student_id_number: string
    updated_at?: string
    updated_by?: string | null
    uuid?: string
  }
  Update: {
    card_issued_at?: string | null
    card_printed_at?: string | null
    card_printed_by?: string | null
    card_token?: string | null
    created_at?: string
    created_by?: string
    current_status?: string | null
    deleted_at?: string | null
    deleted_by?: string | null
    emergency_contact_name?: string | null
    emergency_contact_phone?: string | null
    emergency_contact_relationship?: string | null
    full_name_ar?: string
    full_name_en?: string
    gender?: Gender
    grade?: string
    has_special_permissions?: boolean | null
    health_card_id?: string | null
    id?: number
    is_active?: boolean
    is_deleted?: boolean
    last_scan_at?: string | null
    parent_email?: string | null
    parent_name?: string | null
    parent_phone?: string | null
    photo_url?: string | null
    risk_explanation_ar?: string | null
    risk_last_calculated_at?: string | null
    risk_score?: number | null
    school_id?: string
    section?: string
    special_permission_notes?: string | null
    student_id_number?: string
    updated_at?: string
    updated_by?: string | null
    uuid?: string
  }
  Relationships: []
}

export type StudentEventsTable = {
  Row: {
    actor_id: string | null
    actor_name: string | null
    created_at: string
    description: string | null
    description_ar: string | null
    event_subtype: string | null
    event_timestamp: string
    event_type: string
    id: string
    metadata: any | null
    related_entity_id: string | null
    related_entity_type: string | null
    school_id: string
    severity: string | null
    status: string | null
    student_id: number
    title: string
    title_ar: string | null
    updated_at: string
  }
  Insert: {
    actor_id?: string | null
    actor_name?: string | null
    created_at?: string
    description?: string | null
    description_ar?: string | null
    event_subtype?: string | null
    event_timestamp?: string
    event_type: string
    id?: string
    metadata?: any | null
    related_entity_id?: string | null
    related_entity_type?: string | null
    school_id: string
    severity?: string | null
    status?: string | null
    student_id: number
    title: string
    title_ar?: string | null
    updated_at?: string
  }
  Update: {
    actor_id?: string | null
    actor_name?: string | null
    created_at?: string
    description?: string | null
    description_ar?: string | null
    event_subtype?: string | null
    event_timestamp?: string
    event_type?: string
    id?: string
    metadata?: any | null
    related_entity_id?: string | null
    related_entity_type?: string | null
    school_id?: string
    severity?: string | null
    status?: string | null
    student_id?: number
    title?: string
    title_ar?: string | null
    updated_at?: string
  }
  Relationships: []
}

export type StudentProfileCacheTable = {
  Row: {
    cached_at: string | null
    created_at: string | null
    current_exit_status: string | null
    expires_at: string | null
    has_active_exit_card: boolean | null
    has_active_health_card: boolean | null
    id: string
    last_behavior_at: string | null
    last_exit_at: string | null
    last_scan_at: string | null
    school_id: string
    student_id: number
    total_absences: number | null
    total_admin_referrals: number | null
    total_attendance_scans: number | null
    total_behavior_incidents: number | null
    total_exits: number | null
    total_late_returns: number | null
    total_lates: number | null
    updated_at: string | null
  }
  Insert: {
    cached_at?: string | null
    created_at?: string | null
    current_exit_status?: string | null
    expires_at?: string | null
    has_active_exit_card?: boolean | null
    has_active_health_card?: boolean | null
    id?: string
    last_behavior_at?: string | null
    last_exit_at?: string | null
    last_scan_at?: string | null
    school_id: string
    student_id: number
    total_absences?: number | null
    total_admin_referrals?: number | null
    total_attendance_scans?: number | null
    total_behavior_incidents?: number | null
    total_exits?: number | null
    total_late_returns?: number | null
    total_lates?: number | null
    updated_at?: string | null
  }
  Update: {
    cached_at?: string | null
    created_at?: string | null
    current_exit_status?: string | null
    expires_at?: string | null
    has_active_exit_card?: boolean | null
    has_active_health_card?: boolean | null
    id?: string
    last_behavior_at?: string | null
    last_exit_at?: string | null
    last_scan_at?: string | null
    school_id?: string
    student_id?: number
    total_absences?: number | null
    total_admin_referrals?: number | null
    total_attendance_scans?: number | null
    total_behavior_incidents?: number | null
    total_exits?: number | null
    total_late_returns?: number | null
    total_lates?: number | null
    updated_at?: string | null
  }
  Relationships: []
}

export type StudentRiskAssessmentView = {
  Row: {
    absences_30d: number | null
    computed_risk_score: number | null
    full_name_ar: string | null
    full_name_en: string | null
    grade: string | null
    lates_30d: number | null
    negative_incidents_30d: number | null
    overdue_exits_30d: number | null
    refreshed_at: string | null
    risk_level: string | null
    school_id: string | null
    section: string | null
    student_id: number | null
  }
  Insert: {
    absences_30d?: number | null
    computed_risk_score?: number | null
    full_name_ar?: string | null
    full_name_en?: string | null
    grade?: string | null
    lates_30d?: number | null
    negative_incidents_30d?: number | null
    overdue_exits_30d?: number | null
    refreshed_at?: string | null
    risk_level?: string | null
    school_id?: string | null
    section?: string | null
    student_id?: number | null
  }
  Update: {
    absences_30d?: number | null
    computed_risk_score?: number | null
    full_name_ar?: string | null
    full_name_en?: string | null
    grade?: string | null
    lates_30d?: number | null
    negative_incidents_30d?: number | null
    overdue_exits_30d?: number | null
    refreshed_at?: string | null
    risk_level?: string | null
    school_id?: string | null
    section?: string | null
    student_id?: number | null
  }
  Relationships: []
}
