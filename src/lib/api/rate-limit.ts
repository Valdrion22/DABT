/**
 * Rate Limiting
 * In-memory rate limiter for API routes (perfect for 10K users)
 * 
 * For 100K+ users, consider upgrading to Redis-based rate limiting
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory store
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  /**
   * Maximum requests allowed in the window
   */
  maxRequests: number;
  
  /**
   * Time window in seconds
   */
  windowSeconds: number;
  
  /**
   * Identifier for rate limiting (e.g., user ID, IP address)
   */
  identifier: string;
  
  /**
   * Optional namespace to separate different rate limits
   */
  namespace?: string;
}

export interface RateLimitResult {
  /**
   * Whether the request is allowed
   */
  allowed: boolean;
  
  /**
   * Remaining requests in current window
   */
  remaining: number;
  
  /**
   * When the rate limit resets (Unix timestamp)
   */
  resetAt: number;
  
  /**
   * Total requests allowed per window
   */
  limit: number;
}

/**
 * Check if a request is within rate limits
 * 
 * @example
 * ```typescript
 * const result = checkRateLimit({
 *   identifier: user.id,
 *   maxRequests: 10,
 *   windowSeconds: 60,
 *   namespace: 'create-exit'
 * });
 * 
 * if (!result.allowed) {
 *   return NextResponse.json(
 *     { error: 'Rate limit exceeded' },
 *     { status: 429, headers: { 'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)) } }
 *   );
 * }
 * ```
 */
export function checkRateLimit(config: RateLimitConfig): RateLimitResult {
  const { maxRequests, windowSeconds, identifier, namespace = 'default' } = config;
  
  const key = `${namespace}:${identifier}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  
  let entry = rateLimitStore.get(key);
  
  // Create new entry if doesn't exist or expired
  if (!entry || entry.resetAt < now) {
    entry = {
      count: 0,
      resetAt: now + windowMs,
    };
    rateLimitStore.set(key, entry);
  }
  
  // Increment count
  entry.count++;
  
  const allowed = entry.count <= maxRequests;
  const remaining = Math.max(0, maxRequests - entry.count);
  
  return {
    allowed,
    remaining,
    resetAt: entry.resetAt,
    limit: maxRequests,
  };
}

/**
 * Reset rate limit for an identifier
 * Useful for testing or manual overrides
 */
export function resetRateLimit(identifier: string, namespace = 'default'): void {
  const key = `${namespace}:${identifier}`;
  rateLimitStore.delete(key);
}

/**
 * Get current rate limit status without incrementing
 */
export function getRateLimitStatus(identifier: string, namespace = 'default'): RateLimitResult | null {
  const key = `${namespace}:${identifier}`;
  const entry = rateLimitStore.get(key);
  
  if (!entry) return null;
  
  const now = Date.now();
  if (entry.resetAt < now) {
    rateLimitStore.delete(key);
    return null;
  }
  
  return {
    allowed: true, // Don't increment, just return status
    remaining: 0, // Unknown without config
    resetAt: entry.resetAt,
    limit: 0, // Unknown without config
  };
}
