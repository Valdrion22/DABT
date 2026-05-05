'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { parseUser, isRelevantAuthEvent, shouldRedirectToLogin, shouldRedirectToDashboard } from '@/lib/auth';
import type { AuthHook, AuthUser } from '@/lib/auth';
import type { Session } from '@supabase/supabase-js';

export function useSupabaseAuth(): AuthHook {
  const router = useRouter();
  // Use singleton client directly (no useMemo needed)
  const supabase = createClient();
  
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Prevent double initialization in React Strict Mode
    if (initialized) {
      console.log('🔐 useSupabaseAuth: Already initialized, skipping');
      return;
    }
    
    console.log('🔐 useSupabaseAuth: Initializing...');
    let mounted = true;
    setInitialized(true);
    
    const initAuth = async () => {
      try {
        console.log('🔐 useSupabaseAuth: Getting session from Supabase...');
        
        // Get session without timeout - let Supabase handle it properly
        let sessionResult;
        try {
          sessionResult = await supabase.auth.getSession();
          console.log('✅ useSupabaseAuth: getSession succeeded');
        } catch (error) {

          console.error('❌ useSupabaseAuth: getSession failed:', error);
          // Don't fallback to localStorage - let auth fail properly
          sessionResult = { data: { session: null }, error };
        }
        
        if (!mounted) return;
        
        const currentSession = sessionResult?.data?.session || null;
        console.log('🔐 useSupabaseAuth: Session retrieved:', !!currentSession);
        setSession(currentSession);
        
        if (currentSession) {
          console.log('🔐 useSupabaseAuth: Parsing user...');
          const parsedUser = await parseUser(supabase, currentSession.user, currentSession);
          if (mounted) {
            console.log('🔐 useSupabaseAuth: User parsed:', !!parsedUser);
            setUser(parsedUser);
          }
        } else {
          console.log('🔐 useSupabaseAuth: No session found');
          setUser(null);
        }
        
        console.log('✅ useSupabaseAuth: Initialization complete');
      } catch (error) {

        console.error('❌ useSupabaseAuth: Initialization error:', error);
        if (mounted) {
          // Even on error, stop loading to prevent infinite spinner
          setSession(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          console.log('🔐 useSupabaseAuth: Setting loading to false');
          setLoading(false);
        }
      }
    };

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log('🔐 Auth state change:', event);
        
        if (!mounted) return;
        
        if (isRelevantAuthEvent(event)) {
          setSession(currentSession);
          const parsedUser = await parseUser(supabase, currentSession?.user || null, currentSession);
          if (mounted) {
            setUser(parsedUser);
            setLoading(false);
          }
        }

        // Only redirect to login on sign out
        if (shouldRedirectToLogin(event)) {
          router.push('/login');
        }

        // Don't auto-redirect to dashboard here - let pages handle it
        // This prevents conflicts with page-level redirects
      }
    );

    // Initialize auth
    initAuth();
    
    return () => {
      subscription.unsubscribe();
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once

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

  const switchRole = async (newRole: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newRole })
      });

      if (!response.ok) {
        console.error('Failed to switch role');
        return false;
      }

      // Refresh session to get updated user data
      await refreshSession();
      return true;
    } catch (error) {

      console.error('Error switching role:', error);
      return false;
    }
  };

  return { user, session, loading, signOut, refreshSession, switchRole };
}
