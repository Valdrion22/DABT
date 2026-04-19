'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import type { User } from '@/lib/types/user';
import { logger } from '@/lib/utils/logger';

interface UserContextValue {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const supabaseAuth = useSupabaseAuth();

  useEffect(() => {
    if (supabaseAuth.user) {
      // Use English name if available, fallback to Arabic name
      const displayName = supabaseAuth.user.fullNameEn || supabaseAuth.user.fullNameAr || 'User';
      
      setUser({
        id: supabaseAuth.user.id,
        name: displayName,
        nameAr: supabaseAuth.user.fullNameAr || supabaseAuth.user.fullNameEn || 'مستخدم',
        role: getRoleLabel(supabaseAuth.user.role),
        roleAr: getRoleLabelAr(supabaseAuth.user.role),
        email: supabaseAuth.user.email || '',
        avatarUrl: supabaseAuth.user.avatarUrl,
        isOnline: true,
      });
    } else {
      setUser(null);
    }
  }, [supabaseAuth.user]);

  const logout = async () => {
    try {
      await supabaseAuth.signOut();
      setUser(null);
      router.push('/login');
    } catch (error) {
      logger.error('Error logging out:', error);
      throw error;
    }
  };

  const refreshUser = async () => {
    await supabaseAuth.refreshSession();
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading: supabaseAuth.loading,
        logout,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

function getRoleLabel(role: string): string {
  const roleMap: Record<string, string> = {
    teacher: 'Teacher',
    principal: 'Principal',
    vice_principal: 'Vice Principal',
    assistant_principal: 'Assistant Principal',
    student_affairs: 'Student Affairs',
    attendance_officer: 'Attendance Officer',
    absence_officer: 'Absence Officer',
    activities_specialist: 'Activities Specialist',
    yard_supervisor: 'Yard Supervisor',
    parent: 'Parent',
    staff: 'Staff',
    admin: 'Admin',
  };
  return roleMap[role] || 'Teacher';
}

function getRoleLabelAr(role: string): string {
  const roleMap: Record<string, string> = {
    teacher: 'معلم',
    principal: 'مدير',
    vice_principal: 'نائب المدير',
    assistant_principal: 'مساعد المدير',
    student_affairs: 'شؤون الطلاب',
    attendance_officer: 'مسؤول الحضور',
    absence_officer: 'مسؤول الغياب',
    activities_specialist: 'أخصائي الأنشطة',
    yard_supervisor: 'مشرف الساحة',
    parent: 'ولي أمر',
    staff: 'موظف',
    admin: 'مسؤول',
  };
  return roleMap[role] || 'معلم';
}
