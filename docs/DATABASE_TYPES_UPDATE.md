# Database Types Update Required

## Issue

The TypeScript database types in `src/lib/supabase/types.ts` are out of sync with the actual database schema. Specifically:

- Database has `school_id` as `UUID`
- Generated types have `school_id` as `number`

## Temporary Fix Applied

Added type casting in affected files:
- `src/features/students/components/student-profile-modal.tsx` - Cast `student.school_id` to `String()`

## Permanent Solution

Regenerate the database types from Supabase:

### Option 1: Using Supabase CLI

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Generate types
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

### Option 2: Using Supabase Dashboard

1. Go to Supabase Dashboard
2. Navigate to your project
3. Go to Settings → API
4. Scroll to "Generate Types"
5. Copy the TypeScript types
6. Replace content in `src/lib/supabase/types.ts`

### Option 3: Manual Update

If you can't regenerate, manually update the types:

```typescript
// In src/lib/supabase/types.ts
export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: number
          school_id: string  // Changed from number to string (UUID)
          // ... other fields
        }
      }
      // Update all tables with school_id:
      // - users
      // - teachers (if exists)
      // - classes
      // - scan_sessions
      // - scan_events
      // - behavior_incidents
      // - exit_requests
      // - exit_destinations
      // - attendance_logs
      // - schedule_templates
      // - class_sessions
      // - alert_log
    }
  }
}
```

## Tables Affected

All tables with `school_id` column need their types updated:

- ✅ `schools` - id is UUID (primary key)
- ⚠️ `users` - school_id should be UUID
- ⚠️ `students` - school_id should be UUID
- ⚠️ `classes` - school_id should be UUID
- ⚠️ `scan_sessions` - school_id should be UUID
- ⚠️ `scan_events` - school_id should be UUID
- ⚠️ `behavior_incidents` - school_id should be UUID
- ⚠️ `exit_requests` - school_id should be UUID
- ⚠️ `exit_destinations` - school_id should be UUID
- ⚠️ `attendance_logs` - school_id should be UUID
- ⚠️ `schedule_templates` - school_id should be UUID
- ⚠️ `class_sessions` - school_id should be UUID
- ⚠️ `alert_log` - school_id should be UUID

## After Regenerating Types

1. Remove temporary type casts:
   ```typescript
   // Remove String() cast
   - apiService.getExitRequests(String(student.school_id))
   + apiService.getExitRequests(student.school_id)
   ```

2. Run TypeScript check:
   ```bash
   npm run type-check
   # or
   npx tsc --noEmit
   ```

3. Verify no type errors remain

## Why This Happened

The database schema was updated to use UUIDs for `school_id`, but the TypeScript types were not regenerated. This is a common issue when:

1. Database migrations are run manually
2. Schema changes are made in Supabase Dashboard
3. Types are not regenerated after schema changes

## Prevention

Add to your workflow:

1. After any database schema change, regenerate types
2. Add type generation to CI/CD pipeline
3. Consider adding a pre-commit hook to check types
4. Document the type generation process in README

## Related Files

- `src/lib/supabase/types.ts` - Generated database types (needs update)
- `src/lib/services/api.service.ts` - Uses correct UUID types
- `src/lib/types/user.ts` - Uses correct UUID types
- `src/features/students/components/student-profile-modal.tsx` - Temporary cast applied
