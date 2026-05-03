import type { Session } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
  role: string; // Current active role (for backward compatibility)
  roles?: string[]; // All available roles
  activeRole?: string; // Currently selected role
  schoolId: string;
  personId: string | number;
  fullNameAr: string;
  fullNameEn?: string;
  schoolNameAr?: string;
  schoolNameEn?: string;
  avatarUrl?: string;
}

export interface AuthState {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
}

export interface AuthActions {
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  switchRole?: (newRole: string) => Promise<boolean>;
}

export type AuthHook = AuthState & AuthActions;
