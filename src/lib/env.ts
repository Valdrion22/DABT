/**
 * Environment Variable Validation
 *
 * Validates all environment variables at startup using runtime checks.
 * Since zod is not in the web package dependencies, this uses plain TypeScript
 * validation that is equally strict.
 *
 * IMPORTANT: This module is imported early in the app lifecycle.
 * It will throw on missing CRITICAL variables in production.
 */

// =====================================================
// SCHEMA DEFINITIONS
// =====================================================

interface EnvConfig {
  // App mode
  NODE_ENV: 'development' | 'production' | 'test';
  NEXT_PUBLIC_DEV_MODE: boolean;

  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;

  // Turso (optional)
  NEXT_PUBLIC_TURSO_DATABASE_URL: string;
  NEXT_PUBLIC_TURSO_AUTH_TOKEN: string;

  // Firebase (optional)
  NEXT_PUBLIC_FIREBASE_CONFIG: string;

  // Upstash (optional)
  NEXT_PUBLIC_UPSTASH_REDIS_REST_URL: string;
  NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN: string;

  // API
  NEXT_PUBLIC_API_URL: string;

  // Vercel
  NEXT_PUBLIC_VERCEL_ENV: string;
}

// =====================================================
// VALIDATION
// =====================================================

function parseBoolean(value: string | undefined): boolean {
  return value === 'true';
}

function requireInProduction(name: string, value: string | undefined): string {
  if (process.env.NODE_ENV === 'production') {
    if (!value || value.includes('placeholder')) {
      throw new Error(
        `CRITICAL: ${name} is required in production.`
      );
    }
  }
  return value || '';
}

function validateNodeEnv(value: string | undefined): 'development' | 'production' | 'test' {
  if (value === 'production' || value === 'test') return value;
  return 'development';
}

function buildEnvConfig(): EnvConfig {
  const env: EnvConfig = {
    NODE_ENV: validateNodeEnv(process.env.NODE_ENV),
    NEXT_PUBLIC_DEV_MODE: parseBoolean(process.env.NEXT_PUBLIC_DEV_MODE),

    NEXT_PUBLIC_SUPABASE_URL: requireInProduction(
      'NEXT_PUBLIC_SUPABASE_URL',
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: requireInProduction(
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),

    NEXT_PUBLIC_TURSO_DATABASE_URL: process.env.NEXT_PUBLIC_TURSO_DATABASE_URL || '',
    NEXT_PUBLIC_TURSO_AUTH_TOKEN: process.env.NEXT_PUBLIC_TURSO_AUTH_TOKEN || '',
    NEXT_PUBLIC_FIREBASE_CONFIG: process.env.NEXT_PUBLIC_FIREBASE_CONFIG || '{}',
    NEXT_PUBLIC_UPSTASH_REDIS_REST_URL: process.env.NEXT_PUBLIC_UPSTASH_REDIS_REST_URL || '',
    NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN: process.env.NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN || '',
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV || '',
  };

  // CRITICAL: Block dev mode in production
  if (env.NODE_ENV === 'production' && env.NEXT_PUBLIC_DEV_MODE) {
    throw new Error(
      'CRITICAL: NEXT_PUBLIC_DEV_MODE=true is forbidden in production. ' +
      'Set NEXT_PUBLIC_DEV_MODE=false for production deployments.'
    );
  }

  return env;
}

// =====================================================
// EXPORTS
// =====================================================

/** Validated environment configuration. Throws on invalid state. */
export const env = buildEnvConfig();

/** Convenience helpers */
export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
export const isDevMode = env.NEXT_PUBLIC_DEV_MODE;
