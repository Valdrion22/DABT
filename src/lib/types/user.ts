/**
 * User Type Definitions
 * Shared types for user data across the application
 */

/**
 * Complete user profile data
 */
export interface User {
  /** Unique user identifier */
  id: string;
  /** Full name (Arabic or English) */
  name: string;
  /** Arabic name */
  nameAr?: string;
  /** User role (e.g., Teacher, Principal, Student Affairs) */
  role: string;
  /** Arabic role */
  roleAr?: string;
  /** Email address */
  email: string;
  /** Optional avatar image URL */
  avatarUrl?: string;
  /** Online status indicator */
  isOnline?: boolean;
}

/**
 * Minimal user data required for avatar display
 */
export interface UserAvatarData {
  /** Full name for initials generation */
  name: string;
  /** Optional avatar image URL */
  avatarUrl?: string;
}

/**
 * User session data from authentication
 */
export interface UserSession {
  /** User ID */
  userId: string;
  /** School ID (UUID - null if not assigned to a school yet) */
  schoolId: string | null;
  /** User role */
  role: 'teacher' | 'principal' | 'vice_principal' | 'assistant_principal' | 'student_affairs' | 'attendance_officer' | 'absence_officer' | 'activities_specialist' | 'yard_supervisor' | 'parent' | 'staff' | 'admin';
  /** Person ID (for teachers/staff) - can be UUID string or integer */
  personId?: string | number;
}

/**
 * User database record from Supabase
 */
export interface UserRecord {
  id: string;
  school_id: string;
  role: UserSession['role'];
  person_id: number | null;
  email: string;
  full_name_en: string;
  full_name_ar: string;
  photo_url: string | null;
  phone: string | null;
  is_active: boolean;
  is_locked: boolean;
  locked_at: string | null;
  locked_reason: string | null;
  last_login_at: string | null;
  failed_login_attempts: number;
  last_failed_login_at: string | null;
  preferred_language: 'ar' | 'en';
  theme: 'light' | 'dark' | 'auto';
  created_at: string;
  updated_at: string;
  created_by: string | null;
  schools?: {
    name_ar: string;
    name_en: string | null;
  };
}
