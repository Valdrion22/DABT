/**
 * API Response Utilities
 * Ensures proper UTF-8 encoding for all API responses
 */

import { NextResponse } from 'next/server';

/**
 * Create a JSON response with proper UTF-8 charset
 */
export function jsonResponse(
  data: any,
  options?: {
    status?: number;
    headers?: Record<string, string>;
  }
): NextResponse {
  const { status = 200, headers = {} } = options || {};

  return NextResponse.json(data, {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

/**
 * Create an error response with proper UTF-8 charset
 */
export function errorResponse(
  message: string,
  options?: {
    status?: number;
    code?: string;
    details?: any;
  }
): NextResponse {
  const { status = 500, code, details } = options || {};

  return jsonResponse(
    {
      error: message,
      ...(code && { code }),
      ...(details && { details }),
    },
    { status }
  );
}

/**
 * Create a success response with proper UTF-8 charset
 */
export function successResponse(
  data: any,
  options?: {
    message?: string;
    status?: number;
  }
): NextResponse {
  const { message, status = 200 } = options || {};

  return jsonResponse(
    {
      success: true,
      ...(message && { message }),
      data,
    },
    { status }
  );
}
