/**
 * Error Type Definitions
 * Structured error handling across the application
 */

/**
 * Base application error interface
 */
export interface AppError {
  /** Error code for tracking and debugging */
  code: string;
  /** Human-readable error message */
  message: string;
  /** Optional additional error details */
  details?: unknown;
}

/**
 * Logout-specific error class
 */
export class LogoutError extends Error implements AppError {
  constructor(
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'LogoutError';
    
    // Maintains proper stack trace for where error was thrown (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, LogoutError);
    }
  }
}

/**
 * Authentication error class
 */
export class AuthError extends Error implements AppError {
  constructor(
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AuthError';
    
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AuthError);
    }
  }
}

/**
 * Network error class
 */
export class NetworkError extends Error implements AppError {
  constructor(
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'NetworkError';
    
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, NetworkError);
    }
  }
}

/**
 * Format any error into structured AppError format
 * 
 * @param error - Error of any type
 * @returns Structured AppError object
 * 
 * @example
 * try {
 *   await riskyOperation();
 * } catch (error) {
 *   const appError = formatError(error);
 *   console.error(appError.code, appError.message);
 * }
 */
export function formatError(error: unknown): AppError {
  // Already a structured app error
  if (error instanceof LogoutError || 
      error instanceof AuthError || 
      error instanceof NetworkError) {
    return error;
  }
  
  // Standard Error object
  if (error instanceof Error) {
    return {
      code: 'UNKNOWN_ERROR',
      message: error.message,
      details: error,
    };
  }
  
  // String error
  if (typeof error === 'string') {
    return {
      code: 'UNKNOWN_ERROR',
      message: error,
    };
  }
  
  // Unknown error type
  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred',
    details: error,
  };
}

/**
 * Check if error is a network-related error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof NetworkError) {
    return true;
  }
  
  if (error instanceof Error) {
    return error.message.toLowerCase().includes('network') ||
           error.message.toLowerCase().includes('fetch') ||
           error.message.toLowerCase().includes('connection');
  }
  
  return false;
}

/**
 * Check if error is authentication-related
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof AuthError || error instanceof LogoutError) {
    return true;
  }
  
  if (error instanceof Error) {
    return error.message.toLowerCase().includes('auth') ||
           error.message.toLowerCase().includes('unauthorized') ||
           error.message.toLowerCase().includes('forbidden');
  }
  
  return false;
}
