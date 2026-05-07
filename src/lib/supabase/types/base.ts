/**
 * Base Supabase Types
 * Core type definitions
 * Updated: 2026-05-05 - Added consent system tables
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Enums - synced with database schema
export type AttendanceStatus = "present" | "absent" | "late" | "excused"
export type SessionStatus = "active" | "completed" | "cancelled"
export type ExitStatus = "pending" | "approved" | "rejected" | "returned" | "overdue" | "cancelled"
export type Gender = "male" | "female"
export type BehaviorType = "positive" | "negative"
export type SeverityLevel = "level_1" | "level_2" | "level_3"
export type ResolutionStatus = "pending" | "in_progress" | "resolved"
export type UserRole = "principal" | "vice_principal" | "teacher" | "attendance_officer" | "student_affairs" | "activities_specialist" | "parent" | "staff" | "admin" | "absence_officer"
export type AlertSeverity = "info" | "low" | "medium" | "high" | "critical"
export type AlertType = "attendance" | "behavior" | "exit" | "system" | "notification" | "exit_overdue"
export type DestinationCategory = "restroom" | "clinic" | "office" | "library" | "lab" | "sports" | "other"
export type PeriodType = "class" | "break" | "lunch" | "assembly"

// Forward declarations for table types (will be properly defined in individual files)
export interface StudentsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ScanSessionsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface AttendanceLogsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface AttendanceScanLogsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ExitRequestsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ExitDestinationsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface HealthCardsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface HealthCardTemplatesTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface BehaviorIncidentsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface StudentAffairsReferralsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface StudentAffairsNotificationsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface StudentEventsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface StudentProfileCacheTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface UsersTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface StudentRiskAssessmentView { Row: any; Insert: any; Update: any; Relationships: any[] }

export interface StudentCardsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ConsentFormsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface GuardianConsentsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ConsentAuditLogTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface SchedulesTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ExitCardsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ClassesTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface SubjectsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface BehaviorCategoriesTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ScanEventsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ScheduleTemplatesTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ClassSessionsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ExitNotificationsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface AcademicYearsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface SchoolsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ScanSessionsTable { Row: any; Insert: any; Update: any; Relationships: any[] }

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      students: StudentsTable
      scan_sessions: ScanSessionsTable
      attendance_logs: AttendanceLogsTable
      attendance_scan_logs: AttendanceScanLogsTable
      exit_requests: ExitRequestsTable
      exit_destinations: ExitDestinationsTable
      health_cards: HealthCardsTable
      health_card_templates: HealthCardTemplatesTable
      behavior_incidents: BehaviorIncidentsTable
      student_affairs_referrals: StudentAffairsReferralsTable
      student_affairs_notifications: StudentAffairsNotificationsTable
      student_events: StudentEventsTable
      student_profile_cache: StudentProfileCacheTable
      users: UsersTable
      user_profiles: UsersTable
      student_cards: StudentCardsTable
      consent_forms: ConsentFormsTable
      guardian_consents: GuardianConsentsTable
      consent_audit_log: ConsentAuditLogTable
      schedules: SchedulesTable
      exit_cards: ExitCardsTable
      classes: ClassesTable
      subjects: SubjectsTable
      behavior_categories: BehaviorCategoriesTable
      scan_events: ScanEventsTable
      schedule_templates: ScheduleTemplatesTable
      class_sessions: ClassSessionsTable
      exit_notifications: ExitNotificationsTable
      academic_years: AcademicYearsTable
      schools: SchoolsTable
    }
    Views: {
      mv_student_risk_assessment: StudentRiskAssessmentView
    }
    Functions: {
      update_session_statistics: {
        Args: { p_session_id: string }
        Returns: undefined
      }
      get_current_period: {
        Args: {
          p_school_id: string
          p_current_time: string
          p_day_of_week: number
        }
        Returns: {
          period_id: number
          period_number: number
          period_name: string
          period_type: string
          start_time: string
          end_time: string
        }
      }
      get_student_expected_location: {
        Args: {
          p_student_id: number
          p_school_id: string
          p_check_time: string
        }
        Returns: {
          expected_location: string
          location_type: string
          period_id: number
          period_number: number
          room: string
        }
      }
    }
    Enums: {
      attendance_status: AttendanceStatus
      session_status: SessionStatus
      exit_status: ExitStatus
      gender: Gender
      behavior_type: BehaviorType
      severity_level: SeverityLevel
      resolution_status: ResolutionStatus
      user_role: UserRole
      alert_severity: AlertSeverity
      alert_type: AlertType
      destination_category: DestinationCategory
      period_type: PeriodType
    }
    CompositeTypes: {}
  }
}

// Utility types for easier access
export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"]
export type TablesInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"]
export type Enums<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T]
