/**
 * Behavior Incident Types
 */

import type { BehaviorType, SeverityLevel } from './base';

export type BehaviorIncidentsTable = {
  Row: {
    attachment_urls: string[] | null
    category: string | null
    created_at: string | null
    created_by: string
    description: string
    description_ar: string | null
    details: string | null
    escalation_level: string | null
    honorable_marked_at: string | null
    honorable_marked_by: string | null
    honorable_notes: string | null
    id: string
    incident_time: string
    incident_type: string
    is_honorable: boolean | null
    location: string | null
    notification_method: string | null
    parent_notified: boolean | null
    parent_notified_at: string | null
    period_number: number | null
    requires_admin_decision: boolean | null
    resolution_notes: string | null
    resolution_status: string | null
    resolved_at: string | null
    resolved_by: string | null
    school_id: string
    severity_level: SeverityLevel
    status: string | null
    student_id: number
    subject: string | null
    type: BehaviorType
    updated_at: string | null
    visibility_scope: string | null
    witnesses: string[] | null
  }
  Insert: {
    attachment_urls?: string[] | null
    category?: string | null
    created_at?: string | null
    created_by: string
    description: string
    description_ar?: string | null
    details?: string | null
    escalation_level?: string | null
    honorable_marked_at?: string | null
    honorable_marked_by?: string | null
    honorable_notes?: string | null
    id?: string
    incident_time?: string
    incident_type: string
    is_honorable?: boolean | null
    location?: string | null
    notification_method?: string | null
    parent_notified?: boolean | null
    parent_notified_at?: string | null
    period_number?: number | null
    requires_admin_decision?: boolean | null
    resolution_notes?: string | null
    resolution_status?: string | null
    resolved_at?: string | null
    resolved_by?: string | null
    school_id: string
    severity_level?: SeverityLevel
    status?: string | null
    student_id: number
    subject?: string | null
    type: BehaviorType
    updated_at?: string | null
    visibility_scope?: string | null
    witnesses?: string[] | null
  }
  Update: {
    attachment_urls?: string[] | null
    category?: string | null
    created_at?: string | null
    created_by?: string
    description?: string
    description_ar?: string | null
    details?: string | null
    escalation_level?: string | null
    honorable_marked_at?: string | null
    honorable_marked_by?: string | null
    honorable_notes?: string | null
    id?: string
    incident_time?: string
    incident_type?: string
    is_honorable?: boolean | null
    location?: string | null
    notification_method?: string | null
    parent_notified?: boolean | null
    parent_notified_at?: string | null
    period_number?: number | null
    requires_admin_decision?: boolean | null
    resolution_notes?: string | null
    resolution_status?: string | null
    resolved_at?: string | null
    resolved_by?: string | null
    school_id?: string
    severity_level?: SeverityLevel
    status?: string | null
    student_id?: number
    subject?: string | null
    type?: BehaviorType
    updated_at?: string | null
    visibility_scope?: string | null
    witnesses?: string[] | null
  }
  Relationships: []
}
