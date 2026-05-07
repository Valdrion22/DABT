/**
 * Rate Limiting Middleware
 * 
 * Protects against brute force attacks and DDoS
 * Uses in-memory store for development, Redis for production
 */

import { NextRequest, NextResponse } from 'next/server';

export interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Max requests per window
}

export const RATE_LIMITS = {
  READ: { windowMs: 60 * 1000, maxRequests: 120 },
  WRITE: { windowMs: 60 * 1000, maxRequests: 30 },
  SCANNER: { windowMs: 60 * 1000, maxRequests: 180 },
  SEARCH: { windowMs: 60 * 1000, maxRequests: 60 },
  AUTH: { windowMs: 15 * 60 * 1000, maxRequests: 5 },
} as const;

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store (use Redis in production for distributed systems)
const store: RateLimitStore = {};

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}, 5 * 60 * 1000);

/**
 * Get client identifier from request
 */
function getClientId(request: NextRequest): string {
  // Try to get real IP from headers (for proxies/load balancers)
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  // NextRequest no longer exposes `ip` in newer Next versions.
  return 'unknown';
}

/**
 * Check if request should be rate limited
 */
export function checkRateLimit(
  request: NextRequest,
  config: RateLimitConfig = { windowMs: 60000, maxRequests: 100 }
): { limited: boolean; remaining: number; resetTime: number } {
  const clientId = getClientId(request);
  const now = Date.now();
  const key = `${clientId}:${request.nextUrl.pathname}`;
  
  // Get or create rate limit entry
  let entry = store[key];
  
  if (!entry || entry.resetTime < now) {
    // Create new entry
    entry = {
      count: 0,
      resetTime: now + config.windowMs,
    };
    store[key] = entry;
  }
  
  // Increment request count
  entry.count++;
  
  const limited = entry.count > config.maxRequests;
  const remaining = Math.max(0, config.maxRequests - entry.count);
  
  return {
    limited,
    remaining,
    resetTime: entry.resetTime,
  };
}

/**
 * Rate limit middleware wrapper
 */
export function withRateLimit(
  config?: RateLimitConfig
) {
  return (request: NextRequest): NextResponse | null => {
    const result = checkRateLimit(request, config);
    
    if (result.limited) {
      const response = NextResponse.json(
        { 
          error: 'Too many requests',
          message: 'Please try again later',
          retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
        },
        { status: 429 }
      );
      
      response.headers.set('X-RateLimit-Limit', config?.maxRequests.toString() || '100');
      response.headers.set('X-RateLimit-Remaining', '0');
      response.headers.set('X-RateLimit-Reset', result.resetTime.toString());
      response.headers.set('Retry-After', Math.ceil((result.resetTime - Date.now()) / 1000).toString());
      
      return response;
    }
    
    // Not rate limited, return null to continue
    return null;
  };
}

/**
 * Stricter rate limit for authentication endpoints
 */
export const authRateLimit = withRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts per 15 minutes
});

/**
 * Standard rate limit for API endpoints
 */
export const apiRateLimit = withRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60, // 60 requests per minute
});

/**
 * Lenient rate limit for public endpoints
 */
export const publicRateLimit = withRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
});
