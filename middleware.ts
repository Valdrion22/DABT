import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { logger } from '@/lib/utils/logger';

export async function middleware(request: NextRequest) {
  try {
    const pathname = request.nextUrl.pathname;
    // #region agent log
    fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H7',location:'middleware.ts:entry',message:'Middleware executed',data:{pathname},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    // Canonicalize common dashboard typos to valid routes.
    if (pathname.startsWith('/dsahbaord')) {
      const fixedPath = pathname.replace('/dsahbaord', '/dashboard');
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

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            request.cookies.set({
              name,
              value,
              ...options,
            });
            response = NextResponse.next({
              request: {
                headers: request.headers,
              },
            });
            response.cookies.set({
              name,
              value,
              ...options,
            });
          },
          remove(name: string, options: CookieOptions) {
            request.cookies.set({
              name,
              value: '',
              ...options,
            });
            response = NextResponse.next({
              request: {
                headers: request.headers,
              },
            });
            response.cookies.set({
              name,
              value: '',
              ...options,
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
      // PERFORMANCE FIX: Use getUser() instead of getSession() - it's faster
      // getUser() validates the JWT without making a network request
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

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
    logger.error('[Middleware] Error during request processing', error);
    // On error, allow the request to proceed to avoid blocking the app
    // The individual pages will handle auth checks as fallback
    return NextResponse.next();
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
