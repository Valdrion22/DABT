/**
 * Health Card Types
 */

export type HealthCardsTable = {
  Row: {
    academic_year_id: string | null
    allow_assembly_entry: boolean | null
    allow_bathroom_any_time: boolean | null
    allow_early_building_entry: boolean | null
    allow_early_dismissal: boolean | null
    allow_leave_5_min_before_recess: boolean | null
    allow_leave_5_min_before_school_end: boolean | null
    allow_multiple_exits_without_misuse_flag: boolean | null
    allow_recess_entry: boolean | null
    allow_two_extra_bathroom_exits: boolean | null
    assembly_queue_position: string | null
    assembly_queue_priority: boolean | null
    card_type: string | null
    condition_details: string | null
    condition_type: string
    created_at: string | null
    default_exit_duration_override: number | null
    deleted_at: string | null
    deleted_by: string | null
    duration_type: string | null
    early_dismissal_enabled: boolean | null
    early_dismissal_minutes_before: number | null
    emergency_instruction: string | null
    end_date: string | null
    exit_duration_security_floor: number | null
    expires_at: string | null
    extra_time_minutes: number | null
    id: string
    internal_note: string | null
    is_active: boolean | null
    issued_at: string | null
    issued_by: string | null
    last_period_bathroom_enabled: boolean | null
    max_exits_per_day: number | null
    min_exit_duration_minutes: number | null
    notes: string | null
    requires_scan_return: boolean | null
    school_id: string
    start_date: string | null
    student_id: number
    teacher_visible_note: string | null
    template_key: string | null
    updated_at: string | null
    valid_from: string | null
    visibility_level: string | null
  }
  Insert: {
    academic_year_id?: string | null
    allow_assembly_entry?: boolean | null
    allow_bathroom_any_time?: boolean | null
    allow_early_building_entry?: boolean | null
    allow_early_dismissal?: boolean | null
    allow_leave_5_min_before_recess?: boolean | null
    allow_leave_5_min_before_school_end?: boolean | null
    allow_multiple_exits_without_misuse_flag?: boolean | null
    allow_recess_entry?: boolean | null
    allow_two_extra_bathroom_exits?: boolean | null
    assembly_queue_position?: string | null
    assembly_queue_priority?: boolean | null
    card_type?: string | null
    condition_details?: string | null
    condition_type: string
    created_at?: string | null
    default_exit_duration_override?: number | null
    deleted_at?: string | null
    deleted_by?: string | null
    duration_type?: string | null
    early_dismissal_enabled?: boolean | null
    early_dismissal_minutes_before?: number | null
    emergency_instruction?: string | null
    end_date?: string | null
    exit_duration_security_floor?: number | null
    expires_at?: string | null
    extra_time_minutes?: number | null
    id?: string
    internal_note?: string | null
    is_active?: boolean | null
    issued_at?: string | null
    issued_by?: string | null
    last_period_bathroom_enabled?: boolean | null
    max_exits_per_day?: number | null
    min_exit_duration_minutes?: number | null
    notes?: string | null
    requires_scan_return?: boolean | null
    school_id: string
    start_date?: string | null
    student_id: number
    teacher_visible_note?: string | null
    template_key?: string | null
    updated_at?: string | null
    valid_from?: string | null
    visibility_level?: string | null
  }
  Update: {
    academic_year_id?: string | null
    allow_assembly_entry?: boolean | null
    allow_bathroom_any_time?: boolean | null
    allow_early_building_entry?: boolean | null
    allow_early_dismissal?: boolean | null
    allow_leave_5_min_before_recess?: boolean | null
    allow_leave_5_min_before_school_end?: boolean | null
    allow_multiple_exits_without_misuse_flag?: boolean | null
    allow_recess_entry?: boolean | null
    allow_two_extra_bathroom_exits?: boolean | null
    assembly_queue_position?: string | null
    assembly_queue_priority?: boolean | null
    card_type?: string | null
    condition_details?: string | null
    condition_type?: string
    created_at?: string | null
    default_exit_duration_override?: number | null
    deleted_at?: string | null
    deleted_by?: string | null
    duration_type?: string | null
    early_dismissal_enabled?: boolean | null
    early_dismissal_minutes_before?: number | null
    emergency_instruction?: string | null
    end_date?: string | null
    exit_duration_security_floor?: number | null
    expires_at?: string | null
    extra_time_minutes?: number | null
    id?: string
    internal_note?: string | null
    is_active?: boolean | null
    issued_at?: string | null
    issued_by?: string | null
    last_period_bathroom_enabled?: boolean | null
    max_exits_per_day?: number | null
    min_exit_duration_minutes?: number | null
    notes?: string | null
    requires_scan_return?: boolean | null
    school_id?: string
    start_date?: string | null
    student_id?: number
    teacher_visible_note?: string | null
    template_key?: string | null
    updated_at?: string | null
    valid_from?: string | null
    visibility_level?: string | null
  }
  Relationships: []
}

export type HealthCardTemplatesTable = {
  Row: {
    allow_assembly_entry: boolean | null
    allow_early_dismissal: boolean | null
    allow_recess_entry: boolean | null
    allowed_destinations: string[] | null
    card_type: string
    color: string | null
    created_at: string | null
    description_ar: string | null
    description_en: string | null
    extra_time_minutes: number | null
    icon: string | null
    id: string
    is_active: boolean | null
    min_exit_duration_minutes: number | null
    name_ar: string
    name_en: string
    requires_scan_return: boolean | null
    sort_order: number | null
    template_key: string
    updated_at: string | null
  }
  Insert: {
    allow_assembly_entry?: boolean | null
    allow_early_dismissal?: boolean | null
    allow_recess_entry?: boolean | null
    allowed_destinations?: string[] | null
    card_type: string
    color?: string | null
    created_at?: string | null
    description_ar?: string | null
    description_en?: string | null
    extra_time_minutes?: number | null
    icon?: string | null
    id?: string
    is_active?: boolean | null
    min_exit_duration_minutes?: number | null
    name_ar: string
    name_en: string
    requires_scan_return?: boolean | null
    sort_order?: number | null
    template_key: string
    updated_at?: string | null
  }
  Update: {
    allow_assembly_entry?: boolean | null
    allow_early_dismissal?: boolean | null
    allow_recess_entry?: boolean | null
    allowed_destinations?: string[] | null
    card_type?: string
    color?: string | null
    created_at?: string | null
    description_ar?: string | null
    description_en?: string | null
    extra_time_minutes?: number | null
    icon?: string | null
    id?: string
    is_active?: boolean | null
    min_exit_duration_minutes?: number | null
    name_ar?: string
    name_en?: string
    requires_scan_return?: boolean | null
    sort_order?: number | null
    template_key?: string
    updated_at?: string | null
  }
  Relationships: []
}
