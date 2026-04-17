# Bugfix Requirements Document

## Introduction

This document specifies the requirements for migrating the DABT school management system to use Supabase as the sole backend. The current system has a hybrid architecture with API routes, multiple client patterns, mock data, and incomplete authentication. This migration addresses the "bug" of having incomplete, insecure, and inconsistent data access patterns that prevent production readiness.

The migration affects 6 major modules: Attendance scanning, Behavior management, Exit requests, Principal dashboard, Teacher dashboard, and Lesson swap system. The goal is a production-ready, secure, and maintainable architecture with Row-Level Security (RLS) for multi-tenancy.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a component queries data through API routes THEN the system bypasses Row-Level Security using service role keys, exposing potential cross-school data leakage

1.2 WHEN a service accesses schedule templates THEN the system returns hardcoded `mockTemplates` object instead of querying the `schedule_templates` table

1.3 WHEN the principal dashboard loads statistics THEN the system returns placeholder values like `attendanceRate: 95.0, // Placeholder` instead of real calculated data

1.4 WHEN authentication is checked in development mode THEN the system returns a hardcoded mock session with `// TODO: Implement real Supabase auth when configured`

1.5 WHEN any data operation is performed THEN the system uses one of four different Supabase client patterns (browser client, server client, singleton service, or admin client) inconsistently

1.6 WHEN a client queries data from a different school THEN the system returns data without school_id filtering because RLS policies are not implemented

1.7 WHEN real-time updates are needed for exit requests or scan sessions THEN the system requires manual page refresh because no real-time subscriptions are configured

1.8 WHEN a mutation is performed via API routes THEN the system manually validates auth via JWT instead of using Supabase Auth integration

### Expected Behavior (Correct)

2.1 WHEN a component queries data THEN the system SHALL use direct Supabase client calls with RLS-enforced access, ensuring school-scoped data isolation

2.2 WHEN a service accesses schedule templates THEN the system SHALL query the `schedule_templates` table via Supabase and return real data

2.3 WHEN the principal dashboard loads statistics THEN the system SHALL calculate and return real aggregated data from the database

2.4 WHEN authentication is checked THEN the system SHALL use Supabase Auth exclusively with proper session management via cookies

2.5 WHEN any data operation is performed THEN the system SHALL use one of two standardized client patterns: browser client for client-side, server client for server-side

2.6 WHEN a client queries data THEN the system SHALL enforce RLS policies that restrict access to only rows where `school_id` matches the authenticated user's school

2.7 WHEN real-time updates are needed for exit requests, scan sessions, behavior incidents, or alerts THEN the system SHALL establish Supabase real-time subscriptions that notify within 500ms

2.8 WHEN a mutation is performed THEN the system SHALL use Server Actions with Supabase Auth validation, eliminating API route middleware

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user views the dashboard THEN the system SHALL CONTINUE TO render all UI components identically with the same layouts and visualizations

3.2 WHEN a teacher scans a student QR code THEN the system SHALL CONTINUE TO process the scan and record attendance with the same user workflow

3.3 WHEN a teacher creates a behavior incident THEN the system SHALL CONTINUE TO display the same form and show the same confirmation

3.4 WHEN a teacher requests an exit for a student THEN the system SHALL CONTINUE TO show the same request flow and approval process

3.5 WHEN a principal views the intelligence dashboard THEN the system SHALL CONTINUE TO display the same statistics and charts

3.6 WHEN a user switches between Arabic and English THEN the system SHALL CONTINUE TO display localized content correctly

3.7 WHEN a user accesses the system on mobile devices THEN the system SHALL CONTINUE TO provide the same responsive design experience

3.8 WHEN error states occur THEN the system SHALL CONTINUE TO display user-friendly error messages and loading states

## Bug Condition Specification

### Bug Condition Function

The bug condition identifies components that have incomplete or insecure data access patterns:

```pascal
FUNCTION isBugCondition(X)
  INPUT: X of type CodeComponent
  OUTPUT: boolean
  
  RETURN X.usesMockData = true
         OR X.hasPlaceholder = true
         OR X.bypassesRLS = true
         OR X.usesAPIMiddleware = true
         OR X.authIncomplete = true
         OR X.missingRealTime = true
         OR X.usesInconsistentClient = true
END FUNCTION
```

### Property Specifications

**Property 1: Fix Checking - Direct Supabase Data Access**

```pascal
FOR ALL X WHERE isBugCondition(X) DO
  result ← F'(X)
  ASSERT result.usesSupabaseDirectly = true
  ASSERT result.enforcesRLS = true
  ASSERT result.returnsRealData = true
  ASSERT result.noMockData = true
  ASSERT result.noPlaceholders = true
END FOR
```

**Property 2: Preservation Checking - UI Component Behavior**

```pascal
FOR ALL X WHERE NOT isBugCondition(X) DO
  ASSERT F(X) = F'(X)
  // UI components render identically
  // User workflows function the same
  // Localization works correctly
  // Mobile responsiveness preserved
END FOR
```

**Property 3: RLS Enforcement - Multi-Tenancy Security**

```pascal
FOR ALL query WHERE query.source = 'client' DO
  result ← executeQuery(query)
  ASSERT result.rows.school_id = currentUser.school_id
  ASSERT noCrossSchoolDataLeakage(result)
END FOR
```

**Property 4: Real-Time Subscription Delivery**

```pascal
FOR ALL table IN [exit_requests, scan_sessions, behavior_incidents, alert_log] DO
  subscription ← subscribe(table)
  changeEvent ← triggerChange(table)
  ASSERT subscription.receives(changeEvent) WITHIN 500ms
END FOR
```

**Property 5: Auth Completeness**

```pascal
FOR ALL authOperation IN [login, sessionCheck, logout] DO
  result ← F'(authOperation)
  ASSERT result.usesSupabaseAuth = true
  ASSERT result.noMockSession = true
  ASSERT result.properCookieManagement = true
END FOR
```

## Scope Definition

### In Scope

- Consolidating Supabase client patterns to two standard implementations
- Implementing RLS policies on all 30+ tables
- Removing 9 API routes and replacing with direct Supabase calls
- Cleaning up mock data and placeholder values in 7+ service files
- Implementing complete Supabase Auth integration
- Adding real-time subscriptions for 4 tables
- Creating Server Actions for mutations
- Implementing error handling for Supabase errors

### Out of Scope

- UI component changes (preservation requirement)
- New features or functionality
- Database schema changes
- Performance optimization beyond the migration
- Mobile app development
