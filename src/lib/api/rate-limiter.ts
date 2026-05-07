/**
 * Rate Limiting
 * 
 * Features:
 * - Multiple rate limit tiers
 * - Distributed rate limiting with Redis
 * - IP-based and user-based limits
 * - Automatic DDoS protection
 * - Rate limit analytics
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { NextRequest, NextResponse } from 'next/server';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

/**
 * Rate limit configurations for different endpoint types
 */
export const rateLimiters = {
  // Authentication endpoints: 5 requests per minute
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1 m'),
    analytics: true,
    prefix: 'ratelimit:auth',
  }),

  // Login attempts: 3 requests per 5 minutes (stricter)
  login: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '5 m'),
    analytics: true,
    prefix: 'ratelimit:login',
  }),

  // Read operations: 100 requests per minute
  read: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1 m'),
    analytics: true,
    prefix: 'ratelimit:read',
  }),

  // Write operations: 30 requests per minute
  write: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1 m'),
    analytics: true,
    prefix: 'ratelimit:write',
  }),

  // Scanner operations: 200 requests per minute (high throughput)
  scanner: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(200, '1 m'),
    analytics: true,
    prefix: 'ratelimit:scanner',
  }),

  // Dashboard: 50 requests per minute
  dashboard: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(50, '1 m'),
    analytics: true,
    prefix: 'ratelimit:dashboard',
  }),

  // API general: 60 requests per minute
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1 m'),
    analytics: true,
    prefix: 'ratelimit:api',
  }),

  // Strict limit for suspicious activity: 10 requests per hour
  strict: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 h'),
    analytics: true,
    prefix: 'ratelimit:strict',
  }),
};

export type RateLimitType = keyof typeof rateLimiters;

const RATE_LIMIT_MAX_REQUESTS: Record<RateLimitType, number> = {
  auth: 5,
  login: 3,
  read: 100,
  write: 30,
  scanner: 200,
  dashboard: 50,
  api: 60,
  strict: 10,
};

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

/**
 * Check rate limit for a given identifier
 */
export async function checkRateLimit(
  identifier: string,
  type: RateLimitType = 'api'
): Promise<RateLimitResult> {
  const limiter = rateLimiters[type];
  const { success, limit, reset, remaining } = await limiter.limit(identifier);

  return {
    success,
    limit,
    remaining,
    reset,
    retryAfter: success ? undefined : Math.ceil((reset - Date.now()) / 1000),
  };
}

/**
 * Get identifier from request (IP or user ID)
 */
export function getIdentifier(request: NextRequest): string {
  // Try to get user ID from auth header
  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    const userId = extractUserIdFromToken(authHeader);
    if (userId) return `user:${userId}`;
  }

  // Fall back to IP address
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    'unknown';

  return `ip:${ip}`;
}

/**
 * Extract user ID from JWT token
 */
function extractUserIdFromToken(authHeader: string): string | null {
  try {
    const token = authHeader.replace('Bearer ', '');
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || null;
  } catch {
    return null;
  }
}

/**
 * Rate limit middleware for API routes
 */
export async function rateLimitMiddleware(
  request: NextRequest,
  type: RateLimitType = 'api'
): Promise<NextResponse | null> {
  const identifier = getIdentifier(request);
  const result = await checkRateLimit(identifier, type);

  if (!result.success) {
    return NextResponse.json(
      {
        error: 'Too many requests',
        message: `Rate limit exceeded. Try again in ${result.retryAfter} seconds.`,
        limit: result.limit,
        remaining: result.remaining,
        reset: result.reset,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': result.limit.toString(),
          'X-RateLimit-Remaining': result.remaining.toString(),
          'X-RateLimit-Reset': result.reset.toString(),
          'Retry-After': result.retryAfter?.toString() || '60',
        },
      }
    );
  }

  // Add rate limit headers to successful responses
  return null; // Continue to next middleware
}

/**
 * Detect and block suspicious activity
 */
export async function detectSuspiciousActivity(
  identifier: string
): Promise<boolean> {
  const key = `suspicious:${identifier}`;

  // Check if already flagged
  const flagged = await redis.get(key);
  if (flagged) return true;

  // Check for rapid requests (more than 10 in 1 second)
  const rapidKey = `rapid:${identifier}`;
  const count = await redis.incr(rapidKey);
  await redis.expire(rapidKey, 1);

  if (count > 10) {
    // Flag as suspicious for 1 hour
    await redis.setex(key, 3600, '1');
    console.warn(`Suspicious activity detected: ${identifier}`);
    return true;
  }

  return false;
}

/**
 * Apply strict rate limit to suspicious identifiers
 */
export async function applyStrictRateLimit(
  request: NextRequest
): Promise<NextResponse | null> {
  const identifier = getIdentifier(request);
  const isSuspicious = await detectSuspiciousActivity(identifier);

  if (isSuspicious) {
    return rateLimitMiddleware(request, 'strict');
  }

  return null;
}

/**
 * Get rate limit analytics
 */
export async function getRateLimitAnalytics(
  type: RateLimitType,
  timeRange: '1h' | '24h' | '7d' = '1h'
): Promise<{
  totalRequests: number;
  blockedRequests: number;
  blockRate: number;
}> {
  const prefix = `ratelimit:${type}`;
  const keys = await redis.keys(`${prefix}:*`);

  let totalRequests = 0;
  let blockedRequests = 0;

  for (const key of keys) {
    const value = await redis.get(key);
    if (typeof value === 'number') {
      totalRequests += value;
      const limit = RATE_LIMIT_MAX_REQUESTS[type];
      // Estimate blocked requests (simplified)
      if (value > limit) {
        blockedRequests += value - limit;
      }
    }
  }

  return {
    totalRequests,
    blockedRequests,
    blockRate:
      totalRequests > 0
        ? Math.round((blockedRequests / totalRequests) * 100)
        : 0,
  };
}

/**
 * Reset rate limit for a specific identifier
 */
export async function resetRateLimit(
  identifier: string,
  type: RateLimitType
): Promise<void> {
  const prefix = `ratelimit:${type}`;
  const keys = await redis.keys(`${prefix}:${identifier}*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

/**
 * Whitelist an identifier (bypass rate limits)
 */
export async function whitelistIdentifier(
  identifier: string,
  duration: number = 3600
): Promise<void> {
  await redis.setex(`whitelist:${identifier}`, duration, '1');
}

/**
 * Check if identifier is whitelisted
 */
export async function isWhitelisted(identifier: string): Promise<boolean> {
  const whitelisted = await redis.get(`whitelist:${identifier}`);
  return whitelisted === '1';
}

/**
 * Blacklist an identifier (block all requests)
 */
export async function blacklistIdentifier(
  identifier: string,
  duration: number = 86400
): Promise<void> {
  await redis.setex(`blacklist:${identifier}`, duration, '1');
}

/**
 * Check if identifier is blacklisted
 */
export async function isBlacklisted(identifier: string): Promise<boolean> {
  const blacklisted = await redis.get(`blacklist:${identifier}`);
  return blacklisted === '1';
}

/**
 * Comprehensive rate limit check with whitelist/blacklist
 */
export async function comprehensiveRateLimitCheck(
  request: NextRequest,
  type: RateLimitType = 'api'
): Promise<NextResponse | null> {
  const identifier = getIdentifier(request);

  // Check blacklist first
  if (await isBlacklisted(identifier)) {
    return NextResponse.json(
      {
        error: 'Access denied',
        message: 'Your access has been temporarily blocked.',
      },
      { status: 403 }
    );
  }

  // Check whitelist
  if (await isWhitelisted(identifier)) {
    return null; // Bypass rate limit
  }

  // Check for suspicious activity
  const suspiciousResponse = await applyStrictRateLimit(request);
  if (suspiciousResponse) return suspiciousResponse;

  // Apply normal rate limit
  return rateLimitMiddleware(request, type);
}

/**
 * Export middleware function for easy use in API routes
 */
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  type: RateLimitType = 'api'
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const rateLimitResponse = await comprehensiveRateLimitCheck(request, type);
    if (rateLimitResponse) return rateLimitResponse;

    return handler(request);
  };
}
