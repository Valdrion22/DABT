import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { logger } from '@/lib/utils/logger';

// Middleware timeout protection
const MIDDLEWARE_TIMEOUT = 4000; // 4 seconds

export async function middleware(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const pathname = request.nextUrl.pathname;

    // Canonicalize common dashboard typos to valid routes.
    if (pathname.startsWith('/dsahbaord') || pathname.startsWith('/dashbaord')) {
      const fixedPath = pathname
        .replace('/dsahbaord', '/dashboard')
        .replace('/dashbaord', '/dashboard');
      return NextResponse.redirect(new URL(fixedPath, request.url));
    }

    if (pathname.startsWith('/dashboard/pricipal')) {
      const fixedPath = pathname.replace('/dashboard/pricipal', '/dashboard');
      return NextResponse.redirect(new URL(fixedPath, request.url));
    }

    // OPTIMIZED: Early return for static assets, API routes, and images
    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/favicon') ||
      pathname.startsWith('/images') ||
      pathname.startsWith('/public') ||
      pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js|woff|woff2|ttf|eot)$/)
    ) {
      return NextResponse.next();
    }

    // OPTIMIZED: Skip auth check for public assets
    const publicPaths = ['/manifest.json', '/sw.js', '/network-qr.html'];
    if (publicPaths.includes(pathname)) {
      return NextResponse.next();
    }

    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    // Add security headers to all responses
    const securityHeaders = {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(), geolocation=(), payment=()',
      // HSTS: Force HTTPS in production
      ...(process.env.NODE_ENV === 'production' && {
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload'
      }),
    };

    Object.entries(securityHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            // Enforce secure cookie settings
            const secureOptions: CookieOptions = {
              ...options,
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax', // Changed from 'strict' to allow OAuth redirects
              path: '/',
            };
            
            request.cookies.set({
              name,
              value,
              ...secureOptions,
            });
            response = NextResponse.next({
              request: {
                headers: request.headers,
              },
            });
            response.cookies.set({
              name,
              value,
              ...secureOptions,
            });
          },
          remove(name: string, options: CookieOptions) {
            const secureOptions: CookieOptions = {
              ...options,
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              path: '/',
            };
            
            request.cookies.set({
              name,
              value: '',
              ...secureOptions,
            });
            response = NextResponse.next({
              request: {
                headers: request.headers,
              },
            });
            response.cookies.set({
              name,
              value: '',
              ...secureOptions,
            });
          },
        },
      }
    );

    // Protected routes
    const isProtectedRoute = pathname.startsWith('/dashboard') ||
                            pathname.startsWith('/scanner') ||
                            pathname.startsWith('/history');

    // Public routes
    const isPublicRoute = pathname === '/login' || pathname === '/' || pathname === '/terms' || pathname === '/privacy';

    // OPTIMIZATION: Only check auth for protected/public routes
    if (isProtectedRoute || isPublicRoute) {
      // Timeout protection for auth check
      const authCheckPromise = supabase.auth.getUser();
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Auth check timeout')), MIDDLEWARE_TIMEOUT);
      });

      let user = null;
      let userError = null;

      try {
        const result = await Promise.race([authCheckPromise, timeoutPromise]);
        user = result.data.user;
        userError = result.error;
      } catch (error) {
        const duration = Date.now() - startTime;
        logger.error(`[Middleware] Auth check timeout after ${duration}ms`, error);
        
        // On timeout, redirect protected routes to login
        if (isProtectedRoute) {
          const loginUrl = new URL('/login', request.url);
          loginUrl.searchParams.set('error', 'timeout');
          response = NextResponse.redirect(loginUrl);
          response.cookies.delete('sb-access-token');
          response.cookies.delete('sb-refresh-token');
          return response;
        }
        
        // Allow public routes through on timeout
        return response;
      }

      // Redirect to login if accessing protected route without valid user
      if (isProtectedRoute && (!user || userError)) {
        const loginUrl = new URL('/login', request.url);
        response = NextResponse.redirect(loginUrl);
        // Clear any stale auth cookies
        response.cookies.delete('sb-access-token');
        response.cookies.delete('sb-refresh-token');
        return response;
      }

      // Redirect to dashboard if accessing login while authenticated
      if (isPublicRoute && user && pathname === '/login') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    return response;
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`[Middleware] Error after ${duration}ms during request processing`, error);
    
    // SECURITY: On error, redirect to login for protected routes
    // Don't allow bypass on middleware failure
    const pathname = request.nextUrl.pathname;
    const isProtectedRoute = pathname.startsWith('/dashboard') ||
                            pathname.startsWith('/scanner') ||
                            pathname.startsWith('/history');
    
    if (isProtectedRoute) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'auth_error');
      return NextResponse.redirect(loginUrl);
    }
    
    // For non-protected routes, allow through with security headers
    const response = NextResponse.next();
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
