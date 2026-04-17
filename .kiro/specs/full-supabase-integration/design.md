# Full Supabase Integration Migration Design

## Overview

This design document outlines the migration of the DABT school management system to use Supabase as the sole backend. The current system has a hybrid architecture with API routes, multiple client patterns, mock data, and incomplete authentication. This migration will consolidate all data access through Supabase, implement Row-Level Security (RLS) for multi-tenancy, remove all mock data and placeholders, and establish real-time subscriptions for live updates.

The migration affects 6 major modules: Attendance scanning, Behavior management, Exit requests, Principal dashboard, Teacher dashboard, and Lesson swap system. The goal is a production-ready, secure, and maintainable architecture.

## Glossary

- **Bug_Condition (C)**: The condition where data access fails or returns mock/placeholder data instead of real Supabase data
- **Property (P)**: The desired behavior where all data flows through Supabase with proper RLS, auth, and real-time capabilities
- **Preservation**: Existing UI components, business logic, and user workflows must continue to function unchanged
- **RLS (Row-Level Security)**: PostgreSQL feature enabling per-row access control based on user context
- **Service Role Key**: Elevated Supabase key for server-side operations bypassing RLS
- **Anon Key**: Public Supabase key safe for client-side use, subject to RLS policies
- **Edge Functions**: Serverless functions running on Supabase's infrastructure for complex operations
- **Multi-tenancy**: Data isolation between schools using `school_id` foreign keys

## Bug Details

### Bug Condition

The system currently has multiple data access patterns that bypass Supabase or use incomplete implementations:

**Formal Specification:**
```
FUNCTION isBugCondition(component)
  INPUT: component of type CodeComponent
  OUTPUT: boolean
  
  RETURN component.usesMockData = true
         OR component.hasPlaceholder = true
         OR component.bypassesRLS = true
         OR component.usesAPIMiddleware = true
         OR component.authIncomplete = true
END FUNCTION
```

### Examples

1. **API Route Pattern**: `src/app/api/students/route.ts` uses `getSupabaseAdmin()` with service role key, bypassing RLS entirely. Auth is manually validated via JWT.

2. **Mock Data in Services**: `src/lib/services/period-detection-service.ts` contains `mockTemplates` hardcoded object instead of fetching from `schedule_templates` table.

3. **Placeholder Values**: `src/lib/services/principal-api.service.ts` has `return false; // Placeholder` and `attendanceRate: 95.0, // Placeholder` comments.

4. **Incomplete Auth**: `src/lib/auth/supabase-auth.ts` returns hardcoded dev session in development mode with `// TODO: Implement real Supabase auth when configured`.

5. **Multiple Client Patterns**: Three different Supabase client implementations exist:
   - `src/lib/supabase/client.ts` (browser client)
   - `src/lib/supabase/server.ts` (server client with cookies)
   - `src/lib/services/supabase.service.ts` (singleton service)
   - `src/lib/server/supabase.ts` (admin client with service role)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- All existing UI components must render identically
- User workflows (scanning, behavior reporting, exit requests) must function the same
- Dashboard layouts and visualizations remain unchanged
- Arabic/English localization continues to work
- Mobile-responsive design is preserved

**Scope:**
All user-facing functionality must remain identical. Only the data layer implementation changes:
- Component props and return types stay the same
- Hook interfaces remain unchanged
- Page routes and navigation are preserved
- Error messages and loading states maintain current UX

## Hypothesized Root Cause

Based on the codebase analysis, the issues stem from:

1. **Incremental Migration Artifacts**: The system was migrated from NestJS to Next.js incrementally, leaving API routes as middleware that duplicates Supabase functionality.

2. **Development Convenience**: Mock data and placeholders were added for development speed but never replaced with real implementations.

3. **Auth Migration Incomplete**: Clerk was previously used for auth. Migration to Supabase Auth was started but not completed, leaving dev mode workarounds.

4. **RLS Not Implemented**: Tables exist in Supabase but RLS policies were never created, forcing the use of service role keys server-side.

5. **Multiple Client Patterns**: Different developers created different client patterns at different times, leading to inconsistency.

## Correctness Properties

Property 1: Bug Condition - Direct Supabase Data Access

_For any_ component that previously used API routes or mock data, the migrated implementation SHALL directly query Supabase using the appropriate client (browser or server) with RLS-enforced access, returning real data from the database.

**Validates: Requirements 2.1, 2.2**

Property 2: Preservation - UI Component Behavior

_For any_ UI component that previously functioned correctly, the migrated implementation SHALL produce exactly the same rendered output and user interactions, preserving all existing functionality while using the new data layer.

**Validates: Requirements 3.1, 3.2, 3.3**

Property 3: RLS Enforcement - Multi-Tenancy Security

_For any_ database query from a client context, the Supabase RLS policies SHALL restrict data access to only rows where `school_id` matches the authenticated user's school, preventing cross-school data leakage.

**Validates: Requirements 4.1, 4.2**

Property 4: Real-Time Subscriptions - Live Updates

_For any_ table designated for real-time updates (exit_requests, scan_sessions, behavior_incidents), the implementation SHALL establish Supabase real-time subscriptions that notify connected clients of changes within 500ms.

**Validates: Requirements 5.1, 5.2**

Property 5: Auth Completeness - Supabase Auth Integration

_For any_ authentication operation (login, session check, logout), the implementation SHALL use Supabase Auth exclusively with proper session management via cookies, eliminating all mock sessions and dev mode workarounds.

**Validates: Requirements 6.1, 6.2**

## Fix Implementation

### Changes Required

#### 1. Consolidate Supabase Client Pattern

**File**: `src/lib/supabase/client.ts`

**Changes**:
- Keep as the single browser client using `createBrowserClient`
- Add typed query helpers for common operations
- Export singleton instance for consistency

**File**: `src/lib/supabase/server.ts`

**Changes**:
- Keep as the single server client using `createServerClient`
- Remove need for `src/lib/server/supabase.ts` admin client
- Add helper to get user context for RLS

**File**: `src/lib/services/supabase.service.ts`

**Changes**:
- Deprecate and remove this file
- Migrate all methods to use `src/lib/supabase/client.ts` or server client
- Update all imports throughout codebase

**File**: `src/lib/server/supabase.ts`

**Changes**:
- Remove this file entirely
- Service role key only needed for migrations and webhooks
- Move to a scripts-only location if needed

#### 2. Implement RLS Policies

**File**: `supabase/migrations/001_rls_policies.sql` (new)

**Policies by Table**:

```sql
-- Enable RLS on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavior_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE exit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_swap_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE movement_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE privilege_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE principal_recognition ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavior_escalation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE exit_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_swaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_replacements ENABLE ROW LEVEL SECURITY;
ALTER TABLE computed_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_template_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_swap_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE recognition_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_status_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_settings ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's school_id
CREATE OR REPLACE FUNCTION auth.school_id()
RETURNS INTEGER AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::json->>'school_id',
    (SELECT school_id FROM teachers WHERE user_id = auth.uid() LIMIT 1)
  )::INTEGER;
$$ LANGUAGE SQL STABLE;

-- Students: Users can only see students from their school
CREATE POLICY "Users can view students from their school"
  ON students FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can insert students for their school"
  ON students FOR INSERT
  WITH CHECK (school_id = auth.school_id());

CREATE POLICY "Teachers can update students from their school"
  ON students FOR UPDATE
  USING (school_id = auth.school_id())
  WITH CHECK (school_id = auth.school_id());

-- Teachers: Users can view teachers from their school
CREATE POLICY "Users can view teachers from their school"
  ON teachers FOR SELECT
  USING (school_id = auth.school_id());

-- Classes: School-scoped access
CREATE POLICY "Users can view classes from their school"
  ON classes FOR SELECT
  USING (school_id = auth.school_id());

-- Behavior Incidents: School-scoped with role-based write
CREATE POLICY "Users can view incidents from their school"
  ON behavior_incidents FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can create incidents for their school"
  ON behavior_incidents FOR INSERT
  WITH CHECK (school_id = auth.school_id());

CREATE POLICY "Teachers can update incidents from their school"
  ON behavior_incidents FOR UPDATE
  USING (school_id = auth.school_id())
  WITH CHECK (school_id = auth.school_id());

-- Exit Requests: School-scoped with role-based operations
CREATE POLICY "Users can view exit requests from their school"
  ON exit_requests FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can create exit requests for their school"
  ON exit_requests FOR INSERT
  WITH CHECK (school_id = auth.school_id());

CREATE POLICY "Teachers can update exit requests from their school"
  ON exit_requests FOR UPDATE
  USING (school_id = auth.school_id())
  WITH CHECK (school_id = auth.school_id());

-- Scan Events: School-scoped
CREATE POLICY "Users can view scan events from their school"
  ON scan_events FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can insert scan events for their school"
  ON scan_events FOR INSERT
  WITH CHECK (school_id = auth.school_id());

-- Scan Sessions: School-scoped
CREATE POLICY "Users can view scan sessions from their school"
  ON scan_sessions FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can manage scan sessions for their school"
  ON scan_sessions FOR ALL
  USING (school_id = auth.school_id())
  WITH CHECK (school_id = auth.school_id());

-- Schedules: School-scoped
CREATE POLICY "Users can view schedules from their school"
  ON schedules FOR SELECT
  USING (school_id = auth.school_id());

-- Destinations: School-scoped
CREATE POLICY "Users can view destinations from their school"
  ON destinations FOR SELECT
  USING (school_id = auth.school_id());

-- Lesson Swap Requests: School-scoped with teacher ownership
CREATE POLICY "Users can view swap requests from their school"
  ON lesson_swap_requests FOR SELECT
  USING (school_id = auth.school_id());

CREATE POLICY "Teachers can manage their swap requests"
  ON lesson_swap_requests FOR ALL
  USING (
    school_id = auth.school_id() 
    AND (requester_teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid())
         OR target_teacher_id = (SELECT id FROM teachers WHERE user_id = auth.uid()))
  );

-- Daily Analytics: Read-only for school
CREATE POLICY "Users can view analytics from their school"
  ON daily_analytics FOR SELECT
  USING (school_id = auth.school_id());

-- Alert Log: School-scoped
CREATE POLICY "Users can view alerts from their school"
  ON alert_log FOR SELECT
  USING (school_id = auth.school_id());

-- Movement Log: School-scoped
CREATE POLICY "Users can view movement log from their school"
  ON movement_log FOR SELECT
  USING (school_id = auth.school_id());

-- Schedule Templates: School-scoped
CREATE POLICY "Users can view schedule templates from their school"
  ON schedule_templates FOR SELECT
  USING (school_id = auth.school_id());

-- School Settings: School-scoped
CREATE POLICY "Users can view their school settings"
  ON school_settings FOR SELECT
  USING (school_id = auth.school_id());

-- Schools: All authenticated users can view
CREATE POLICY "Authenticated users can view schools"
  ON schools FOR SELECT
  TO authenticated
  USING (true);
```

#### 3. Migrate API Routes to Direct Supabase Calls

**Remove these API routes** (replace with direct client calls):

| API Route | Replacement |
|-----------|-------------|
| `/api/students/` | `supabase.from('students').select(...)` |
| `/api/users/` | `supabase.from('teachers').select(...)` |
| `/api/exits/` | `supabase.from('exit_requests').select(...)` |
| `/api/behavior/` | `supabase.from('behavior_incidents').select(...)` |
| `/api/attendance/bulk/` | `supabase.from('scan_events').insert(...)` |
| `/api/attendance/[studentId]/` | `supabase.from('scan_events').select(...)` |
| `/api/intelligence/briefing/` | Supabase RPC: `get_morning_briefing` |
| `/api/intelligence/dashboard-stats/` | Direct queries in IntelligenceService |
| `/api/lesson-swap/` | `supabase.from('lesson_swap_requests')...` |
| `/api/find-student/` | `supabase.from('students').select().ilike(...)` |
| `/api/health/` | Keep for monitoring |

**Migration Pattern**:

Before (API Route):
```typescript
// src/app/api/students/route.ts
export async function GET(request: Request) {
  const auth = await validateAuth(request);
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from('students').select('*').eq('school_id', auth.schoolId);
  return Response.json(data);
}
```

After (Direct Client):
```typescript
// In component or hook
const supabase = createClient();
const { data: students } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId)  // RLS enforces this automatically
  .eq('active', true)
  .order('full_name_ar');
```

#### 4. Remove Mock Data and Placeholders

**Files to clean**:

| File | Issue | Fix |
|------|-------|-----|
| `src/lib/services/period-detection-service.ts` | `mockTemplates` object | Query `schedule_templates` table |
| `src/lib/services/principal-api.service.ts` | Multiple `// Placeholder` comments | Implement real queries |
| `src/lib/services/api.service.ts` | `late_today: 0, // TODO` | Calculate from scan timestamps |
| `src/lib/auth/supabase-auth.ts` | Dev mode mock session | Use real Supabase Auth |
| `src/lib/scanner/qr-validation.ts` | `// TODO: Implement actual HMAC` | Implement or use Edge Function |
| `src/lib/scanner/session-manager.ts` | `// TODO: Load roster` | Implement IndexedDB + Supabase sync |
| `src/lib/hooks/use-principal-data.ts` | `exceededTime: 0, // TODO` | Query exit_requests with overdue status |

**Mock Data Directory**: Remove `src/lib/mock-data/` entirely after verifying no references.

#### 5. Implement Complete Supabase Auth

**File**: `src/lib/auth/supabase-auth.ts`

**Changes**:
```typescript
// Remove dev mode mock, implement real auth
import { createClient } from '@/lib/supabase/client';

export async function getCurrentSession() {
  const supabase = createClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error || !session) return null;
  
  // Get teacher info from user metadata or query
  const { data: teacher } = await supabase
    .from('teachers')
    .select('id, school_id, role, person_id, full_name_ar')
    .eq('user_id', session.user.id)
    .single();
    
  return {
    user: {
      id: session.user.id,
      email: session.user.email!,
      name: teacher?.full_name_ar || session.user.email!,
      role: teacher?.role || 'teacher',
      schoolId: teacher?.school_id!,
      personId: teacher?.person_id!,
    },
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
  };
}
```

**File**: `src/middleware.ts` (new or update)

**Changes**:
```typescript
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  // Protect routes
  if (!session && !request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

#### 6. Implement Real-Time Subscriptions

**File**: `src/lib/hooks/use-exit-requests-subscription.ts` (new)

```typescript
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { ExitRequest } from '@/types';

export function useExitRequestsSubscription(schoolId: number) {
  const [requests, setRequests] = useState<ExitRequest[]>([]);
  const supabase = createClient();

  useEffect(() => {
    // Initial fetch
    const fetchInitial = async () => {
      const { data } = await supabase
        .from('exit_requests')
        .select('*, students(*), teachers(*)')
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false });
      if (data) setRequests(data);
    };
    
    fetchInitial();

    // Subscribe to changes
    const channel = supabase
      .channel(`exit_requests:school_${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setRequests((prev) => [payload.new as ExitRequest, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setRequests((prev) =>
              prev.map((r) => (r.id === payload.new.id ? payload.new as ExitRequest : r))
            );
          } else if (payload.eventType === 'DELETE') {
            setRequests((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, supabase]);

  return requests;
}
```

**Tables for Real-Time**:
- `exit_requests` - Live exit request updates
- `scan_sessions` - Live scan session progress
- `behavior_incidents` - Live incident notifications for principals
- `alert_log` - Live alert notifications

#### 7. Create Server Actions for Mutations

**File**: `src/lib/actions/exit-requests.ts` (new)

```typescript
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createExitRequest(formData: FormData) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: teacher } = await supabase
    .from('teachers')
    .select('id, school_id, person_id')
    .eq('user_id', user.id)
    .single();

  if (!teacher) throw new Error('Teacher not found');

  const studentId = Number(formData.get('student_id'));
  const destinationId = formData.get('destination_id') as string;
  const durationMinutes = Number(formData.get('duration_minutes')) || 10;

  const requestedAt = new Date();
  const expectedReturnAt = new Date(requestedAt.getTime() + durationMinutes * 60000);

  const { data, error } = await supabase
    .from('exit_requests')
    .insert({
      school_id: teacher.school_id,
      student_id: studentId,
      teacher_id: teacher.id,
      destination_id: destinationId,
      duration_minutes: durationMinutes,
      requested_at: requestedAt.toISOString(),
      expected_return_at: expectedReturnAt.toISOString(),
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;

  revalidatePath('/exits');
  return data;
}

export async function approveExitRequest(requestId: string) {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from('exit_requests')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
    })
    .eq('id', requestId);

  if (error) throw error;

  revalidatePath('/exits');
}
```

#### 8. Error Handling Strategy

**File**: `src/lib/errors/supabase-errors.ts` (new)

```typescript
import { PostgrestError, AuthError } from '@supabase/supabase-js';

export function handleSupabaseError(error: PostgrestError | AuthError | Error): never {
  // RLS violation
  if ('code' in error && error.code === 'PGRST301') {
    throw new Error('You do not have permission to access this resource');
  }
  
  // Auth errors
  if (error instanceof AuthError) {
    if (error.message.includes('JWT')) {
      throw new Error('Session expired. Please log in again.');
    }
    throw new Error(error.message);
  }
  
  // Database errors
  if ('code' in error) {
    switch (error.code) {
      case '23505':
        throw new Error('This record already exists');
      case '23503':
        throw new Error('Referenced record not found');
      case '23502':
        throw new Error('Required field is missing');
      default:
        throw new Error(`Database error: ${error.message}`);
    }
  }
  
  throw error;
}

// Hook for error handling in components
export function useSupabaseError() {
  return (error: unknown) => {
    console.error('Supabase error:', error);
    
    if (error instanceof Error) {
      // Show toast notification
      return error.message;
    }
    
    return 'An unexpected error occurred';
  };
}
```

## Testing Strategy

### Validation Approach

The testing strategy follows a three-phase approach: first, verify RLS policies prevent unauthorized access; second, verify all components work with real Supabase data; third, verify real-time subscriptions deliver updates correctly.

### Exploratory Bug Condition Checking

**Goal**: Identify remaining mock data, API routes, and incomplete implementations before migration.

**Test Plan**: Run grep searches for TODO, mock, placeholder, and API route patterns. Verify each file against the expected state.

**Test Cases**:
1. **Mock Data Search**: `grep -r "mock" src/lib/` - should return 0 results after cleanup
2. **TODO Search**: `grep -r "TODO" src/lib/` - should only have legitimate future enhancements
3. **API Route Audit**: List all files in `src/app/api/` - should only contain health check
4. **Placeholder Search**: `grep -r "Placeholder" src/` - should return 0 results

**Expected Counterexamples**:
- Files still using `getSupabaseAdmin()`
- Components calling `/api/` routes
- Services returning hardcoded data

### Fix Checking

**Goal**: Verify that all data operations work correctly with the new Supabase integration.

**Pseudocode:**
```
FOR ALL table IN [students, teachers, behavior_incidents, exit_requests, scan_events] DO
  result := supabase.from(table).select('*').limit(1)
  ASSERT result.error IS NULL
  ASSERT result.data IS ARRAY
END FOR

FOR ALL mutation IN [create, update, delete] DO
  result := performMutation(mutation)
  ASSERT result.success = true
  ASSERT RLS enforced = true
END FOR
```

### Preservation Checking

**Goal**: Verify that UI components render identically with the new data layer.

**Pseudocode:**
```
FOR ALL page IN [dashboard, scanner, behavior, exits, lesson-swap] DO
  oldRender := renderPage(page, oldDataLayer)
  newRender := renderPage(page, newSupabaseLayer)
  ASSERT oldRender = newRender
END FOR
```

**Testing Approach**: Visual regression testing with Playwright or Percy to catch UI changes.

### Unit Tests

- Test RLS policies with different user roles
- Test each Server Action with mocked Supabase
- Test error handling for common Supabase errors
- Test real-time subscription setup and teardown

### Property-Based Tests

- Generate random student data and verify CRUD operations
- Generate random exit requests and verify state transitions
- Test that RLS always filters by school_id
- Test that all queries return within performance bounds

### Integration Tests

- Test full authentication flow (login → session → logout)
- Test complete exit request lifecycle (create → approve → return)
- Test behavior incident creation and escalation
- Test scan session with multiple scan events
- Test lesson swap request and approval flow

### Migration Verification Checklist

1. **RLS Policies**
   - [ ] All 30+ tables have RLS enabled
   - [ ] Policies restrict by school_id
   - [ ] Service role can still bypass for migrations
   - [ ] No cross-school data leakage possible

2. **API Routes Removed**
   - [ ] `/api/students/` removed
   - [ ] `/api/users/` removed
   - [ ] `/api/exits/` removed
   - [ ] `/api/behavior/` removed
   - [ ] `/api/attendance/` removed
   - [ ] `/api/intelligence/` removed
   - [ ] `/api/lesson-swap/` removed
   - [ ] `/api/find-student/` removed
   - [ ] `/api/health/` retained

3. **Mock Data Removed**
   - [ ] `src/lib/mock-data/` directory deleted
   - [ ] No `mock` references in code
   - [ ] No `placeholder` values in production code
   - [ ] No hardcoded dev sessions

4. **Auth Complete**
   - [ ] Supabase Auth used exclusively
   - [ ] Middleware protects routes
   - [ ] Session refresh works
   - [ ] Logout clears session

5. **Real-Time Working**
   - [ ] Exit requests update live
   - [ ] Scan sessions show progress
   - [ ] Behavior incidents notify
   - [ ] Alerts appear immediately

6. **Error Handling**
   - [ ] RLS errors show friendly messages
   - [ ] Network errors handled gracefully
   - [ ] Loading states on all data fetches
   - [ ] Empty states for no data

### Performance Benchmarks

| Operation | Target | Measurement |
|-----------|--------|-------------|
| Student list query | < 200ms | `supabase.from('students').select()` |
| Exit request create | < 150ms | Server Action |
| Real-time event delivery | < 500ms | Subscription latency |
| Dashboard stats | < 300ms | Aggregated queries |
| Scan event insert (bulk) | < 100ms per 10 records | Batch insert |

### Rollback Plan

If issues arise:
1. Keep API routes in a backup branch
2. RLS policies can be disabled with `ALTER TABLE ... DISABLE ROW LEVEL SECURITY`
3. Mock data can be temporarily restored from git history
4. Auth can fall back to dev mode if Supabase Auth has issues
