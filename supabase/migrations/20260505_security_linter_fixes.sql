-- Security Linter Fixes Migration
-- Addresses critical security issues identified by Supabase database linter
-- Date: 2026-05-05

-- ============================================================================
-- PHASE 1: CRITICAL SECURITY FIXES
-- ============================================================================

-- 1. Revoke dangerous function access from anon role
-- These functions should NEVER be accessible without authentication

REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user(text, text, text, text, public.user_role, public.user_role[], uuid, text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user(text, text, text, text, public.user_role, public.user_role[], uuid, text) FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.switch_user_role(uuid, public.user_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.switch_user_role(uuid, public.user_role) FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.generate_user_login_token(uuid, integer) FROM anon;

REVOKE EXECUTE ON FUNCTION public.get_email_from_username(text) FROM anon;

-- 2. Fix overly permissive RLS policy on student_affairs_notifications
DROP POLICY IF EXISTS system_insert_notifications ON public.student_affairs_notifications;

CREATE POLICY system_insert_notifications ON public.student_affairs_notifications
  FOR INSERT
  WITH CHECK (
    -- Only allow service role or authenticated users with proper permissions
    auth.role() = 'service_role' OR
    (
      auth.uid() IS NOT NULL AND
      EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('admin', 'student_affairs', 'principal')
      )
    )
  );

-- ============================================================================
-- PHASE 2: REDUCE GRAPHQL SCHEMA EXPOSURE
-- ============================================================================

-- Revoke SELECT from anon on sensitive audit/log tables
-- These should only be accessible to authenticated staff

REVOKE SELECT ON public.attendance_audit_log FROM anon;
REVOKE SELECT ON public.audit_trail_2026_05 FROM anon;
REVOKE SELECT ON public.audit_trail_2026_06 FROM anon;
REVOKE SELECT ON public.audit_trail_2026_07 FROM anon;
REVOKE SELECT ON public.audit_trail_2026_08 FROM anon;
REVOKE SELECT ON public.consent_audit_log FROM anon;
REVOKE SELECT ON public.schedule_audit_log FROM anon;

-- Revoke SELECT from anon on internal/system tables
REVOKE SELECT ON public.attendance_scan_logs FROM anon;
REVOKE SELECT ON public.user_login_tokens FROM anon;

-- ============================================================================
-- PHASE 3: SECURITY DEFINER FUNCTION IMPROVEMENTS
-- ============================================================================

-- Add comments to document why certain functions need SECURITY DEFINER
COMMENT ON FUNCTION public.check_rate_limit(text, text, text, integer, integer) IS 
  'SECURITY DEFINER: Needs elevated permissions to write to rate_limit_tracking table';

COMMENT ON FUNCTION public.log_sensitive_operation() IS 
  'SECURITY DEFINER: Needs elevated permissions to write audit logs';

COMMENT ON FUNCTION public.notify_student_affairs_behavior() IS 
  'SECURITY DEFINER: Needs elevated permissions to create notifications';

COMMENT ON FUNCTION public.notify_student_affairs_exit() IS 
  'SECURITY DEFINER: Needs elevated permissions to create notifications';

COMMENT ON FUNCTION public.sync_user_email_from_auth() IS 
  'SECURITY DEFINER: Needs elevated permissions to sync from auth.users';

COMMENT ON FUNCTION public.sync_user_email_on_auth_insert() IS 
  'SECURITY DEFINER: Needs elevated permissions to sync from auth.users';

-- ============================================================================
-- PHASE 4: SECURITY DEFINER VIEW DOCUMENTATION
-- ============================================================================

-- Add comments to document why views need SECURITY DEFINER
COMMENT ON VIEW public.teachers IS 
  'SECURITY DEFINER: Aggregates data from users table with elevated permissions';

COMMENT ON VIEW public.teacher_class_access IS 
  'SECURITY DEFINER: Provides filtered access to class assignments';

COMMENT ON VIEW public.students_teacher_view IS 
  'SECURITY DEFINER: Provides teachers filtered access to their students';

COMMENT ON VIEW public.consent_compliance_report IS 
  'SECURITY DEFINER: Aggregates consent data for compliance reporting';

COMMENT ON VIEW public.student_consent_status IS 
  'SECURITY DEFINER: Provides consent status with privacy protections';

COMMENT ON VIEW public.health_card_permissions IS 
  'SECURITY DEFINER: Determines health card access permissions';

-- ============================================================================
-- PHASE 5: MOVE EXTENSION TO PROPER SCHEMA
-- ============================================================================

-- Create extensions schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS extensions;

-- Move pg_net extension to extensions schema
-- Note: This requires superuser privileges and may need to be done manually
-- ALTER EXTENSION pg_net SET SCHEMA extensions;

-- ============================================================================
-- PHASE 6: ADDITIONAL SECURITY IMPROVEMENTS
-- ============================================================================

-- Ensure service role functions are properly restricted
-- Grant execute only to specific roles for admin functions

-- Create a custom role for admin operations if needed
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'admin_role') THEN
    CREATE ROLE admin_role;
  END IF;
END
$$;

-- Grant admin functions to admin_role only
GRANT EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user TO admin_role;
GRANT EXECUTE ON FUNCTION public.switch_user_role TO admin_role;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Run these queries to verify the fixes:

-- 1. Check that dangerous functions are not accessible to anon
-- SELECT routine_name, grantee, privilege_type
-- FROM information_schema.routine_privileges
-- WHERE routine_schema = 'public'
-- AND routine_name IN ('seed_imam_muhanna_upsert_user', 'switch_user_role', 'generate_user_login_token')
-- AND grantee = 'anon';
-- Should return 0 rows

-- 2. Check RLS policy on student_affairs_notifications
-- SELECT * FROM pg_policies
-- WHERE tablename = 'student_affairs_notifications'
-- AND policyname = 'system_insert_notifications';

-- 3. Check anon access to audit tables
-- SELECT table_name, grantee, privilege_type
-- FROM information_schema.table_privileges
-- WHERE table_schema = 'public'
-- AND table_name LIKE '%audit%'
-- AND grantee = 'anon'
-- AND privilege_type = 'SELECT';
-- Should return 0 rows for audit tables

-- ============================================================================
-- ROLLBACK INSTRUCTIONS
-- ============================================================================

-- If you need to rollback these changes:
-- 1. Re-grant execute permissions to anon/authenticated
-- 2. Restore original RLS policy
-- 3. Re-grant SELECT on audit tables to anon
-- See rollback migration: 20260505_security_linter_fixes_rollback.sql
