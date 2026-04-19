/**
 * Environment Variable Validator
 * Validates required environment variables at build time
 * Prevents deployment with missing or invalid configuration
 */

import { logger } from './logger';

interface EnvConfig {
  /** Variable name */
  key: string;
  /** Human-readable description */
  description: string;
  /** Whether this variable is required */
  required: boolean;
  /** Validation function */
  validate?: (value: string) => boolean;
  /** Error message if validation fails */
  validationError?: string;
}

/**
 * Web application environment variables
 */
const WEB_ENV_CONFIG: EnvConfig[] = [
  {
    key: 'NEXT_PUBLIC_SUPABASE_URL',
    description: 'Supabase project URL',
    required: true,
    validate: (val) => val.startsWith('https://') && val.includes('.supabase.co'),
    validationError: 'Must be a valid Supabase URL',
  },
  {
    key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    description: 'Supabase anonymous key',
    required: true,
    validate: (val) => val.startsWith('eyJ'),
    validationError: 'Must be a valid JWT token',
  },
  {
    key: 'NEXT_PUBLIC_FIREBASE_CONFIG',
    description: 'Firebase configuration JSON',
    required: true,
    validate: (val) => {
      try {
        const config = JSON.parse(val);
        return !!(config.apiKey && config.projectId && config.databaseURL);
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          logger.warn('Failed to parse NEXT_PUBLIC_FIREBASE_CONFIG:', error);
        }
        return false;
      }
    },
    validationError: 'Must be valid JSON with apiKey, projectId, and databaseURL',
  },
  {
    key: 'NEXT_PUBLIC_API_URL',
    description: 'API base URL',
    required: true,
    validate: (val) => val.startsWith('http://') || val.startsWith('https://'),
    validationError: 'Must be a valid URL',
  },
];

/**
 * API application environment variables
 */
const API_ENV_CONFIG: EnvConfig[] = [
  {
    key: 'NODE_ENV',
    description: 'Node environment',
    required: true,
    validate: (val) => ['development', 'production', 'test'].includes(val),
    validationError: 'Must be development, production, or test',
  },
  {
    key: 'PORT',
    description: 'Server port',
    required: false,
    validate: (val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) < 65536,
    validationError: 'Must be a valid port number (1-65535)',
  },
  {
    key: 'SUPABASE_URL',
    description: 'Supabase project URL',
    required: true,
    validate: (val) => val.startsWith('https://') && val.includes('.supabase.co'),
    validationError: 'Must be a valid Supabase URL',
  },
  {
    key: 'SUPABASE_SERVICE_KEY',
    description: 'Supabase service role key (SECRET!)',
    required: true,
    validate: (val) => val.startsWith('eyJ') && val.length > 100,
    validationError: 'Must be a valid service role JWT token',
  },
  {
    key: 'TURSO_DATABASE_URL',
    description: 'Turso database URL',
    required: true,
    validate: (val) => val.startsWith('libsql://'),
    validationError: 'Must start with libsql://',
  },
  {
    key: 'TURSO_AUTH_TOKEN',
    description: 'Turso authentication token',
    required: true,
    validate: (val) => val.length > 20,
    validationError: 'Must be a valid Turso token',
  },
  {
    key: 'FIREBASE_CONFIG',
    description: 'Firebase service account JSON',
    required: true,
    validate: (val) => {
      try {
        const config = JSON.parse(val);
        return !!(
          config.type === 'service_account' &&
          config.project_id &&
          config.private_key &&
          config.client_email
        );
      } catch {
        return false;
      }
    },
    validationError: 'Must be valid service account JSON',
  },
  {
    key: 'WHATSAPP_API_KEY',
    description: 'WhatsApp Cloud API key',
    required: false,
  },
  {
    key: 'WHATSAPP_PHONE_NUMBER_ID',
    description: 'WhatsApp phone number ID',
    required: false,
  },
  {
    key: 'TWILIO_ACCOUNT_SID',
    description: 'Twilio account SID',
    required: false,
    validate: (val) => val.startsWith('AC'),
    validationError: 'Must start with AC',
  },
  {
    key: 'TWILIO_AUTH_TOKEN',
    description: 'Twilio auth token',
    required: false,
  },
];

/**
 * Validation result
 */
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate environment variables
 * 
 * @param config - Environment configuration to validate
 * @param env - Environment object (defaults to process.env)
 * @returns Validation result
 */
export function validateEnv(
  config: EnvConfig[],
  env: Record<string, string | undefined> = process.env
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const { key, description, required, validate, validationError } of config) {
    const value = env[key];

    // Check if required variable is missing
    if (required && !value) {
      errors.push(`❌ Missing required variable: ${key} (${description})`);
      continue;
    }

    // Skip validation if optional and not set
    if (!required && !value) {
      warnings.push(`⚠️  Optional variable not set: ${key} (${description})`);
      continue;
    }

    // Check if value is placeholder
    if (value && (value === 'xxxxx' || value.includes('xxxxx'))) {
      errors.push(`❌ Placeholder value detected: ${key} (${description})`);
      continue;
    }

    // Run custom validation
    if (value && validate && !validate(value)) {
      errors.push(
        `❌ Invalid value for ${key}: ${validationError || 'Validation failed'}`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate web application environment
 */
export function validateWebEnv(): ValidationResult {
  return validateEnv(WEB_ENV_CONFIG);
}

/**
 * Validate API application environment
 */
export function validateApiEnv(): ValidationResult {
  return validateEnv(API_ENV_CONFIG);
}

/**
 * Print validation results to console
 * 
 * @param result - Validation result
 * @param appName - Application name for display
 * @param options - Configuration options
 */
export function printValidationResults(
  result: ValidationResult,
  appName: string,
  options: { exitOnError?: boolean } = {}
): void {
  const { exitOnError = false } = options;
  
  logger.info(`\n🔍 Validating ${appName} environment variables...\n`);

  if (result.errors.length > 0) {
    console.error('❌ ERRORS:\n');
    result.errors.forEach((error) => console.error(`  ${error}`));
  }

  if (result.warnings.length > 0) {
    logger.warn('\n⚠️  WARNINGS:\n');
    result.warnings.forEach((warning) => logger.warn(`  ${warning}`));
  }

  if (result.valid) {
    logger.info('\n✅ All required environment variables are valid!\n');
  } else {
    logger.error('\n❌ Environment validation failed. Please fix the errors above.\n');
    console.error('💡 Tip: Copy .env.example and fill in the values.\n');
    
    if (exitOnError) {
      process.exit(1);
    }
  }
}

/**
 * Require environment variable (throws if missing)
 * Use this in application code to ensure critical variables are set
 * 
 * @example
 * ```ts
 * const apiKey = requireEnv('SUPABASE_SERVICE_KEY');
 * ```
 */
export function requireEnv(key: string): string {
  const value = process.env[key];
  
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\n` +
      `Please set this variable in your .env file.`
    );
  }
  
  return value;
}

/**
 * Get environment variable with default value
 * 
 * @example
 * ```ts
 * const port = getEnv('PORT', '4000');
 * ```
 */
export function getEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}
