'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { parseUser, isRelevantAuthEvent, shouldRedirectToLogin, shouldRedirectToDashboard } from '@/lib/auth';
import type { AuthHook, AuthUser } from '@/lib/auth';
import type { Session } from '@supabase/supabase-js';

export function useSupabaseAuth(): AuthHook {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        const parsedUser = await parseUser(supabase, currentSession?.user || null, currentSession);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log('Auth state changed:', event);
        
        if (isRelevantAuthEvent(event)) {
          setSession(currentSession);
          const parsedUser = await parseUser(supabase, currentSession?.user || null, currentSession);
          setUser(parsedUser);
          setLoading(false);
        }

        // Only redirect to login on sign out
        if (shouldRedirectToLogin(event)) {
          router.push('/login');
        }

        // Don't auto-redirect to dashboard here - let pages handle it
        // This prevents conflicts with page-level redirects
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase, router]);

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const refreshSession = async () => {
    try {
      const { data: { session: newSession } } = await supabase.auth.refreshSession();
      setSession(newSession);
      const parsedUser = await parseUser(supabase, newSession?.user || null, newSession);
      setUser(parsedUser);
    } catch (error) {
      console.error('Error refreshing session:', error);
    }
  };

  return { user, session, loading, signOut, refreshSession };
}
