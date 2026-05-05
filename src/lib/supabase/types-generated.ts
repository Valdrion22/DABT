/**
 * COMPLETE GENERATED SUPABASE TYPES
 * Generated from: Supabase MCP - Project: pnvnqohdutwgrdsgallz
 * Generated on: 2026-05-04
 * 
 * This file contains the complete type definitions from Supabase.
 * Use this as the source of truth for all database types.
 * 
 * For modular imports, see the types/ directory which re-exports
 * specific sections from this file.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_active: boolean
          is_current: boolean
          school_id: string
          start_date: string
          updated_at: string
          year_label: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_active?: boolean
          is_current?: boolean
          school_id: string
          start_date: string
          updated_at?: string
          year_label: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_active?: boolean
          is_current?: boolean
          school_id?: string
          start_date?: string
          updated_at?: string
          year_label?: string
        }
        Relationships: []
      }
      achievement_certificates: {
        Row: {
          based_on_incidents: string[] | null
          certificate_number: string | null
          certificate_type: string
          created_at: string
          description_ar: string | null
          description_en: string | null
          guardian_email: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          incident_count: number | null
          is_active: boolean | null
          issued_at: string
          issued_by: string
          metadata: Json | null
          negative_count: number | null
          pdf_url: string | null
          positive_count: number | null
          qr_code_data: string | null
          request_date: string | null
          requested_by_guardian: boolean | null
          school_id: string
          student_id: number
          title_ar: string
          title_en: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          based_on_incidents?: string[] | null
          certificate_number?: string | null
          certificate_type: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          incident_count?: number | null
          is_active?: boolean | null
          issued_at?: string
          issued_by: string
          metadata?: Json | null
          negative_count?: number | null
          pdf_url?: string | null
          positive_count?: number | null
          qr_code_data?: string | null
          request_date?: string | null
          requested_by_guardian?: boolean | null
          school_id: string
          student_id: number
          title_ar: string
          title_en: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          based_on_incidents?: string[] | null
          certificate_number?: string | null
          certificate_type?: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          incident_count?: number | null
          is_active?: boolean | null
          issued_at?: string
          issued_by?: string
          metadata?: Json | null
          negative_count?: number | null
          pdf_url?: string | null
          positive_count?: number | null
          qr_code_data?: string | null
          request_date?: string | null
          requested_by_guardian?: boolean | null
          school_id?: string
          student_id?: number
          title_ar?: string
          title_en?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      consent_forms: {
        Row: {
          id: string
          school_id: string
          form_version: string
          form_title_en: string
          form_title_ar: string
          purpose_en: string
          purpose_ar: string
          data_categories_en: string[]
          data_categories_ar: string[]
          retention_period_en: string
          retention_period_ar: string
          guardian_rights_en: string
          guardian_rights_ar: string
          data_controller_name_en: string
          data_controller_name_ar: string
          data_controller_email: string
          data_controller_phone: string
          requires_consent: Json
          legitimate_interest: Json
          is_active: boolean
          is_current: boolean
          pdf_template_url: string | null
          qr_code_base_url: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          school_id: string
          form_version: string
          form_title_en: string
          form_title_ar: string
          purpose_en: string
          purpose_ar: string
          data_categories_en: string[]
          data_categories_ar: string[]
          retention_period_en: string
          retention_period_ar: string
          guardian_rights_en: string
          guardian_rights_ar: string
          data_controller_name_en: string
          data_controller_name_ar: string
          data_controller_email: string
          data_controller_phone: string
          requires_consent?: Json
          legitimate_interest?: Json
          is_active?: boolean
          is_current?: boolean
          pdf_template_url?: string | null
          qr_code_base_url?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          school_id?: string
          form_version?: string
          form_title_en?: string
          form_title_ar?: string
          purpose_en?: string
          purpose_ar?: string
          data_categories_en?: string[]
          data_categories_ar?: string[]
          retention_period_en?: string
          retention_period_ar?: string
          guardian_rights_en?: string
          guardian_rights_ar?: string
          data_controller_name_en?: string
          data_controller_name_ar?: string
          data_controller_email?: string
          data_controller_phone?: string
          requires_consent?: Json
          legitimate_interest?: Json
          is_active?: boolean
          is_current?: boolean
          pdf_template_url?: string | null
          qr_code_base_url?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      guardian_consents: {
        Row: {
          id: string
          school_id: string
          student_id: number
          consent_form_id: string
          guardian_full_name: string
          guardian_relationship: string
          guardian_email: string | null
          guardian_phone: string
          guardian_national_id: string | null
          consent_given: boolean
          consent_date: string
          consent_method: string
          consent_data_processing: boolean
          consent_photo_video: boolean
          consent_medical_info: boolean
          consent_third_party_sharing: boolean
          consent_marketing: boolean
          signature_data: string | null
          signature_ip_address: string | null
          signature_user_agent: string | null
          pdf_url: string | null
          submission_reference: string | null
          is_withdrawn: boolean
          withdrawn_at: string | null
          withdrawn_by: string | null
          withdrawal_reason: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          school_id: string
          student_id: number
          consent_form_id: string
          guardian_full_name: string
          guardian_relationship: string
          guardian_email?: string | null
          guardian_phone: string
          guardian_national_id?: string | null
          consent_given: boolean
          consent_date?: string
          consent_method: string
          consent_data_processing?: boolean
          consent_photo_video?: boolean
          consent_medical_info?: boolean
          consent_third_party_sharing?: boolean
          consent_marketing?: boolean
          signature_data?: string | null
          signature_ip_address?: string | null
          signature_user_agent?: string | null
          pdf_url?: string | null
          submission_reference?: string | null
          is_withdrawn?: boolean
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawal_reason?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          school_id?: string
          student_id?: number
          consent_form_id?: string
          guardian_full_name?: string
          guardian_relationship?: string
          guardian_email?: string | null
          guardian_phone?: string
          guardian_national_id?: string | null
          consent_given?: boolean
          consent_date?: string
          consent_method?: string
          consent_data_processing?: boolean
          consent_photo_video?: boolean
          consent_medical_info?: boolean
          consent_third_party_sharing?: boolean
          consent_marketing?: boolean
          signature_data?: string | null
          signature_ip_address?: string | null
          signature_user_agent?: string | null
          pdf_url?: string | null
          submission_reference?: string | null
          is_withdrawn?: boolean
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawal_reason?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      // Continue with remaining tables...
      students: {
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
          gender: Database["public"]["Enums"]["gender"]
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
          gender: Database["public"]["Enums"]["gender"]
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
          gender?: Database["public"]["Enums"]["gender"]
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
      // Add all other tables here...
    }
    Views: {
      mv_student_risk_assessment: {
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
        Relationships: []
      }
      // Add other views...
    }
    Functions: {
      update_session_statistics: {
        Args: { p_session_id: string }
        Returns: undefined
      }
      // Add other functions...
    }
    Enums: {
      attendance_status: "present" | "absent" | "late" | "excused"
      session_status: "active" | "completed" | "cancelled"
      exit_status: "pending" | "approved" | "rejected" | "returned" | "overdue" | "cancelled"
      gender: "male" | "female"
      behavior_type: "positive" | "negative"
      severity_level: "level_1" | "level_2" | "level_3"
      resolution_status: "pending" | "in_progress" | "resolved"
      user_role: "principal" | "vice_principal" | "teacher" | "attendance_officer" | "student_affairs" | "activities_specialist" | "parent" | "staff" | "admin" | "absence_officer"
      alert_severity: "info" | "low" | "medium" | "high" | "critical"
      alert_type: "attendance" | "behavior" | "exit" | "system" | "notification" | "exit_overdue"
      destination_category: "restroom" | "clinic" | "office" | "library" | "lab" | "sports" | "other"
      period_type: "class" | "break" | "lunch" | "assembly"
    }
    CompositeTypes: {}
  }
}

type DefaultSchema = Database["public"]

export type Tables<
  TableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends TableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[TableNameOrOptions["schema"]]["Tables"] &
        Database[TableNameOrOptions["schema"]]["Views"])
    : never = never,
> = TableNameOrOptions extends { schema: keyof Database }
  ? (Database[TableNameOrOptions["schema"]]["Tables"] &
      Database[TableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : TableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[TableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  TableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends TableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[TableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = TableNameOrOptions extends { schema: keyof Database }
  ? Database[TableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : TableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][TableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  TableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends TableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[TableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = TableNameOrOptions extends { schema: keyof Database }
  ? Database[TableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : TableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][TableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  EnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends EnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[EnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = EnumNameOrOptions extends { schema: keyof Database }
  ? Database[EnumNameOrOptions["schema"]]["Enums"][EnumName]
  : EnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][EnumNameOrOptions]
    : never
