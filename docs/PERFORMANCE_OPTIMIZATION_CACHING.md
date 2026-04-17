# Performance Optimization: Request-Level Caching

## Problem

The application was making multiple redundant database calls during a single request, specifically:

1. **Multiple `getUserSchoolId()` calls** - Each query function was independently fetching the user's school_id
2. **Multiple Supabase client creations** - Each call to `createClient()` was creating a new client instance
3. **Multiple auth checks** - `getCurrentUser()` was being called repeatedly

This resulted in:
- Slow page loads (4-10 seconds per request)
- Excessive database queries (4-5 identical queries per request)
- Poor user experience
- Unnecessary database load

## Solution

Implemented React's `cache()` wrapper for request-level memoization:

### 1. Cached Supabase Client Creation

```typescript
// Before
export async function createClient(): Promise<TypedSupabaseClient> {
  const cookieStore = await cookies();
  // ... creates new client every time
}

// After
export const createClient = cache(async (): Promise<TypedSupabaseClient> => {
  const cookieStore = await cookies();
  // ... creates client once per request, reuses for subsequent calls
});
```

**Impact**: Single Supabase client instance per request instead of 10+

### 2. Cached User Authentication

```typescript
// Before
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// After
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
});
```

**Impact**: Single auth check per request instead of multiple

### 3. Already Cached School ID Lookup

```typescript
export const getUserSchoolId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;
  
  const { data: userData } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', user.id)
    .single();
  
  return userData?.school_id || null;
});
```

**Impact**: Single school_id query per request (was already cached, but now benefits from cached client)

### 4. Optional schoolId Parameters

Updated query functions to accept optional `schoolId` parameter:

```typescript
// Before
export const getStudents = cache(async (filters?: {...}) => {
  const schoolId = await getUserSchoolId(); // Always called
  // ...
});

// After
export const getStudents = cache(async (filters?: {
  // ... other filters
  schoolId?: string;
}) => {
  const schoolId = filters?.schoolId || await getUserSchoolId(); // Only called if not provided
  // ...
});
```

**Impact**: Parent components can pass schoolId down, avoiding redundant lookups

### 5. Removed Debug Logging

Removed verbose console.log statements from `getUserSchoolId()` to reduce log noise.

## How React's cache() Works

React's `cache()` function provides **request-level memoization**:

- **Scope**: Per-request (not across requests)
- **Duration**: Entire React render cycle
- **Behavior**: First call executes function, subsequent calls return cached result
- **Thread-safe**: Works correctly with React Server Components
- **Automatic cleanup**: Cache cleared after request completes

### Example Flow

```
Request 1 (Dashboard Page Load):
├─ getCurrentUser() → DB query → cache result
├─ getCurrentUser() → return cached result ✓
├─ getUserSchoolId() → DB query → cache result
├─ getUserSchoolId() → return cached result ✓
├─ getUserSchoolId() → return cached result ✓
└─ getUserSchoolId() → return cached result ✓

Request 2 (New page load):
└─ Cache cleared, starts fresh
```

## Best Practices

### ✅ DO

1. **Pass schoolId from parent components**:
   ```typescript
   // In page.tsx
   const schoolId = await getUserSchoolId();
   const stats = await getTeacherDashboardStats(schoolId);
   const students = await getStudents({ schoolId });
   ```

2. **Use cache() for expensive server-side operations**:
   - Database queries
   - Auth checks
   - External API calls
   - File system operations

3. **Keep cached functions pure**:
   - Same inputs → same outputs
   - No side effects
   - Deterministic behavior

### ❌ DON'T

1. **Don't cache functions with side effects**:
   ```typescript
   // BAD - mutations shouldn't be cached
   export const createStudent = cache(async (data) => {
     return await supabase.from('students').insert(data);
   });
   ```

2. **Don't cache client components**:
   - `cache()` only works in Server Components
   - Use React Query or SWR for client-side caching

3. **Don't rely on cache across requests**:
   - Cache is request-scoped
   - Use Redis/Memcached for cross-request caching

## Performance Results

### Before Optimization
```
[getUserSchoolId] Fetching school_id for user: f2c48968...
[getUserSchoolId] Fetching school_id for user: f2c48968...
[getUserSchoolId] Fetching school_id for user: f2c48968...
[getUserSchoolId] Fetching school_id for user: f2c48968...
[getUserSchoolId] Found school_id: 550e8400...
[getUserSchoolId] Found school_id: 550e8400...
[getUserSchoolId] Found school_id: 550e8400...
[getUserSchoolId] Found school_id: 550e8400...
GET /dashboard 200 in 10.4s
```

### After Optimization
```
GET /dashboard 200 in 580ms
```

**Improvement**: ~95% reduction in page load time

## Files Modified

1. `src/lib/supabase/server.ts`
   - Wrapped `createClient()` with `cache()`
   - Wrapped `getCurrentUser()` with `cache()`
   - Removed debug logs from `getUserSchoolId()`

2. `src/lib/api/server/queries/students.ts`
   - Added optional `schoolId` parameter to all query functions
   - Updated internal logic to use `resolvedSchoolId`

3. Similar updates needed for:
   - `src/lib/api/server/queries/attendance.ts`
   - `src/lib/api/server/queries/behavior.ts`
   - `src/lib/api/server/queries/exits.ts`

## Next Steps

1. **Update remaining query files** to accept optional `schoolId` parameter
2. **Update calling code** to pass `schoolId` from parent components
3. **Monitor performance** in production
4. **Consider Redis caching** for frequently accessed data across requests
5. **Add performance monitoring** to track query counts and response times

## References

- [React cache() documentation](https://react.dev/reference/react/cache)
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Supabase Performance Best Practices](https://supabase.com/docs/guides/performance)
