import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface AuthenticatedUser {
  id: string;
  schoolId: string;
  email: string;
}

class AuthService {
  private supabase = createClient();

  async getCurrentUser(): Promise<User | null> {
    const { data: { user }, error } = await this.supabase.auth.getUser();
    
    if (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
    
    return user;
  }

  async getAuthenticatedUserWithSchool(): Promise<AuthenticatedUser> {
    const user = await this.getCurrentUser();
    
    if (!user) {
      throw new Error('Not authenticated');
    }

    const { data: userData, error } = await this.supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single<{ school_id: string }>();

    if (error) {
      throw new Error(`Failed to fetch user data: ${error.message}`);
    }

    if (!userData?.school_id) {
      throw new Error('User school not found');
    }

    return {
      id: user.id,
      schoolId: userData.school_id,
      email: user.email || '',
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw new Error(`Sign out failed: ${error.message}`);
    }
  }
}

export const authService = new AuthService();
