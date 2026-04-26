/**
 * Supabase Service Role Client
 * 
 * ADMIN CLIENT - Use with caution!
 * 
 * This client bypasses Row-Level Security (RLS) and has full database access.
 * Only use for:
 * - System operations that need to bypass RLS
 * - Background jobs and cron tasks
 * - Admin operations that require elevated privileges
 * 
 * DO NOT use for regular user operations - use @/lib/supabase/server instead
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

/**
 * Creates a Supabase client with service role privileges
 * 
 * WARNING: This client bypasses ALL Row-Level Security policies
 * Use only when absolutely necessary
 * 
 * @returns Supabase client with admin privileges
 * @throws Error if service role key is missing
 */
export function createServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'Missing Supabase service role credentials. Please check your .env file.'
    );
  }

  return createSupabaseClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
