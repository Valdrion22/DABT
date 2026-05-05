/**
 * Class Sessions Types
 * Teacher-class assignments for access control
 * Updated: 2026-05-05
 */

export type ClassSessionsTable = {
  Row: {
    id: string
    school_id: string
    teacher_id: string
    grade: number
    section: string
    subject: string | null
    day_of_week: number | null
    period: number | null
    start_time: string | null
    end_time: string | null
    is_active: boolean
    created_at: string
  }
  Insert: {
    id?: string
    school_id: string
    teacher_id: string
    grade: number
    section: string
    subject?: string | null
    day_of_week?: number | null
    period?: number | null
    start_time?: string | null
    end_time?: string | null
    is_active?: boolean
    created_at?: string
  }
  Update: {
    id?: string
    school_id?: string
    teacher_id?: string
    grade?: number
    section?: string
    subject?: string | null
    day_of_week?: number | null
    period?: number | null
    start_time?: string | null
    end_time?: string | null
    is_active?: boolean
    created_at?: string
  }
  Relationships: [
    {
      foreignKeyName: "class_sessions_school_id_fkey"
      columns: ["school_id"]
      isOneToOne: false
      referencedRelation: "schools"
      referencedColumns: ["id"]
    },
    {
      foreignKeyName: "class_sessions_teacher_id_fkey"
      columns: ["teacher_id"]
      isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
  ]
}
