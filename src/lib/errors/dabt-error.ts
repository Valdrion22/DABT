/**
 * Structured Error Classes
 * Provides consistent error handling across the application
 */

import { logger } from '@/lib/utils/logger';

export class DabtError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number,
    public details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    
    // Maintains proper stack trace for where error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details,
    };
  }
}

export class ValidationError extends DabtError {
  constructor(message: string, details?: unknown) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class UnauthorizedError extends DabtError {
  constructor(message: string) {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class ForbiddenError extends DabtError {
  constructor(message: string) {
    super(message, 'FORBIDDEN', 403);
  }
}

export class NotFoundError extends DabtError {
  constructor(resource: string, id: string | number) {
    super(`${resource} not found: ${id}`, 'NOT_FOUND', 404);
  }
}

export class ConflictError extends DabtError {
  constructor(message: string, details?: unknown) {
    super(message, 'CONFLICT', 409, details);
  }
}

export class InternalError extends DabtError {
  constructor(message: string, details?: unknown) {
    super(message, 'INTERNAL_ERROR', 500, details);
  }
}

/**
 * Centralized error handler
 */
export function handleError(error: unknown): Response {
  // Log error for monitoring
  logger.error('Error:', error);

  if (error instanceof DabtError) {
    return new Response(
      JSON.stringify({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      }),
      {
        status: error.statusCode,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // Unknown error - don't leak details
  return new Response(
    JSON.stringify({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Redact sensitive information from error details
 */
export function redactSecrets(obj: any): any {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  const redacted = Array.isArray(obj) ? [...obj] : { ...obj };
  const secretKeys = ['password', 'token', 'key', 'secret', 'auth', 'credential'];

  for (const key in redacted) {
    if (secretKeys.some((s) => key.toLowerCase().includes(s))) {
      redacted[key] = '[REDACTED]';
    } else if (typeof redacted[key] === 'object') {
      redacted[key] = redactSecrets(redacted[key]);
    }
  }

  return redacted;
}
