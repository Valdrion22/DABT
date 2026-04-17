# Implementation Tasks

## Overview

This document outlines the implementation tasks for the full Supabase integration migration. Tasks are organized by phase and dependency order.

---

## Phase 1: Foundation - Client Consolidation & Auth

### 1.1 Consolidate Supabase Client Pattern
- [x] 1.1.1 Audit all existing Supabase client implementations
- [x] 1.1.2 Standardize `src/lib/supabase/client.ts` as the single browser client
- [x] 1.1.3 Standardize `src/lib/supabase/server.ts` as the single server client
- [x] 1.1.4 Add typed query helpers for common operations
- [x] 1.1.5 Deprecate `src/lib/services/supabase.service.ts`
- [x] 1.1.6 Remove `src/lib/server/supabase.ts` admin client (move to scripts if needed)
- [x] 1.1.7 Update all imports throughout codebase to use standardized clients

### 1.2 Implement Complete Supabase Auth
- [ ] 1.2.1 Remove dev mode mock session from `src/lib/auth/supabase-auth.ts`
- [ ] 1.2.2 Implement real `getCurrentSession()` using Supabase Auth
- [ ] 1.2.3 Add teacher info lookup from user metadata
- [ ] 1.2.4 Create or update `src/middleware.ts` for route protection
- [ ] 1.2.5 Implement session refresh handling
- [ ] 1.2.6 Implement proper logout with session clearing
- [ ] 1.2.7 Test complete authentication flow (login → session → logout)

---

## Phase 2: Security - RLS Policies

### 2.1 Create RLS Migration File
- [ ] 2.1.1 Create `supabase/migrations/001_rls_policies.sql`
- [ ] 2.1.2 Add `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` for all 30+ tables
- [ ] 2.1.3 Create `auth.school_id()` helper function

### 2.2 Implement Table-Specific RLS Policies
- [ ] 2.2.1 Add SELECT policy for `students` table
- [ ] 2.2.2 Add INSERT policy for `students` table
- [ ] 2.2.3 Add UPDATE policy for `students` table
- [ ] 2.2.4 Add SELECT policy for `teachers` table
- [ ] 2.2.5 Add SELECT policy for `classes` table
- [ ] 2.2.6 Add SELECT/INSERT/UPDATE policies for `behavior_incidents` table
- [ ] 2.2.7 Add SELECT/INSERT/UPDATE policies for `exit_requests` table
- [ ] 2.2.8 Add SELECT/INSERT policies for `scan_events` table
- [ ] 2.2.9 Add ALL policy for `scan_sessions` table
- [ ] 2.2.10 Add SELECT policy for `schedules` table
- [ ] 2.2.11 Add SELECT policy for `destinations` table
- [ ] 2.2.12 Add SELECT/ALL policies for `lesson_swap_requests` table
- [ ] 2.2.13 Add SELECT policy for `daily_analytics` table
- [ ] 2.2.14 Add SELECT policy for `alert_log` table
- [ ] 2.2.15 Add SELECT policy for `movement_log` table
- [ ] 2.2.16 Add SELECT policy for `schedule_templates` table
- [ ] 2.2.17 Add SELECT policy for `school_settings` table
- [ ] 2.2.18 Add SELECT policy for `schools` table (authenticated users)
- [ ] 2.2.19 Add policies for remaining tables (privilege_cards, principal_recognition, etc.)

### 2.3 Test RLS Policies
- [ ] 2.3.1 Test that RLS prevents cross-school data access
- [ ] 2.3.2 Test that service role can still bypass for migrations
- [ ] 2.3.3 Test policies with different user roles

---

## Phase 3: API Route Migration

### 3.1 Remove Student API Routes
- [ ] 3.1.1 Identify all usages of `/api/students/` route
- [ ] 3.1.2 Replace with direct `supabase.from('students').select()` calls
- [ ] 3.1.3 Delete `src/app/api/students/route.ts`

### 3.2 Remove Users API Routes
- [ ] 3.2.1 Identify all usages of `/api/users/` route
- [ ] 3.2.2 Replace with direct `supabase.from('teachers').select()` calls
- [ ] 3.2.3 Delete `src/app/api/users/route.ts`

### 3.3 Remove Exit Requests API Routes
- [ ] 3.3.1 Identify all usages of `/api/exits/` route
- [ ] 3.3.2 Replace with direct `supabase.from('exit_requests')` calls
- [ ] 3.3.3 Delete `src/app/api/exits/route.ts`

### 3.4 Remove Behavior API Routes
- [ ] 3.4.1 Identify all usages of `/api/behavior/` route
- [ ] 3.4.2 Replace with direct `supabase.from('behavior_incidents')` calls
- [ ] 3.4.3 Delete `src/app/api/behavior/route.ts`

### 3.5 Remove Attendance API Routes
- [ ] 3.5.1 Identify all usages of `/api/attendance/bulk/` route
- [ ] 3.5.2 Replace with direct `supabase.from('scan_events').insert()` calls
- [ ] 3.5.3 Identify all usages of `/api/attendance/[studentId]/` route
- [ ] 3.5.4 Replace with direct `supabase.from('scan_events').select()` calls
- [ ] 3.5.5 Delete `src/app/api/attendance/` directory

### 3.6 Remove Intelligence API Routes
- [ ] 3.6.1 Identify all usages of `/api/intelligence/briefing/` route
- [ ] 3.6.2 Replace with Supabase RPC `get_morning_briefing` or direct queries
- [ ] 3.6.3 Identify all usages of `/api/intelligence/dashboard-stats/` route
- [ ] 3.6.4 Replace with direct queries in IntelligenceService
- [ ] 3.6.5 Delete `src/app/api/intelligence/` directory

### 3.7 Remove Lesson Swap API Routes
- [ ] 3.7.1 Identify all usages of `/api/lesson-swap/` route
- [ ] 3.7.2 Replace with direct `supabase.from('lesson_swap_requests')` calls
- [ ] 3.7.3 Delete `src/app/api/lesson-swap/route.ts`

### 3.8 Remove Find Student API Route
- [ ] 3.8.1 Identify all usages of `/api/find-student/` route
- [ ] 3.8.2 Replace with `supabase.from('students').select().ilike(...)` calls
- [ ] 3.8.3 Delete `src/app/api/find-student/route.ts`

### 3.9 Verify Health API Route Retained
- [ ] 3.9.1 Confirm `/api/health/` route exists and functions correctly
- [ ] 3.9.2 Ensure no other API routes remain except health check

---

## Phase 4: Mock Data & Placeholder Cleanup

### 4.1 Clean Period Detection Service
- [ ] 4.1.1 Remove `mockTemplates` hardcoded object from `src/lib/services/period-detection-service.ts`
- [ ] 4.1.2 Implement query to `schedule_templates` table
- [ ] 4.1.3 Test period detection with real data

### 4.2 Clean Principal API Service
- [ ] 4.2.1 Remove all `// Placeholder` comments from `src/lib/services/principal-api.service.ts`
- [ ] 4.2.2 Implement real queries for dashboard statistics
- [ ] 4.2.3 Calculate real attendance rates from scan data
- [ ] 4.2.4 Test principal dashboard with real data

### 4.3 Clean API Service
- [ ] 4.3.1 Remove `late_today: 0, // TODO` placeholder from `src/lib/services/api.service.ts`
- [ ] 4.3.2 Calculate late count from scan timestamps
- [ ] 4.3.3 Test API service with real calculations

### 4.4 Clean QR Validation
- [ ] 4.4.1 Remove `// TODO: Implement actual HMAC` from `src/lib/scanner/qr-validation.ts`
- [ ] 4.4.2 Implement actual HMAC validation or use Edge Function
- [ ] 4.4.3 Test QR validation with real signatures

### 4.5 Clean Session Manager
- [ ] 4.5.1 Remove `// TODO: Load roster` from `src/lib/scanner/session-manager.ts`
- [ ] 4.5.2 Implement IndexedDB + Supabase sync for roster
- [ ] 4.5.3 Test session manager with real roster loading

### 4.6 Clean Principal Data Hook
- [ ] 4.6.1 Remove `exceededTime: 0, // TODO` from `src/lib/hooks/use-principal-data.ts`
- [ ] 4.6.2 Query exit_requests with overdue status
- [ ] 4.6.3 Test hook with real exceeded time calculations

### 4.7 Remove Mock Data Directory
- [ ] 4.7.1 Verify no references to `src/lib/mock-data/` exist
- [ ] 4.7.2 Delete `src/lib/mock-data/` directory
- [ ] 4.7.3 Run grep to confirm no mock references remain

---

## Phase 5: Real-Time Subscriptions

### 5.1 Create Exit Requests Subscription Hook
- [ ] 5.1.1 Create `src/lib/hooks/use-exit-requests-subscription.ts`
- [ ] 5.1.2 Implement initial fetch of exit requests
- [ ] 5.1.3 Implement real-time subscription for INSERT events
- [ ] 5.1.4 Implement real-time subscription for UPDATE events
- [ ] 5.1.5 Implement real-time subscription for DELETE events
- [ ] 5.1.6 Add proper cleanup on unmount

### 5.2 Create Scan Sessions Subscription Hook
- [ ] 5.2.1 Create `src/lib/hooks/use-scan-sessions-subscription.ts`
- [ ] 5.2.2 Implement real-time progress updates
- [ ] 5.2.3 Add proper cleanup on unmount

### 5.3 Create Behavior Incidents Subscription Hook
- [ ] 5.3.1 Create `src/lib/hooks/use-behavior-incidents-subscription.ts`
- [ ] 5.3.2 Implement real-time incident notifications for principals
- [ ] 5.3.3 Add proper cleanup on unmount

### 5.4 Create Alert Log Subscription Hook
- [ ] 5.4.1 Create `src/lib/hooks/use-alert-log-subscription.ts`
- [ ] 5.4.2 Implement real-time alert notifications
- [ ] 5.4.3 Add proper cleanup on unmount

### 5.5 Enable Real-Time in Supabase
- [ ] 5.5.1 Enable real-time for `exit_requests` table in Supabase dashboard
- [ ] 5.5.2 Enable real-time for `scan_sessions` table
- [ ] 5.5.3 Enable real-time for `behavior_incidents` table
- [ ] 5.5.4 Enable real-time for `alert_log` table

---

## Phase 6: Server Actions for Mutations

### 6.1 Create Exit Requests Server Actions
- [ ] 6.1.1 Create `src/lib/actions/exit-requests.ts`
- [ ] 6.1.2 Implement `createExitRequest()` action
- [ ] 6.1.3 Implement `approveExitRequest()` action
- [ ] 6.1.4 Implement `rejectExitRequest()` action
- [ ] 6.1.5 Implement `markExitReturned()` action
- [ ] 6.1.6 Add proper error handling and revalidation

### 6.2 Create Behavior Incidents Server Actions
- [ ] 6.2.1 Create `src/lib/actions/behavior-incidents.ts`
- [ ] 6.2.2 Implement `createBehaviorIncident()` action
- [ ] 6.2.3 Implement `updateBehaviorIncident()` action
- [ ] 6.2.4 Add proper error handling and revalidation

### 6.3 Create Scan Events Server Actions
- [ ] 6.3.1 Create `src/lib/actions/scan-events.ts`
- [ ] 6.3.2 Implement `createScanEvent()` action
- [ ] 6.3.3 Implement `bulkCreateScanEvents()` action
- [ ] 6.3.4 Add proper error handling and revalidation

### 6.4 Create Lesson Swap Server Actions
- [ ] 6.4.1 Create `src/lib/actions/lesson-swap.ts`
- [ ] 6.4.2 Implement `createSwapRequest()` action
- [ ] 6.4.3 Implement `approveSwapRequest()` action
- [ ] 6.4.4 Implement `rejectSwapRequest()` action
- [ ] 6.4.5 Add proper error handling and revalidation

---

## Phase 7: Error Handling

### 7.1 Create Supabase Error Handling Module
- [ ] 7.1.1 Create `src/lib/errors/supabase-errors.ts`
- [ ] 7.1.2 Implement `handleSupabaseError()` for RLS violations
- [ ] 7.1.3 Implement error handling for Auth errors
- [ ] 7.1.4 Implement error handling for database errors (23505, 23503, 23502)
- [ ] 7.1.5 Create `useSupabaseError()` hook for components

### 7.2 Add Error Boundaries
- [ ] 7.2.1 Add error boundaries to data-fetching components
- [ ] 7.2.2 Implement user-friendly error messages
- [ ] 7.2.3 Add retry mechanisms for transient errors

---

## Phase 8: Testing & Verification

### 8.1 Unit Tests
- [ ] 8.1.1 Test RLS policies with different user roles
- [ ] 8.1.2 Test each Server Action with mocked Supabase
- [ ] 8.1.3 Test error handling for common Supabase errors
- [ ] 8.1.4 Test real-time subscription setup and teardown

### 8.2 Integration Tests
- [ ] 8.2.1 Test full authentication flow (login → session → logout)
- [ ] 8.2.2 Test complete exit request lifecycle (create → approve → return)
- [ ] 8.2.3 Test behavior incident creation and escalation
- [ ] 8.2.4 Test scan session with multiple scan events
- [ ] 8.2.5 Test lesson swap request and approval flow

### 8.3 Property-Based Tests
- [ ] 8.3.1 Generate random student data and verify CRUD operations
- [ ] 8.3.2 Generate random exit requests and verify state transitions
- [ ] 8.3.3 Test that RLS always filters by school_id
- [ ] 8.3.4 Test that all queries return within performance bounds

### 8.4 Migration Verification
- [ ] 8.4.1 Verify all 30+ tables have RLS enabled
- [ ] 8.4.2 Verify no cross-school data leakage possible
- [ ] 8.4.3 Verify all API routes removed except health check
- [ ] 8.4.4 Verify no mock data references remain
- [ ] 8.4.5 Verify Supabase Auth used exclusively
- [ ] 8.4.6 Verify real-time subscriptions working

### 8.5 Performance Benchmarks
- [ ] 8.5.1 Verify student list query < 200ms
- [ ] 8.5.2 Verify exit request create < 150ms
- [ ] 8.5.3 Verify real-time event delivery < 500ms
- [ ] 8.5.4 Verify dashboard stats < 300ms
- [ ] 8.5.5 Verify scan event bulk insert < 100ms per 10 records

---

## Summary

| Phase | Tasks | Subtasks |
|-------|-------|----------|
| Phase 1: Foundation | 2 | 14 |
| Phase 2: Security | 3 | 22 |
| Phase 3: API Migration | 9 | 18 |
| Phase 4: Mock Cleanup | 7 | 16 |
| Phase 5: Real-Time | 5 | 16 |
| Phase 6: Server Actions | 4 | 16 |
| Phase 7: Error Handling | 2 | 7 |
| Phase 8: Testing | 5 | 20 |
| **Total** | **37** | **129** |
