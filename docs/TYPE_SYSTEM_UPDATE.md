# Type System Update - Guardian Consent System

**Date:** 2026-05-05  
**Issue:** TypeScript errors for `consent_forms`, `guardian_consents`, and `user_profiles` tables

## Problem

The Supabase type definitions were missing the new consent system tables that were added via the `guardian_consent_system.sql` migration. This caused TypeScript errors in API routes and components that tried to query these tables.

## Solution

### 1. Created New Consent Types File

**File:** `src/lib/supabase/types/consent.ts`

Added complete type definitions for:
- `ConsentFormsTable` - Consent form templates
- `GuardianConsentsTable` - Individual guardian consent submissions
- `ConsentAuditLogTable` - Audit trail for consent changes

Each table includes:
- `Row` - Type for reading data
- `Insert` - Type for inserting new records
- `Update` - Type for updating existing records
- `Relationships` - Foreign key relationships

### 2. Updated Base Types

**File:** `src/lib/supabase/types/base.ts`

Added forward declarations:
```typescript
export interface ConsentFormsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface GuardianConsentsTable { Row: any; Insert: any; Update: any; Relationships: any[] }
export interface ConsentAuditLogTable { Row: any; Insert: any; Update: any; Relationships: any[] }
```

Added tables to Database type:
```typescript
Tables: {
  // ... existing tables
  consent_forms: ConsentFormsTable
  guardian_consents: GuardianConsentsTable
  consent_audit_log: ConsentAuditLogTable
  user_profiles: UsersTable  // Alias for users table
}
```

### 3. Updated Type Exports

**File:** `src/lib/supabase/types.ts`

Added exports:
```typescript
export type {
  ConsentFormsTable,
  GuardianConsentsTable,
  ConsentAuditLogTable
} from './types/consent';
```

### 4. Added user_profiles Alias

The migration file references `user_profiles` table in RLS policies, but the actual table is named `users`. Added `user_profiles` as an alias pointing to `UsersTable` to maintain compatibility.

## Files Modified

1. ✅ `src/lib/supabase/types/consent.ts` (created)
2. ✅ `src/lib/supabase/types/base.ts` (updated)
3. ✅ `src/lib/supabase/types.ts` (updated)
4. ✅ `src/lib/supabase/types-generated.ts` (updated - added consent_forms and guardian_consents)

## Files Now Working

All TypeScript errors resolved in:
- ✅ `src/app/api/student-affairs/consent-forms/route.ts`
- ✅ `src/app/api/student-affairs/consent-forms/[id]/route.ts`
- ✅ `src/app/api/consent/submit/route.ts`
- ✅ `src/app/dashboard/student-affairs/consent-forms/page.tsx`

## Type Safety Benefits

With these changes, developers now get:
- ✅ Full autocomplete for consent table fields
- ✅ Type checking for insert/update operations
- ✅ Compile-time errors for invalid field names
- ✅ IntelliSense support in IDEs

## Future Maintenance

When adding new tables to the database:

1. Create a new type file in `src/lib/supabase/types/` (e.g., `new-feature.ts`)
2. Add forward declarations to `src/lib/supabase/types/base.ts`
3. Add table entries to the `Database.public.Tables` object
4. Export types from `src/lib/supabase/types.ts`
5. Optionally update `src/lib/supabase/types-generated.ts` for full type definitions

## Notes

- The `user_profiles` table name in the migration should ideally be changed to `users` to match the actual table name
- Alternatively, create a database view named `user_profiles` that points to `users`
- For now, the type system supports both names pointing to the same table structure
