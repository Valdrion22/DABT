/**
 * Student Cards Types
 */

export type StudentCardsTable = {
  Row: {
    id: string
    school_id: string
    student_id: number
    card_number: string | null
    status: 'active' | 'revoked' | 'lost' | 'expired'
    issued_by: string | null
    issued_at: string | null
    revoked_at: string | null
    revoked_by: string | null
    revoke_reason: string | null
    expires_at: string | null
    print_count: number | null
    last_printed_at: string | null
    last_printed_by: string | null
    created_at: string | null
    updated_at: string | null
  }
  Insert: {
    id?: string
    school_id: string
    student_id: number
    card_number?: string | null
    status?: 'active' | 'revoked' | 'lost' | 'expired'
    issued_by?: string | null
    issued_at?: string | null
    revoked_at?: string | null
    revoked_by?: string | null
    revoke_reason?: string | null
    expires_at?: string | null
    print_count?: number | null
    last_printed_at?: string | null
    last_printed_by?: string | null
    created_at?: string | null
    updated_at?: string | null
  }
  Update: {
    id?: string
    school_id?: string
    student_id?: number
    card_number?: string | null
    status?: 'active' | 'revoked' | 'lost' | 'expired'
    issued_by?: string | null
    issued_at?: string | null
    revoked_at?: string | null
    revoked_by?: string | null
    revoke_reason?: string | null
    expires_at?: string | null
    print_count?: number | null
    last_printed_at?: string | null
    last_printed_by?: string | null
    created_at?: string | null
    updated_at?: string | null
  }
  Relationships: []
}
