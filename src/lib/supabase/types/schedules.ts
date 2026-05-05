/**
 * Schedules Table Types
 * Teacher schedule assignments
 */

export interface SchedulesTable {
  Row: {
    id: string
    teacher_id: string
    school_id: string
    grade: string
    section: string
    day_of_week: number
    period_number: number | null
    subject_id: string | null
    is_active: boolean
    created_at: string
    updated_at: string | null
  }
  Insert: {
    id?: string
    teacher_id: string
    school_id: string
    grade: string
    section: string
    day_of_week: number
    period_number?: number | null
    subject_id?: string | null
    is_active?: boolean
    created_at?: string
    updated_at?: string | null
  }
  Update: {
    id?: string
    teacher_id?: string
    school_id?: string
    grade?: string
    section?: string
    day_of_week?: number
    period_number?: number | null
    subject_id?: string | null
    is_active?: boolean
    created_at?: string
    updated_at?: string | null
  }
  Relationships: [
    {
      foreignKeyName: "schedules_teacher_id_fkey"
      columns: ["teacher_id"]
      isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },
    {
      foreignKeyName: "schedules_school_id_fkey"
      columns: ["school_id"]
      isOneToOne: false
      referencedRelation: "schools"
      referencedColumns: ["id"]
    }
  ]
}
