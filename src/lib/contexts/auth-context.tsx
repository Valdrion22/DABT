'use client';

import { createContext, useContext, ReactNode, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { User, UserSession } from '@/lib/types/user';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import { logger } from '@/lib/utils/logger';

export type AppRole = UserSession['role'];

interface AuthContextValue {
  user: User | null;
  session: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ROLE_DISPLAY_LABELS: Record<AppRole, string> = {
  teacher: 'Teacher',
  principal: 'Principal',
  vice_principal: 'Vice Principal',
  assistant_principal: 'Assistant Principal',
  student_affairs: 'Student Affairs',
  attendance_officer: 'Attendance Officer',
  activities_specialist: 'Activities Specialist',
  yard_supervisor: 'Yard Supervisor',
  parent: 'Parent',
  staff: 'Staff',
  admin: 'Admin',
};

const ROLE_DISPLAY_LABELS_AR: Record<AppRole, string> = {
  teacher: 'معلم',
  principal: 'مدير',
  vice_principal: 'نائب المدير',
  assistant_principal: 'مساعد المدير',
  student_affairs: 'شؤون الطلاب',
  attendance_officer: 'مسؤول الحضور',
  activities_specialist: 'أخصائي الأنشطة',
  yard_supervisor: 'مشرف الساحة',
  parent: 'ولي أمر',
  staff: 'موظف',
  admin: 'مسؤول',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const supabaseAuth = useSupabaseAuth();

  // Remove aggressive redirect - let middleware and page-level auth handle redirects
  // This was causing premature sign-outs during session refresh

  const signOut = useCallback(async () => {
    try {
      await supabaseAuth.signOut();
      router.push('/login');
    } catch (error) {
      logger.error('Sign out error:', error);
      window.location.href = '/login';
    }
  }, [supabaseAuth, router]);

  let user: User | null = null;
  let session: UserSession | null = null;
  let isAuthenticated = false;

  if (supabaseAuth.user) {
    const userRole = (supabaseAuth.user.role as AppRole) || 'staff';
    user = {
      id: supabaseAuth.user.id,
      name: supabaseAuth.user.fullNameEn || supabaseAuth.user.fullNameAr || 'User',
      nameAr: supabaseAuth.user.fullNameAr || supabaseAuth.user.fullNameEn || 'مستخدم',
      role: ROLE_DISPLAY_LABELS[userRole],
      roleAr: ROLE_DISPLAY_LABELS_AR[userRole],
      email: supabaseAuth.user.email || '',
      avatarUrl: supabaseAuth.user.avatarUrl,
      isOnline,
    };

    session = {
      userId: supabaseAuth.user.id,
      schoolId: supabaseAuth.user.schoolId,
      role: userRole,
      personId: supabaseAuth.user.personId,
    };
    isAuthenticated = true;
    
    // Debug log to verify session data
    console.log('🔐 Auth Context Session:', {
      userId: session.userId,
      personId: session.personId,
      role: session.role,
      schoolId: session.schoolId
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading: supabaseAuth.loading,
        isAuthenticated,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function useRequireAuth(): AuthContextValue & { user: User | null; session: UserSession | null } {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      router.push('/login');
    }
  }, [auth.isLoading, auth.isAuthenticated, router]);

  return auth as AuthContextValue & { user: User | null; session: UserSession | null };
}
