/**
 * Users Table Types
 */

import type { UserRole } from './base';

export type UsersTable = {
  Row: {
    id: string
    school_id: string
    role: UserRole
    person_id: number | null
    email: string | null
    full_name_en: string
    full_name_ar: string
    photo_url: string | null
    phone: string | null
    is_active: boolean
    is_locked: boolean
    locked_at: string | null
    locked_reason: string | null
    last_login_at: string | null
    failed_login_attempts: number
    last_failed_login_at: string | null
    preferred_language: string | null
    theme: string | null
    created_at: string
    updated_at: string
    created_by: string | null
    username: string | null
    deleted_at: string | null
    deleted_by: string | null
    person_type: string | null
    roles: UserRole[] | null
    active_role: UserRole | null
    is_first_login: boolean | null
    must_change_password: boolean | null
    must_complete_profile: boolean | null
    profile_completed_at: string | null
  }
  Insert: {
    id: string
    school_id: string
    role?: UserRole
    person_id?: number | null
    email?: string | null
    full_name_en: string
    full_name_ar: string
    photo_url?: string | null
    phone?: string | null
    is_active?: boolean
    is_locked?: boolean
    locked_at?: string | null
    locked_reason?: string | null
    last_login_at?: string | null
    failed_login_attempts?: number
    last_failed_login_at?: string | null
    preferred_language?: string | null
    theme?: string | null
    created_at?: string
    updated_at?: string
    created_by?: string | null
    username?: string | null
    deleted_at?: string | null
    deleted_by?: string | null
    person_type?: string | null
    roles?: UserRole[] | null
    active_role?: UserRole | null
    is_first_login?: boolean | null
    must_change_password?: boolean | null
    must_complete_profile?: boolean | null
    profile_completed_at?: string | null
  }
  Update: {
    id?: string
    school_id?: string
    role?: UserRole
    person_id?: number | null
    email?: string | null
    full_name_en?: string
    full_name_ar?: string
    photo_url?: string | null
    phone?: string | null
    is_active?: boolean
    is_locked?: boolean
    locked_at?: string | null
    locked_reason?: string | null
    last_login_at?: string | null
    failed_login_attempts?: number
    last_failed_login_at?: string | null
    preferred_language?: string | null
    theme?: string | null
    created_at?: string
    updated_at?: string
    created_by?: string | null
    username?: string | null
    deleted_at?: string | null
    deleted_by?: string | null
    person_type?: string | null
    roles?: UserRole[] | null
    active_role?: UserRole | null
    is_first_login?: boolean | null
    must_change_password?: boolean | null
    must_complete_profile?: boolean | null
    profile_completed_at?: string | null
  }
  Relationships: []
}
