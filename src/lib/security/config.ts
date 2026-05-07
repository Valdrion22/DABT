/**
 * Security Configuration
 * 
 * Centralized security settings for the application
 */

export const SECURITY_CONFIG = {
  /**
   * Cookie settings
   */
  cookies: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const, // 'lax' allows OAuth redirects, 'strict' blocks them
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  },

  /**
   * Session settings
   */
  session: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    rotateOnLogin: true, // Rotate session ID on login to prevent fixation
    rotateOnPrivilegeChange: true, // Rotate on role change
  },

  /**
   * CSRF settings
   */
  csrf: {
    enabled: true,
    tokenLength: 32,
    cookieName: 'csrf_token',
    headerName: 'x-csrf-token',
    tokenExpiry: 24 * 60 * 60 * 1000, // 24 hours
  },

  /**
   * Rate limiting settings
   */
  rateLimit: {
    auth: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 5, // 5 login attempts
    },
    api: {
      windowMs: 60 * 1000, // 1 minute
      maxRequests: 60, // 60 requests per minute
    },
    public: {
      windowMs: 60 * 1000, // 1 minute
      maxRequests: 100, // 100 requests per minute
    },
  },

  /**
   * Content Security Policy
   */
  csp: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // unsafe-eval needed for Next.js
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'https://*.supabase.co', 'wss://*.supabase.co'],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },

  /**
   * Security headers
   */
  headers: {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(), geolocation=(), payment=()',
    ...(process.env.NODE_ENV === 'production' && {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    }),
  },

  /**
   * Allowed origins for CORS
   */
  cors: {
    development: process.env.ALLOWED_DEV_ORIGINS?.split(',') || ['http://localhost:3000'],
    production: [process.env.NEXT_PUBLIC_APP_URL || 'https://dabtedu.vercel.app'],
  },

  /**
   * Password requirements
   */
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false, // Optional for better UX
  },

  /**
   * Audit logging
   */
  audit: {
    enabled: true,
    logAuthEvents: true,
    logDataChanges: true,
    logSecurityEvents: true,
  },
} as const;

/**
 * Get allowed origins based on environment
 */
export function getAllowedOrigins(): string[] {
  return process.env.NODE_ENV === 'production'
    ? [...SECURITY_CONFIG.cors.production]
    : [...SECURITY_CONFIG.cors.development];
}

/**
 * Check if origin is allowed
 */
export function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false;
  
  const allowed = getAllowedOrigins();
  
  // In development, allow any localhost or local network IP
  if (process.env.NODE_ENV === 'development') {
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return true;
    }
    // Allow local network IPs (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
    if (/https?:\/\/(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(origin)) {
      return true;
    }
  }
  
  return allowed.some(allowedOrigin => origin === allowedOrigin || origin.startsWith(allowedOrigin));
}

/**
 * Generate CSP header value
 */
export function generateCSPHeader(): string {
  const directives = SECURITY_CONFIG.csp.directives;
  return Object.entries(directives)
    .map(([key, values]) => {
      const directive = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
      return `${directive} ${values.join(' ')}`;
    })
    .join('; ');
}
