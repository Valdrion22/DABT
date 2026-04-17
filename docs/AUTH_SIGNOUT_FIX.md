# Authentication Sign-Out Issue Fix

## Problem
Users were experiencing automatic sign-outs when navigating the application or after making changes.

## Root Causes Identified

### 1. Aggressive Redirect in AuthContext
**Location:** `src/lib/contexts/auth-context.tsx`

The AuthProvider had an aggressive useEffect that immediately redirected users to `/login` whenever there was no user, even during normal session refresh operations:

```typescript
useEffect(() => {
  if (!supabaseAuth.loading && !supabaseAuth.user) {
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
}, [supabaseAuth.loading, supabaseAuth.user]);
```

**Issue:** This would trigger during:
- Session token refresh
- Temporary RLS policy errors
- Network latency
- Component re-renders

### 2. Missing Session Persistence Configuration
**Location:** `src/lib/supabase/client.ts`

The Supabase client was not explicitly configured for session persistence and auto-refresh:

```typescript
supabaseClient = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
```

**Issue:** Without explicit configuration, sessions might not persist properly across page reloads or refresh correctly.

### 3. Overly Sensitive Auth State Change Handler
**Location:** `src/hooks/use-supabase-auth.ts`

The auth state change handler was updating state for ALL events, including transient errors:

```typescript
const { data: { subscription } } = supabase.auth.onAuthStateChange(
  async (event, currentSession) => {
    setSession(currentSession);
    const parsedUser = await parseUser(currentSession?.user || null, currentSession);
    setUser(parsedUser);
    // ...
  }
);
```

**Issue:** This would clear the user state on temporary errors or network issues.

### 4. Error Logging Causing Confusion
**Location:** `src/hooks/use-supabase-auth.ts`

Database query errors were logged as `console.error`, making fallback to session metadata seem like a failure:

```typescript
if (error || !userData) {
  console.error('Error fetching user data:', error);
  // Fallback to metadata...
}
```

**Issue:** This was actually a normal fallback mechanism, not an error condition.

## Solutions Applied

### 1. Removed Aggressive Redirect
**File:** `src/lib/contexts/auth-context.tsx`

Removed the aggressive redirect useEffect. Auth redirects are now handled by:
- Middleware (`middleware.ts`) for route protection
- Page-level auth checks using `useRequireAuth()`
- Explicit sign-out actions

```typescript
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const supabaseAuth = useSupabaseAuth();

  // Remove aggressive redirect - let middleware and page-level auth handle redirects
  // This was causing premature sign-outs during session refresh
```

### 2. Added Explicit Session Configuration
**File:** `src/lib/supabase/client.ts`

Configured the Supabase client with explicit session persistence and auto-refresh:

```typescript
supabaseClient = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,        // Persist session in localStorage
    autoRefreshToken: true,       // Auto-refresh tokens before expiry
    detectSessionInUrl: true,     // Handle OAuth callbacks
    flowType: 'pkce',            // Use PKCE flow for security
  },
})
```

### 3. Filtered Auth State Change Events
**File:** `src/hooks/use-supabase-auth.ts`

Only update state for actual auth events, not transient errors:

```typescript
const { data: { subscription } } = supabase.auth.onAuthStateChange(
  async (event, currentSession) => {
    console.log('Auth state changed:', event);
    
    // Only update state for actual auth events, not transient errors
    if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
      setSession(currentSession);
      const parsedUser = await parseUser(currentSession?.user || null, currentSession);
      setUser(parsedUser);
      setLoading(false);
    }
    // ...
  }
);
```

### 4. Changed Error to Warning
**File:** `src/hooks/use-supabase-auth.ts`

Changed `console.error` to `console.warn` for database query fallback:

```typescript
if (error || !userData) {
  console.warn('Error fetching user data from database, using session metadata:', error?.message);
  // Fallback to metadata...
}
```

## Testing Checklist

- [ ] Login and verify session persists
- [ ] Navigate between pages without sign-out
- [ ] Refresh the page and verify session persists
- [ ] Wait for token refresh (default: 1 hour) and verify no sign-out
- [ ] Test with network throttling/offline mode
- [ ] Test with browser dev tools open (network tab)
- [ ] Test making changes to data and verify no sign-out
- [ ] Test explicit sign-out still works correctly

## Additional Notes

### Session Lifetime
- Supabase default session lifetime: 1 hour
- Auto-refresh happens automatically before expiry
- Refresh token lifetime: 30 days (configurable in Supabase dashboard)

### RLS Policy Considerations
The `users` table has a policy that allows users to read their own record:

```sql
CREATE POLICY users_select_self ON users
  FOR SELECT
  USING (id = auth.uid());
```

If this policy is missing or disabled, the fallback to session metadata will be used.

### Middleware Protection
The middleware (`middleware.ts`) provides the first line of defense for protected routes:

```typescript
// Redirect to login if accessing protected route without auth
if (isProtectedRoute && !user) {
  return NextResponse.redirect(new URL('/login', request.url));
}
```

This is sufficient for route protection without needing aggressive client-side redirects.

## Architecture

### Modular Auth System
The auth system is now split into focused, maintainable modules:

```
src/lib/auth/
├── types.ts          # Auth types and interfaces
├── parser.ts         # User data parsing logic
├── events.ts         # Auth event handlers
└── index.ts          # Public exports

src/hooks/
└── use-supabase-auth.ts  # Auth hook (orchestration only)

src/lib/contexts/
└── auth-context.tsx      # Auth context provider

src/lib/supabase/
├── client.ts         # Browser client
└── server.ts         # Server client
```

### Design Principles
- **Single Responsibility**: Each file has one clear purpose
- **No Prefixes**: Clean naming like NVIDIA, not "advanced-" or "utils-"
- **Small Files**: Easy to edit and understand
- **Clear Exports**: Barrel exports for clean imports

## Related Files
- `src/lib/auth/` - Modular auth system
- `src/hooks/use-supabase-auth.ts` - Auth hook
- `src/lib/contexts/auth-context.tsx` - Auth context
- `src/lib/supabase/client.ts` - Browser client
- `src/lib/supabase/server.ts` - Server client
- `middleware.ts` - Route protection
- `scripts/sql/09-FIX-USERS-RLS-FINAL.sql` - RLS policies

## Prevention
To prevent similar issues in the future:

1. **Avoid aggressive redirects** - Let middleware and page-level checks handle auth
2. **Configure session persistence explicitly** - Don't rely on defaults
3. **Filter auth events** - Only respond to actual auth state changes
4. **Use appropriate log levels** - Warnings for expected fallbacks, errors for actual failures
5. **Test session refresh** - Verify behavior during token refresh cycles
