/**
 * API Error Handling
 * 
 * Production-grade error handling for Supabase operations
 * Provides consistent error responses and user-friendly messages
 */

/**
 * API Error Types
 */
export enum APIErrorCode {
  // Authentication Errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  
  // Validation Errors
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT = 'INVALID_FORMAT',
  
  // Resource Errors
  NOT_FOUND = 'NOT_FOUND',
  ALREADY_EXISTS = 'ALREADY_EXISTS',
  CONFLICT = 'CONFLICT',
  
  // Database Errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  QUERY_FAILED = 'QUERY_FAILED',
  CONSTRAINT_VIOLATION = 'CONSTRAINT_VIOLATION',
  
  // Network Errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  
  // Server Errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  
  // Business Logic Errors
  BUSINESS_RULE_VIOLATION = 'BUSINESS_RULE_VIOLATION',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
}

/**
 * API Error Class
 */
export class APIError extends Error {
  code: APIErrorCode;
  statusCode: number;
  details?: any;
  timestamp: string;

  constructor(
    code: APIErrorCode,
    message: string,
    statusCode: number = 500,
    details?: any
  ) {
    super(message);
    this.name = 'APIError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();

    // Maintains proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, APIError);
    }
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        statusCode: this.statusCode,
        details: this.details,
        timestamp: this.timestamp,
      },
    };
  }
}

/**
 * Error Response Type
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: APIErrorCode;
    message: string;
    details?: any;
  };
}

/**
 * Success Response Type
 */
export interface SuccessResponse<T = any> {
  success: true;
  data: T;
  meta?: {
    count?: number;
    page?: number;
    pageSize?: number;
    hasMore?: boolean;
  };
}

/**
 * API Response Type
 */
export type APIResponse<T = any> = SuccessResponse<T> | ErrorResponse;

/**
 * Create Success Response
 */
export function createSuccessResponse<T>(
  data: T,
  meta?: SuccessResponse<T>['meta']
): SuccessResponse<T> {
  return {
    success: true,
    data,
    ...(meta && { meta }),
  };
}

/**
 * Create Error Response
 */
export function createErrorResponse(
  code: APIErrorCode,
  message: string,
  details?: any
): ErrorResponse {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
}

/**
 * Parse Supabase Error
 * Converts Supabase errors to APIError
 */
export function parseSupabaseError(error: any): APIError {
  // Authentication errors
  if (error.message?.includes('JWT') || error.message?.includes('auth')) {
    return new APIError(
      APIErrorCode.UNAUTHORIZED,
      'Authentication required',
      401,
      error
    );
  }

  // Not found errors
  if (error.code === 'PGRST116' || error.message?.includes('not found')) {
    return new APIError(
      APIErrorCode.NOT_FOUND,
      'Resource not found',
      404,
      error
    );
  }

  // Constraint violations
  if (error.code?.startsWith('23')) {
    return new APIError(
      APIErrorCode.CONSTRAINT_VIOLATION,
      'Database constraint violation',
      400,
      error
    );
  }

  // RLS policy violations
  if (error.message?.includes('policy')) {
    return new APIError(
      APIErrorCode.FORBIDDEN,
      'Access denied',
      403,
      error
    );
  }

  // Default database error
  return new APIError(
    APIErrorCode.DATABASE_ERROR,
    error.message || 'Database operation failed',
    500,
    error
  );
}

/**
 * Handle API Error
 * Centralized error handling with logging
 */
export function handleAPIError(error: unknown): ErrorResponse {
  // Already an APIError
  if (error instanceof APIError) {
    logError(error);
    return createErrorResponse(error.code, error.message, error.details);
  }

  // Supabase error
  if (error && typeof error === 'object' && 'code' in error) {
    const apiError = parseSupabaseError(error);
    logError(apiError);
    return createErrorResponse(apiError.code, apiError.message, apiError.details);
  }

  // Standard Error
  if (error instanceof Error) {
    const apiError = new APIError(
      APIErrorCode.INTERNAL_ERROR,
      error.message,
      500
    );
    logError(apiError);
    return createErrorResponse(apiError.code, apiError.message);
  }

  // Unknown error
  const apiError = new APIError(
    APIErrorCode.INTERNAL_ERROR,
    'An unexpected error occurred',
    500
  );
  logError(apiError);
  return createErrorResponse(apiError.code, apiError.message);
}

/**
 * Log Error
 * Logs errors to console and monitoring service
 */
function logError(error: APIError): void {
  // Console logging
  console.error('[API Error]', {
    code: error.code,
    message: error.message,
    statusCode: error.statusCode,
    details: error.details,
    timestamp: error.timestamp,
    stack: error.stack,
  });

  // In production, send to monitoring service
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error);
    // Example: LogRocket.captureException(error);
  }
}

/**
 * Validate Required Fields
 * Throws error if required fields are missing
 */
export function validateRequiredFields<T extends Record<string, any>>(
  data: T,
  requiredFields: Array<keyof T>
): void {
  const missingFields = requiredFields.filter(field => {
    const value = data[field];
    return value === undefined || value === null || value === '';
  });

  if (missingFields.length > 0) {
    throw new APIError(
      APIErrorCode.MISSING_REQUIRED_FIELD,
      `Missing required fields: ${missingFields.join(', ')}`,
      400,
      { missingFields }
    );
  }
}

/**
 * Validate Input Format
 * Validates input against a schema
 */
export function validateInputFormat<T>(
  data: any,
  validator: (data: any) => data is T,
  errorMessage: string = 'Invalid input format'
): asserts data is T {
  if (!validator(data)) {
    throw new APIError(
      APIErrorCode.INVALID_FORMAT,
      errorMessage,
      400
    );
  }
}

/**
 * Assert Authorized
 * Throws error if user is not authorized
 */
export function assertAuthorized(
  condition: boolean,
  message: string = 'Unauthorized access'
): asserts condition {
  if (!condition) {
    throw new APIError(
      APIErrorCode.UNAUTHORIZED,
      message,
      401
    );
  }
}

/**
 * Assert Exists
 * Throws error if resource doesn't exist
 */
export function assertExists<T>(
  value: T | null | undefined,
  resourceName: string = 'Resource'
): asserts value is T {
  if (value === null || value === undefined) {
    throw new APIError(
      APIErrorCode.NOT_FOUND,
      `${resourceName} not found`,
      404
    );
  }
}

/**
 * Assert Valid
 * Throws error if condition is not met
 */
export function assertValid(
  condition: boolean,
  message: string,
  code: APIErrorCode = APIErrorCode.INVALID_INPUT
): asserts condition {
  if (!condition) {
    throw new APIError(code, message, 400);
  }
}

/**
 * Retry with Exponential Backoff
 * Retries failed operations with increasing delays
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on client errors (4xx)
      if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
        throw error;
      }

      // Calculate delay with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      
      // Don't wait on last attempt
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Operation failed after retries');
}

/**
 * Safe Async Handler
 * Wraps async functions with error handling
 */
export function safeAsync<T extends any[], R>(
  fn: (...args: T) => Promise<R>
): (...args: T) => Promise<APIResponse<R>> {
  return async (...args: T): Promise<APIResponse<R>> => {
    try {
      const result = await fn(...args);
      return createSuccessResponse(result);
    } catch (error) {
      return handleAPIError(error);
    }
  };
}
