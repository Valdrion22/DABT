/**
 * Type extensions for tables/fields not in generated types
 * TODO: Add these tables to actual DB schema
 */

import { Database } from './types';

type ExitCardRow = {
  id: string;
  student_id: number;
  school_id: string;
  title: string | null;
  duration_override_minutes: number | null;
  max_uses_per_day: number | null;
  requires_scan_return: boolean | null;
  is_active: boolean;
  created_at: string;
};

type ScheduleRow = {
  id: string;
  teacher_id: string;
  school_id: string;
  grade: string;
  section: string;
  day_of_week: number;
  is_active: boolean;
  created_at: string;
};

type ClassRow = {
  id: string;
  school_id: string;
  created_at: string;
};

type SubjectRow = {
  id: string;
  created_at: string;
};

type BehaviorCategoryRow = {
  id: string;
  school_id: string;
  created_at: string;
};

// Extend Database type with missing tables
export interface DatabaseExtensions {
  public: {
    Tables: Database['public']['Tables'] & {
      exit_cards: {
        Row: ExitCardRow;
        Insert: Partial<ExitCardRow>;
        Update: Partial<ExitCardRow>;
      };
      schedules: {
        Row: ScheduleRow;
        Insert: Partial<ScheduleRow>;
        Update: Partial<ScheduleRow>;
      };
      classes: {
        Row: ClassRow;
        Insert: Partial<ClassRow>;
        Update: Partial<ClassRow>;
      };
      subjects: {
        Row: SubjectRow;
        Insert: Partial<SubjectRow>;
        Update: Partial<SubjectRow>;
      };
      behavior_categories: {
        Row: BehaviorCategoryRow;
        Insert: Partial<BehaviorCategoryRow>;
        Update: Partial<BehaviorCategoryRow>;
      };
    };
  };
}

// Field aliases for renamed fields
export type ScanEventWithStudent = Database['public']['Tables']['scan_events']['Row'] & {
  student_id: number; // Alias for person_id
};

export type TeacherWithActive = Database['public']['Tables']['teachers']['Row'] & {
  is_active: boolean; // Alias for active
};

export type BehaviorIncidentExtended = Database['public']['Tables']['behavior_incidents']['Row'] & {
  teacher_id: string; // Alias for created_by
  violation_type: string; // Alias for incident_type
  related_entity_id: string | null;
};

export type ExitRequestExtended = Database['public']['Tables']['exit_requests']['Row'] & {
  teacher_id: string; // Alias for requested_by
  exit_card_id: string | null;
};
