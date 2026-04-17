/**
 * Supabase Admin Client
 * 
 * ⚠️ FOR SCRIPTS AND MIGRATIONS ONLY ⚠️
 * 
 * This client uses the service role key which bypasses Row-Level Security (RLS).
 * It should NEVER be used in application code (API routes, server actions, components).
 * 
 * Use cases:
 * - Database migrations
 * - Seed scripts
 * - Administrative CLI tools
 * - Batch operations that need to bypass RLS
 * 
 * For application code, use:
 * - Client-side: @/lib/supabase/client
 * - Server-side: @/lib/supabase/server
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

let supabaseAdmin: ReturnType<typeof createClient<Database>> | null = null;

/**
 * Get Supabase admin client with service role key
 * 
 * ⚠️ WARNING: This bypasses all RLS policies!
 * Only use in scripts and migrations, never in application code.
 * 
 * @returns Supabase admin client
 * @throws Error if environment variables are missing
 */
export function getSupabaseAdmin() {
  if (supabaseAdmin) {
    return supabaseAdmin;
  }

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_SERVICE_KEY are required for admin operations. ' +
      'These should only be used in scripts, not in application code.'
    );
  }

  supabaseAdmin = createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseAdmin;
}
