/**
 * Protected API Handler
 * 
 * Combines rate limiting, CSRF protection, and authentication
 * Use this for all production API endpoints
 * 
 * @example
 * ```typescript
 * import { createProtectedHandler } from '@/lib/api/protected-handler';
 * 
 * export const POST = createProtectedHandler({
 *   rateLimit: 'WRITE',
 *   requireAuth: true,
 *   requireCSRF: true,
 * }, async (request, context) => {
 *   // Your handler code
 *   return NextResponse.json({ success: true });
 * });
 * ```
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, RATE_LIMITS, type RateLimitConfig } from '@/lib/middleware/rate-limit';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { createClient } from '@/lib/supabase/server';
import { PRINCIPAL_ROLES } from '@/lib/auth/role-groups';
import { getAuthContext } from '@/lib/supabase/auth';

export interface ProtectedHandlerConfig {
  /** Rate limit preset or custom config */
  rateLimit?: keyof typeof RATE_LIMITS | {
    maxRequests: number;
    windowMinutes: number;
  };
  /** Require authentication */
  requireAuth?: boolean;
  /** Require CSRF token (for mutations) */
  requireCSRF?: boolean;
  /** Required role(s) */
  requiredRole?: string | string[];
  /** Endpoint name for rate limiting */
  endpoint?: string;
}

export type ProtectedHandler = (
  request: NextRequest,
  context?: any
) => Promise<NextResponse>;

/**
 * Create a protected API handler with security middleware
 */
export function createProtectedHandler(
  config: ProtectedHandlerConfig,
  handler: ProtectedHandler
): ProtectedHandler {
  return async (request: NextRequest, context?: any) => {
    try {
      // 1. Rate Limiting
      if (config.rateLimit) {
        const rawRateLimitConfig = typeof config.rateLimit === 'string'
          ? RATE_LIMITS[config.rateLimit]
          : config.rateLimit;
        const rateLimitConfig: RateLimitConfig = 'windowMinutes' in rawRateLimitConfig
          ? {
              maxRequests: rawRateLimitConfig.maxRequests,
              windowMs: rawRateLimitConfig.windowMinutes * 60 * 1000,
            }
          : rawRateLimitConfig;
        
        const rateLimitResult = checkRateLimit(request, rateLimitConfig);
        
        if (rateLimitResult.limited) {
          const blockedUntil = new Date(rateLimitResult.resetTime).toISOString();
          return NextResponse.json(
            {
              error: 'Rate limit exceeded',
              message: 'Too many requests',
              retryAfter: blockedUntil,
            },
            {
              status: 429,
              headers: {
                'Retry-After': String(Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)),
              },
            }
          );
        }
      }
      
      // 2. CSRF Protection (for mutations)
      if (config.requireCSRF) {
        const csrfResult = await withCSRFProtection(request);
        
        if (!csrfResult.valid) {
          return NextResponse.json(
            {
              error: 'CSRF validation failed',
              message: csrfResult.reason || 'Invalid or missing CSRF token',
            },
            { status: 403 }
          );
        }
      }
      
      // 3. Authentication
      if (config.requireAuth) {
        const authContext = await getAuthContext();
        
        if (!authContext) {
          return NextResponse.json(
            { error: 'Unauthorized', message: 'Authentication required' },
            { status: 401 }
          );
        }
        
        // 4. Role Authorization
        if (config.requiredRole) {
          const requiredRoles = Array.isArray(config.requiredRole)
            ? config.requiredRole
            : [config.requiredRole];
          
          if (!authContext.roles.some((role) => requiredRoles.includes(role))) {
            return NextResponse.json(
              {
                error: 'Forbidden',
                message: 'Insufficient permissions',
                required: requiredRoles,
                actual: authContext.roles,
              },
              { status: 403 }
            );
          }
        }
      }
      
      // 5. Execute handler
      return await handler(request, context);
      
    } catch (error) {

      
      console.error('Protected handler error:', error);
      return NextResponse.json(
        {
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Quick presets for common endpoint types
 */
export const ProtectedHandlers = {
  /**
   * Read endpoint - generous rate limit, auth required
   */
  read: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'READ',
        requireAuth: true,
        requireCSRF: false,
      },
      handler
    ),
  
  /**
   * Write endpoint - moderate rate limit, auth + CSRF required
   */
  write: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'WRITE',
        requireAuth: true,
        requireCSRF: true,
      },
      handler
    ),
  
  /**
   * Scanner endpoint - high rate limit, auth required
   */
  scanner: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'SCANNER',
        requireAuth: true,
        requireCSRF: false,
      },
      handler
    ),
  
  /**
   * Search endpoint - moderate rate limit, auth required
   */
  search: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'SEARCH',
        requireAuth: true,
        requireCSRF: false,
      },
      handler
    ),
  
  /**
   * Admin endpoint - strict rate limit, admin role required
   */
  admin: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'WRITE',
        requireAuth: true,
        requireCSRF: true,
        requiredRole: 'admin',
      },
      handler
    ),
  
  /**
   * Principal endpoint - moderate rate limit, principal/VP role required
   */
  principal: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'READ',
        requireAuth: true,
        requireCSRF: false,
        requiredRole: [...PRINCIPAL_ROLES],
      },
      handler
    ),
  
  /**
   * Public endpoint - rate limit only, no auth
   */
  public: (handler: ProtectedHandler) =>
    createProtectedHandler(
      {
        rateLimit: 'READ',
        requireAuth: false,
        requireCSRF: false,
      },
      handler
    ),
};
