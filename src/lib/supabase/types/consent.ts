/**
 * Consent System Types
 * Guardian consent forms and submissions
 */

import type { Json } from './base';

export interface ConsentFormsTable {
  Row: {
    id: string;
    school_id: string;
    form_version: string;
    form_title_en: string;
    form_title_ar: string;
    purpose_en: string;
    purpose_ar: string;
    data_categories_en: string[];
    data_categories_ar: string[];
    retention_period_en: string;
    retention_period_ar: string;
    guardian_rights_en: string;
    guardian_rights_ar: string;
    data_controller_name_en: string;
    data_controller_name_ar: string;
    data_controller_email: string;
    data_controller_phone: string;
    requires_consent: Json;
    legitimate_interest: Json;
    is_active: boolean;
    is_current: boolean;
    pdf_template_url: string | null;
    qr_code_base_url: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
  };
  Insert: {
    id?: string;
    school_id: string;
    form_version: string;
    form_title_en: string;
    form_title_ar: string;
    purpose_en: string;
    purpose_ar: string;
    data_categories_en: string[];
    data_categories_ar: string[];
    retention_period_en: string;
    retention_period_ar: string;
    guardian_rights_en: string;
    guardian_rights_ar: string;
    data_controller_name_en: string;
    data_controller_name_ar: string;
    data_controller_email: string;
    data_controller_phone: string;
    requires_consent?: Json;
    legitimate_interest?: Json;
    is_active?: boolean;
    is_current?: boolean;
    pdf_template_url?: string | null;
    qr_code_base_url?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  };
  Update: {
    id?: string;
    school_id?: string;
    form_version?: string;
    form_title_en?: string;
    form_title_ar?: string;
    purpose_en?: string;
    purpose_ar?: string;
    data_categories_en?: string[];
    data_categories_ar?: string[];
    retention_period_en?: string;
    retention_period_ar?: string;
    guardian_rights_en?: string;
    guardian_rights_ar?: string;
    data_controller_name_en?: string;
    data_controller_name_ar?: string;
    data_controller_email?: string;
    data_controller_phone?: string;
    requires_consent?: Json;
    legitimate_interest?: Json;
    is_active?: boolean;
    is_current?: boolean;
    pdf_template_url?: string | null;
    qr_code_base_url?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  };
  Relationships: [];
}

export interface GuardianConsentsTable {
  Row: {
    id: string;
    school_id: string;
    student_id: number;
    consent_form_id: string;
    guardian_full_name: string;
    guardian_relationship: string;
    guardian_email: string | null;
    guardian_phone: string;
    guardian_national_id: string | null;
    consent_given: boolean;
    consent_date: string;
    consent_method: string;
    consent_data_processing: boolean;
    consent_photo_video: boolean;
    consent_medical_info: boolean;
    consent_third_party_sharing: boolean;
    consent_marketing: boolean;
    signature_data: string | null;
    signature_ip_address: string | null;
    signature_user_agent: string | null;
    pdf_url: string | null;
    submission_reference: string | null;
    is_withdrawn: boolean;
    withdrawn_at: string | null;
    withdrawn_by: string | null;
    withdrawal_reason: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
  };
  Insert: {
    id?: string;
    school_id: string;
    student_id: number;
    consent_form_id: string;
    guardian_full_name: string;
    guardian_relationship: string;
    guardian_email?: string | null;
    guardian_phone: string;
    guardian_national_id?: string | null;
    consent_given: boolean;
    consent_date?: string;
    consent_method: string;
    consent_data_processing?: boolean;
    consent_photo_video?: boolean;
    consent_medical_info?: boolean;
    consent_third_party_sharing?: boolean;
    consent_marketing?: boolean;
    signature_data?: string | null;
    signature_ip_address?: string | null;
    signature_user_agent?: string | null;
    pdf_url?: string | null;
    submission_reference?: string | null;
    is_withdrawn?: boolean;
    withdrawn_at?: string | null;
    withdrawn_by?: string | null;
    withdrawal_reason?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  };
  Update: {
    id?: string;
    school_id?: string;
    student_id?: number;
    consent_form_id?: string;
    guardian_full_name?: string;
    guardian_relationship?: string;
    guardian_email?: string | null;
    guardian_phone?: string;
    guardian_national_id?: string | null;
    consent_given?: boolean;
    consent_date?: string;
    consent_method?: string;
    consent_data_processing?: boolean;
    consent_photo_video?: boolean;
    consent_medical_info?: boolean;
    consent_third_party_sharing?: boolean;
    consent_marketing?: boolean;
    signature_data?: string | null;
    signature_ip_address?: string | null;
    signature_user_agent?: string | null;
    pdf_url?: string | null;
    submission_reference?: string | null;
    is_withdrawn?: boolean;
    withdrawn_at?: string | null;
    withdrawn_by?: string | null;
    withdrawal_reason?: string | null;
    created_by?: string | null;
    created_at?: string;
    updated_at?: string;
  };
  Relationships: [];
}

export interface ConsentAuditLogTable {
  Row: {
    id: string;
    consent_id: string;
    action: string;
    changed_fields: Json | null;
    old_values: Json | null;
    new_values: Json | null;
    performed_by: string | null;
    performed_at: string;
    ip_address: string | null;
    user_agent: string | null;
    reason: string | null;
  };
  Insert: {
    id?: string;
    consent_id: string;
    action: string;
    changed_fields?: Json | null;
    old_values?: Json | null;
    new_values?: Json | null;
    performed_by?: string | null;
    performed_at?: string;
    ip_address?: string | null;
    user_agent?: string | null;
    reason?: string | null;
  };
  Update: {
    id?: string;
    consent_id?: string;
    action?: string;
    changed_fields?: Json | null;
    old_values?: Json | null;
    new_values?: Json | null;
    performed_by?: string | null;
    performed_at?: string;
    ip_address?: string | null;
    user_agent?: string | null;
    reason?: string | null;
  };
  Relationships: [];
}
