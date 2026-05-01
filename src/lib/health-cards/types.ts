// Health Card Types

export type HealthCardType = 'temporary' | 'yearly' | 'permanent';

export type ConditionType = 
  | 'diabetes'
  | 'asthma'
  | 'stomach_issues'
  | 'nausea'
  | 'diarrhea'
  | 'bathroom_permission'
  | 'other';

export interface HealthCardPermissions {
  allow_early_dismissal: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  min_exit_duration_minutes?: number;
  max_exits_per_day?: number;
  requires_scan_return: boolean;
}

export interface HealthCardTemplate {
  id: ConditionType;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  card_type: HealthCardType;
  default_permissions: HealthCardPermissions;
  icon: string;
  color: string;
}

export interface HealthCard {
  id: string;
  student_id: number;
  school_id: string;
  condition_type: ConditionType;
  condition_details?: string;
  allow_early_dismissal: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  min_exit_duration_minutes?: number;
  max_exits_per_day?: number;
  requires_scan_return: boolean;
  issued_by?: string;
  issued_at: string;
  expires_at?: string;
  is_active: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateHealthCardRequest {
  student_id: number;
  school_id: string;
  condition_type: ConditionType;
  condition_details?: string;
  card_type: HealthCardType;
  permissions: HealthCardPermissions;
  notes?: string;
  expires_at?: string;
}

export interface UpdateHealthCardRequest {
  id: string;
  permissions?: Partial<HealthCardPermissions>;
  notes?: string;
  is_active?: boolean;
  expires_at?: string;
}
