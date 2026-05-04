/**
 * Student Affairs Referral Types
 */

export type StudentAffairsReferralsTable = {
  Row: {
    arrived_at: string | null
    created_at: string
    delay_minutes: number | null
    expected_arrival_at: string
    id: string
    location: string | null
    priority: string
    reason: string
    reason_details: string | null
    received_by_user_id: string | null
    referred_at: string
    referred_by_user_id: string
    resolution_notes: string | null
    resolved_at: string | null
    school_id: string
    status: string
    student_id: number
    updated_at: string
  }
  Insert: {
    arrived_at?: string | null
    created_at?: string
    delay_minutes?: number | null
    expected_arrival_at: string
    id?: string
    location?: string | null
    priority?: string
    reason: string
    reason_details?: string | null
    received_by_user_id?: string | null
    referred_at?: string
    referred_by_user_id: string
    resolution_notes?: string | null
    resolved_at?: string | null
    school_id: string
    status?: string
    student_id: number
    updated_at?: string
  }
  Update: {
    arrived_at?: string | null
    created_at?: string
    delay_minutes?: number | null
    expected_arrival_at?: string
    id?: string
    location?: string | null
    priority?: string
    reason?: string
    reason_details?: string | null
    received_by_user_id?: string | null
    referred_at?: string
    referred_by_user_id?: string
    resolution_notes?: string | null
    resolved_at?: string | null
    school_id?: string
    status?: string
    student_id?: number
    updated_at?: string
  }
  Relationships: []
}

export type StudentAffairsNotificationsTable = {
  Row: {
    created_at: string
    id: string
    is_read: boolean
    is_resolved: boolean
    message: string
    message_ar: string
    notification_type: string
    related_entity_id: string
    related_entity_type: string
    resolution_notes: string | null
    resolved_at: string | null
    resolved_by: string | null
    school_id: string
    severity: string
    student_id: number
    title: string
    title_ar: string
    updated_at: string
  }
  Insert: {
    created_at?: string
    id?: string
    is_read?: boolean
    is_resolved?: boolean
    message: string
    message_ar: string
    notification_type: string
    related_entity_id: string
    related_entity_type: string
    resolution_notes?: string | null
    resolved_at?: string | null
    resolved_by?: string | null
    school_id: string
    severity?: string
    student_id: number
    title: string
    title_ar: string
    updated_at?: string
  }
  Update: {
    created_at?: string
    id?: string
    is_read?: boolean
    is_resolved?: boolean
    message?: string
    message_ar?: string
    notification_type?: string
    related_entity_id?: string
    related_entity_type?: string
    resolution_notes?: string | null
    resolved_at?: string | null
    resolved_by?: string | null
    school_id?: string
    severity?: string
    student_id?: number
    title?: string
    title_ar?: string
    updated_at?: string
  }
  Relationships: []
}
