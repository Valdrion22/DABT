# Supabase Security Linter Fixes

This document addresses the security warnings and errors identified by the Supabase database linter.

## Critical Issues (ERROR Level)

### 1. Security Definer Views

**Issue:** 6 views are defined with `SECURITY DEFINER`, which enforces permissions of the view creator rather than the querying user.

**Affected Views:**
- `public.teachers`
- `public.teacher_class_access`
- `public.students_teacher_view`
- `public.consent_compliance_report`
- `public.student_consent_status`
- `public.health_card_permissions`

**Why This Matters:**
Security definer views bypass RLS policies and can expose data that users shouldn't access directly. They should be used carefully and only when necessary.

**Recommended Actions:**

1. **Review each view's necessity** - Determine if SECURITY DEFINER is truly needed
2. **Add explicit RLS policies** - If the view needs elevated permissions, ensure proper RLS policies exist
3. **Consider alternatives** - Use SECURITY INVOKER with proper grants instead

**Migration to Fix:**
```sql
-- Option 1: Change to SECURITY INVOKER (recommended if possible)
CREATE OR REPLACE VIEW public.teachers 
WITH (security_invoker=true) AS
SELECT ... ;

-- Option 2: Keep SECURITY DEFINER but add documentation and audit
-- Ensure RLS policies on underlying tables are sufficient
```

## High Priority Warnings

### 2. Overly Permissive RLS Policy

**Issue:** `student_affairs_notifications` table has an INSERT policy with `WITH CHECK (true)`

**Table:** `public.student_affairs_notifications`
**Policy:** `system_insert_notifications`

**Fix:**
```sql
-- Drop the permissive policy
DROP POLICY IF EXISTS system_insert_notifications ON public.student_affairs_notifications;

-- Create a more restrictive policy
CREATE POLICY system_insert_notifications ON public.student_affairs_notifications
  FOR INSERT
  WITH CHECK (
    -- Only allow system/service role or specific authenticated users
    auth.role() = 'service_role' OR
    -- Add your specific conditions here
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'student_affairs')
    )
  );
```

### 3. GraphQL Schema Exposure

**Issue:** Many tables are visible in GraphQL schema to anonymous users

**Impact:** Schema discovery - attackers can see your database structure

**Recommended Actions:**

For tables that should NOT be publicly discoverable:
```sql
-- Revoke SELECT from anon role
REVOKE SELECT ON public.academic_years FROM anon;
REVOKE SELECT ON public.achievement_certificates FROM anon;
REVOKE SELECT ON public.attendance_audit_log FROM anon;
-- ... repeat for other sensitive tables
```

For tables that SHOULD be publicly readable (like public schedules):
- Keep the current permissions
- Ensure RLS policies properly filter the data

### 4. Security Definer Functions Executable by Anon

**Issue:** 17 SECURITY DEFINER functions can be called without authentication

**High Risk Functions:**
- `seed_imam_muhanna_upsert_user` - Should NEVER be public!
- `switch_user_role` - Critical security function
- `generate_user_login_token` - Authentication bypass risk
- `get_email_from_username` - Privacy concern

**Immediate Fix:**
```sql
-- Revoke execute from anon for critical functions
REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user FROM anon;
REVOKE EXECUTE ON FUNCTION public.switch_user_role FROM anon;
REVOKE EXECUTE ON FUNCTION public.generate_user_login_token FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_email_from_username FROM anon;

-- Consider revoking from authenticated as well for admin-only functions
REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.switch_user_role FROM authenticated;
```

### 5. Extension in Public Schema

**Issue:** `pg_net` extension is in the public schema

**Fix:**
```sql
-- Move extension to extensions schema
CREATE SCHEMA IF NOT EXISTS extensions;
ALTER EXTENSION pg_net SET SCHEMA extensions;
```

### 6. Auth Leaked Password Protection

**Issue:** Password breach detection is disabled

**Fix:** Enable in Supabase Dashboard:
1. Go to Authentication → Policies
2. Enable "Leaked Password Protection"
3. This checks passwords against HaveIBeenPwned.org

## Implementation Priority

### Phase 1: Critical Security (Do Immediately)
1. ✅ Revoke anon access to dangerous functions
2. ✅ Fix overly permissive RLS policy
3. ✅ Review and restrict `seed_imam_muhanna_upsert_user` access

### Phase 2: Data Exposure (Do Soon)
1. ✅ Audit GraphQL schema exposure
2. ✅ Revoke anon SELECT on sensitive tables
3. ✅ Review security definer views

### Phase 3: Best Practices (Do When Possible)
1. ✅ Move pg_net to extensions schema
2. ✅ Enable leaked password protection
3. ✅ Convert security definer functions to security invoker where possible

## Testing After Changes

After applying fixes, test:

1. **Anonymous access:**
   ```bash
   curl -X POST 'https://your-project.supabase.co/rest/v1/rpc/seed_imam_muhanna_upsert_user' \
     -H "apikey: your-anon-key" \
     -H "Content-Type: application/json"
   # Should return 401 or 403
   ```

2. **Authenticated access:**
   - Test that legitimate users can still access their data
   - Verify RLS policies work correctly

3. **GraphQL introspection:**
   - Check that sensitive tables are not in the schema
   - Verify public tables are still accessible

## Migration File

See `supabase/migrations/20260505_security_linter_fixes.sql` for the complete migration.

## References

- [Supabase Database Linter](https://supabase.com/docs/guides/database/database-linter)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Security Definer Functions](https://www.postgresql.org/docs/current/sql-createfunction.html)
