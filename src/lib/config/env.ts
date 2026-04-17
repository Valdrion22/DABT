/**
 * Environment Configuration
 * Centralized environment variable access with validation
 */

/**
 * Get Supabase configuration
 * @throws Error if Supabase credentials are missing
 */
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Supabase credentials missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
    );
  }

  return {
    url,
    anonKey,
  };
}
