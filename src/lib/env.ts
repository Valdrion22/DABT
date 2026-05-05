/**
 * Environment Variable Validation
 *
 * Validates runtime configuration used across the app.
 */

interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  NEXT_PUBLIC_DEV_MODE: boolean;

  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;

  // Server-only cache/backing services
  TURSO_URL: string;
  TURSO_TOKEN: string;
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;

  // Optional public config
  NEXT_PUBLIC_FIREBASE_CONFIG: string;
  NEXT_PUBLIC_API_URL: string;
  NEXT_PUBLIC_VERCEL_ENV: string;
}

function parseBoolean(value: string | undefined): boolean {
  return value === 'true';
}

function validateNodeEnv(value: string | undefined): 'development' | 'production' | 'test' {
  if (value === 'production' || value === 'test') return value;
  return 'development';
}

function requireInProduction(name: string, value: string | undefined): string {
  if (process.env.NODE_ENV === 'production' && (!value || value.includes('placeholder'))) {
    throw new Error(`CRITICAL: ${name} is required in production.`);
  }

  return value || '';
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

    TURSO_URL: process.env.TURSO_URL || '',
    TURSO_TOKEN: process.env.TURSO_TOKEN || '',
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || '',
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || '',

    NEXT_PUBLIC_FIREBASE_CONFIG: process.env.NEXT_PUBLIC_FIREBASE_CONFIG || '{}',
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV || '',
  };

  if (env.NODE_ENV === 'production' && env.NEXT_PUBLIC_DEV_MODE) {
    throw new Error(
      'CRITICAL: NEXT_PUBLIC_DEV_MODE=true is forbidden in production. ' +
      'Set NEXT_PUBLIC_DEV_MODE=false for production deployments.'
    );
  }

  return env;
}

export const env = buildEnvConfig();

export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
export const isDevMode = env.NEXT_PUBLIC_DEV_MODE;
