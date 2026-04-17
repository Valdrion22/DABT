import type { Session } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
  role: string;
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
}

export type AuthHook = AuthState & AuthActions;
