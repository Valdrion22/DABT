/**
 * Environment Validator
 * 
 * Validates environment configuration at application startup
 * Prevents common misconfigurations and security issues
 */

import { configService } from '../services/config.service';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate environment configuration
 * Throws error if critical issues are found
 */
export function validateEnvironment(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Get environment info
  const isProduction = process.env.NODE_ENV === 'production';
  const isStaging = process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview';
  // CRITICAL: Dev mode in production
  if (isProduction && process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
    errors.push(
      '🚨 CRITICAL: Dev mode is enabled in production! ' +
      'Set NEXT_PUBLIC_DEV_MODE=false immediately.'
    );
  }

  // CRITICAL: Missing Supabase config in production
  if (isProduction || isStaging) {
    if (!configService.isSupabaseConfigured()) {
      errors.push(
        '🚨 CRITICAL: Supabase is not configured! ' +
        'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
      );
    }
  }

  // WARNING: Missing optional services
  if (!configService.isTursoConfigured()) {
    warnings.push(
      '⚠️  WARNING: Turso is not configured. ' +
      'Edge performance will be limited. ' +
      'Set NEXT_PUBLIC_TURSO_DATABASE_URL and NEXT_PUBLIC_TURSO_AUTH_TOKEN.'
    );
  }

    // Firebase has been removed from the app
    // if (!configService.isFirebaseConfigured()) {
    //   warnings.push(
    //     '⚠️  WARNING: Firebase is not configured. ' +
    //     'Real-time features will be disabled. ' +
    //     'Set NEXT_PUBLIC_FIREBASE_CONFIG.'
    //   );
    // }

  if (!configService.isUpstashConfigured()) {
    warnings.push(
      '⚠️  WARNING: Upstash is not configured. ' +
      'Caching and rate limiting will be disabled. ' +
      'Set NEXT_PUBLIC_UPSTASH_REDIS_REST_URL and NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN.'
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Log validation results
 */
export function logValidationResults(result: ValidationResult): void {
  if (result.errors.length > 0) {
    console.error('\n❌ Environment Validation Failed:\n');
    result.errors.forEach(error => console.error(`  ${error}`));
    console.error('\n');
  }

  if (result.warnings.length > 0) {
    console.warn('\n⚠️  Environment Warnings:\n');
    result.warnings.forEach(warning => console.warn(`  ${warning}`));
    console.warn('\n');
  }

  if (result.valid && result.warnings.length === 0) {
    console.info('✅ Environment validation passed\n');
  }
}

/**
 * Validate and throw if critical errors
 * Call this at application startup
 */
export function validateAndThrow(): void {
  const result = validateEnvironment();
  logValidationResults(result);

  if (!result.valid) {
    throw new Error(
      'Environment validation failed. Fix the errors above and restart the application.'
    );
  }
}

/**
 * Get environment summary for debugging
 */
export function getEnvironmentSummary(): Record<string, unknown> {
  return {
    nodeEnv: process.env.NODE_ENV,
    vercelEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
    devMode: process.env.NEXT_PUBLIC_DEV_MODE === 'true',
    supabaseConfigured: configService.isSupabaseConfigured(),
    tursoConfigured: configService.isTursoConfigured(),
    firebaseConfigured: configService.isFirebaseConfigured(),
    upstashConfigured: configService.isUpstashConfigured(),
  };
}
