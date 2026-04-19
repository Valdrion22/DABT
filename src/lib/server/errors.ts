// Structured error classes for consistent error handling in Next.js API routes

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
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      },
    };
  }
}

export class ValidationError extends DabtError {
  constructor(message: string, details?: unknown) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class UnauthorizedError extends DabtError {
  constructor(message = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class ForbiddenError extends DabtError {
  constructor(message = 'Forbidden') {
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

export class InternalServerError extends DabtError {
  constructor(message = 'Internal server error', details?: unknown) {
    super(message, 'INTERNAL_SERVER_ERROR', 500, details);
  }
}

// Error handler for Next.js API routes
export function handleApiError(error: unknown): Response {
  // Log error for monitoring
  logger.error('API Error:', error);

  if (error instanceof DabtError) {
    return Response.json(error.toJSON(), {
      status: error.statusCode,
    });
  }

  // Unknown error - don't leak details in production
  const isDev = process.env.NODE_ENV === 'development';

  return Response.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
        ...(isDev &&
          error instanceof Error && {
            details: {
              message: error.message,
              stack: error.stack,
            },
          }),
      },
    },
    { status: 500 }
  );
}
