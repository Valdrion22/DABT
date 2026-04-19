/**
 * Supabase Authentication Module
 * 
 * Handles authentication with Supabase Auth
 * For local development, this module provides mock implementations
 */

const DEV_MODE = process.env.NODE_ENV === 'development';

export interface AuthSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'teacher' | 'principal';
    schoolId: number;
    personId: number;
  };
  accessToken: string;
  refreshToken: string;
}

/**
 * Get current session
 * In dev mode, returns mock session
 */
export async function getCurrentSession(): Promise<AuthSession | null> {
  if (DEV_MODE) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Dev auth path must not run in production');
    }
    
    return {
      user: {
        id: 'dev-user-1',
        email: 'teacher@school.om',
        name: 'أحمد المعلم',
        role: 'teacher',
        schoolId: 1,
        personId: 123,
      },
      accessToken: crypto.randomUUID(),
      refreshToken: crypto.randomUUID(),
    };
  }

  // TODO: Implement real Supabase auth when configured
  return null;
}

/**
 * Sign out
 * In dev mode, just logs the action
 */
export async function signOut(): Promise<void> {
  if (DEV_MODE) {
    console.log('Dev mode: Sign out');
    return;
  }

  // TODO: Implement real Supabase sign out when configured
}

/**
 * Listen for auth state changes
 * In dev mode, returns a no-op unsubscribe function
 */
export function onAuthStateChange(
  callback: (session: AuthSession | null) => void
): { unsubscribe: () => void } {
  if (DEV_MODE) {
    // In dev mode, immediately call with mock session
    setTimeout(() => {
      callback({
        user: {
          id: 'dev-user-1',
          email: 'teacher@school.om',
          name: 'أحمد المعلم',
          role: 'teacher',
          schoolId: 1,
          personId: 123,
        },
        accessToken: crypto.randomUUID(),
        refreshToken: crypto.randomUUID(),
      });
    }, 0);

    return {
      unsubscribe: () => {
        console.log('Dev mode: Unsubscribe from auth changes');
      },
    };
  }

  // TODO: Implement real Supabase auth listener when configured
  return {
    unsubscribe: () => {},
  };
}
