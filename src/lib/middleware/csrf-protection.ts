/**
 * CSRF Protection Middleware
 * 
 * Protects against Cross-Site Request Forgery attacks
 * Uses double-submit cookie pattern with SameSite cookies
 * 
 * @example
 * ```typescript
 * import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
 * 
 * export async function POST(request: NextRequest) {
 *   const csrfCheck = await withCSRFProtection(request);
 *   
 *   if (!csrfCheck.valid) {
 *     return NextResponse.json(
 *       { error: 'CSRF token invalid' },
 *       { status: 403 }
 *     );
 *   }
 *   
 *   // Continue with request...
 * }
 * ```
 */

import { NextRequest, NextResponse } from 'next/server';
import { createHash, randomBytes } from 'crypto';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export interface CSRFCheckResult {
  valid: boolean;
  reason?: string;
  token?: string;
}

/**
 * Generate a new CSRF token
 */
export function generateCSRFToken(): string {
  return randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Hash a CSRF token for comparison
 */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Check CSRF token validity
 */
export async function withCSRFProtection(
  request: NextRequest
): Promise<CSRFCheckResult> {
  // Skip CSRF check for safe methods
  const method = request.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return { valid: true };
  }
  
  // Skip CSRF check for API routes that use other auth (e.g., API keys)
  const apiKey = request.headers.get('x-api-key');
  if (apiKey) {
    return { valid: true };
  }
  
  try {
    // Get token from cookie
    const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
    if (!cookieToken) {
      return {
        valid: false,
        reason: 'CSRF token missing from cookie',
      };
    }
    
    // Get token from header
    const headerToken = request.headers.get(CSRF_HEADER_NAME);
    if (!headerToken) {
      return {
        valid: false,
        reason: 'CSRF token missing from header',
      };
    }
    
    // Compare hashed tokens (timing-safe comparison)
    const cookieHash = hashToken(cookieToken);
    const headerHash = hashToken(headerToken);
    
    if (cookieHash !== headerHash) {
      return {
        valid: false,
        reason: 'CSRF token mismatch',
      };
    }
    
    return {
      valid: true,
      token: cookieToken,
    };
  } catch (error) {

    console.error('CSRF protection error:', error);
    return {
      valid: false,
      reason: 'CSRF validation failed',
    };
  }
}

/**
 * Set CSRF token cookie in response
 */
export function setCSRFCookie(response: NextResponse, token?: string): NextResponse {
  const csrfToken = token || generateCSRFToken();
  
  response.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: CSRF_TOKEN_EXPIRY / 1000,
    path: '/',
  });
  
  // Also set in header for client to read
  response.headers.set(CSRF_HEADER_NAME, csrfToken);
  
  return response;
}

/**
 * Higher-order function to wrap API routes with CSRF protection
 */
export function withCSRFHandler(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse>
) {
  return async (request: NextRequest, context?: any) => {
    const csrfCheck = await withCSRFProtection(request);
    
    if (!csrfCheck.valid) {
      return NextResponse.json(
        {
          error: 'CSRF validation failed',
          message: csrfCheck.reason || 'Invalid or missing CSRF token',
        },
        { status: 403 }
      );
    }
    
    const response = await handler(request, context);
    
    // Refresh CSRF token in response
    return setCSRFCookie(response, csrfCheck.token);
  };
}

/**
 * Get CSRF token for client-side use
 * Call this from a GET endpoint to provide token to client
 */
export async function getCSRFToken(request: NextRequest): Promise<NextResponse> {
  const existingToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const token = existingToken || generateCSRFToken();
  
  const response = NextResponse.json({ token });
  return setCSRFCookie(response, token);
}
