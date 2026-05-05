/**
 * Rate Limiting Middleware
 * 
 * Protects API endpoints from abuse using database-backed rate limiting
 * Supports multiple identifier types: user_id, ip_address, api_key
 * 
 * @example
 * ```typescript
 * import { withRateLimit } from '@/lib/middleware/rate-limit';
 * 
 * export async function POST(request: NextRequest) {
 *   const rateLimitResult = await withRateLimit(request, {
 *     maxRequests: 100,
 *     windowMinutes: 15,
 *     endpoint: '/api/attendance',
 *   });
 *   
 *   if (!rateLimitResult.allowed) {
 *     return NextResponse.json(
 *       { error: 'Rate limit exceeded', ...rateLimitResult },
 *       { status: 429 }
 *     );
 *   }
 *   
 *   // Continue with request...
 * }
 * ```
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export interface RateLimitConfig {
  /** Maximum number of requests allowed in the time window */
  maxRequests: number;
  /** Time window in minutes */
  windowMinutes: number;
  /** Endpoint identifier (e.g., '/api/attendance') */
  endpoint: string;
  /** Identifier type: 'user_id' | 'ip_address' | 'api_key' */
  identifierType?: 'user_id' | 'ip_address' | 'api_key';
}

export interface RateLimitResult {
  allowed: boolean;
  blocked: boolean;
  blockedUntil?: string;
  reason?: string;
  currentCount?: number;
  maxRequests?: number;
  remaining?: number;
}

/**
 * Check rate limit for a request
 */
export async function withRateLimit(
  request: NextRequest,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  try {
    const supabase = await createClient();
    
    // Determine identifier
    const identifierType = config.identifierType || 'user_id';
    let identifierValue: string;
    
    if (identifierType === 'user_id') {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // For unauthenticated requests, fall back to IP
        identifierValue = getClientIp(request);
      } else {
        identifierValue = user.id;
      }
    } else if (identifierType === 'ip_address') {
      identifierValue = getClientIp(request);
    } else {
      // API key from header
      identifierValue = request.headers.get('x-api-key') || 'anonymous';
    }
    
    // Call database function to check rate limit
    const { data, error } = await supabase.rpc('check_rate_limit', {
      p_identifier_type: identifierType,
      p_identifier_value: identifierValue,
      p_endpoint: config.endpoint,
      p_max_requests: config.maxRequests,
      p_window_minutes: config.windowMinutes,
    });
    
    if (error) {
      console.error('Rate limit check failed:', error);
      // Fail open - allow request if rate limit check fails
      return {
        allowed: true,
        blocked: false,
      };
    }
    
    return data as RateLimitResult;
  } catch (error) {

    console.error('Rate limit middleware error:', error);
    // Fail open - allow request if middleware fails
    return {
      allowed: true,
      blocked: false,
    };
  }
}

/**
 * Get client IP address from request
 */
function getClientIp(request: NextRequest): string {
  // Try various headers in order of preference
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback
  return 'unknown';
}

/**
 * Rate limit configurations for different endpoint types
 */
export const RATE_LIMITS = {
  // Authentication endpoints - strict
  AUTH: {
    maxRequests: 5,
    windowMinutes: 15,
  },
  
  // Read endpoints - generous
  READ: {
    maxRequests: 300,
    windowMinutes: 15,
  },
  
  // Write endpoints - moderate
  WRITE: {
    maxRequests: 100,
    windowMinutes: 15,
  },
  
  // Scanner endpoints - very generous (high frequency)
  SCANNER: {
    maxRequests: 500,
    windowMinutes: 15,
  },
  
  // Search endpoints - moderate
  SEARCH: {
    maxRequests: 60,
    windowMinutes: 1,
  },
  
  // Report generation - strict
  REPORTS: {
    maxRequests: 10,
    windowMinutes: 60,
  },
  
  // File upload - strict
  UPLOAD: {
    maxRequests: 20,
    windowMinutes: 60,
  },
} as const;

/**
 * Higher-order function to wrap API routes with rate limiting
 */
export function withRateLimitHandler(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse>,
  config: RateLimitConfig
) {
  return async (request: NextRequest, context?: any) => {
    const rateLimitResult = await withRateLimit(request, config);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: rateLimitResult.reason || 'Too many requests. Please try again later.',
          blocked: rateLimitResult.blocked,
          blockedUntil: rateLimitResult.blockedUntil,
          retryAfter: rateLimitResult.blockedUntil 
            ? Math.ceil((new Date(rateLimitResult.blockedUntil).getTime() - Date.now()) / 1000)
            : 3600,
        },
        {
          status: 429,
          headers: {
            'Retry-After': rateLimitResult.blockedUntil 
              ? String(Math.ceil((new Date(rateLimitResult.blockedUntil).getTime() - Date.now()) / 1000))
              : '3600',
            'X-RateLimit-Limit': String(rateLimitResult.maxRequests || config.maxRequests),
            'X-RateLimit-Remaining': String(rateLimitResult.remaining || 0),
            'X-RateLimit-Reset': rateLimitResult.blockedUntil || new Date(Date.now() + 3600000).toISOString(),
          },
        }
      );
    }
    
    // Add rate limit headers to successful responses
    const response = await handler(request, context);
    
    if (rateLimitResult.maxRequests && rateLimitResult.remaining !== undefined) {
      response.headers.set('X-RateLimit-Limit', String(rateLimitResult.maxRequests));
      response.headers.set('X-RateLimit-Remaining', String(rateLimitResult.remaining));
    }
    
    return response;
  };
}
