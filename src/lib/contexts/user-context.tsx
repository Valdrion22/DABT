'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import type { User } from '@/lib/types/user';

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
        role: getRoleLabel(supabaseAuth.user.role),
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
      console.error('Error logging out:', error);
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
    student_affairs: 'Student Affairs',
    absence_officer: 'Absence Officer',
    yard_supervisor: 'Yard Supervisor',
    parent: 'Parent',
  };
  return roleMap[role] || 'Teacher';
}
