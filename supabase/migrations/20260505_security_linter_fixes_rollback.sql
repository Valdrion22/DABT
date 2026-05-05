-- Rollback for Security Linter Fixes Migration
-- Use this ONLY if you need to revert the security fixes
-- Date: 2026-05-05

-- WARNING: This rollback will restore the security vulnerabilities
-- Only use this if you have a specific reason and plan to fix them differently

-- ============================================================================
-- ROLLBACK PHASE 1: RESTORE FUNCTION PERMISSIONS
-- ============================================================================

-- Restore anon access to functions (NOT RECOMMENDED)
GRANT EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user(text, text, text, text, public.user_role, public.user_role[], uuid, text) TO anon;
GRANT EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user(text, text, text, text, public.user_role, public.user_role[], uuid, text) TO authenticated;

GRANT EXECUTE ON FUNCTION public.switch_user_role(uuid, public.user_role) TO anon;
GRANT EXECUTE ON FUNCTION public.switch_user_role(uuid, public.user_role) TO authenticated;

GRANT EXECUTE ON FUNCTION public.generate_user_login_token(uuid, integer) TO anon;

GRANT EXECUTE ON FUNCTION public.get_email_from_username(text) TO anon;

-- ============================================================================
-- ROLLBACK PHASE 2: RESTORE PERMISSIVE RLS POLICY
-- ============================================================================

DROP POLICY IF EXISTS system_insert_notifications ON public.student_affairs_notifications;

CREATE POLICY system_insert_notifications ON public.student_affairs_notifications
  FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- ROLLBACK PHASE 3: RESTORE GRAPHQL SCHEMA EXPOSURE
-- ============================================================================

-- Restore SELECT to anon on audit/log tables
GRANT SELECT ON public.attendance_audit_log TO anon;
GRANT SELECT ON public.audit_trail_2026_05 TO anon;
GRANT SELECT ON public.audit_trail_2026_06 TO anon;
GRANT SELECT ON public.audit_trail_2026_07 TO anon;
GRANT SELECT ON public.audit_trail_2026_08 TO anon;
GRANT SELECT ON public.consent_audit_log TO anon;
GRANT SELECT ON public.schedule_audit_log TO anon;

-- Restore SELECT to anon on internal/system tables
GRANT SELECT ON public.attendance_scan_logs TO anon;
GRANT SELECT ON public.user_login_tokens TO anon;

-- ============================================================================
-- ROLLBACK PHASE 4: REMOVE DOCUMENTATION COMMENTS
-- ============================================================================

COMMENT ON FUNCTION public.check_rate_limit(text, text, text, integer, integer) IS NULL;
COMMENT ON FUNCTION public.log_sensitive_operation() IS NULL;
COMMENT ON FUNCTION public.notify_student_affairs_behavior() IS NULL;
COMMENT ON FUNCTION public.notify_student_affairs_exit() IS NULL;
COMMENT ON FUNCTION public.sync_user_email_from_auth() IS NULL;
COMMENT ON FUNCTION public.sync_user_email_on_auth_insert() IS NULL;

COMMENT ON VIEW public.teachers IS NULL;
COMMENT ON VIEW public.teacher_class_access IS NULL;
COMMENT ON VIEW public.students_teacher_view IS NULL;
COMMENT ON VIEW public.consent_compliance_report IS NULL;
COMMENT ON VIEW public.student_consent_status IS NULL;
COMMENT ON VIEW public.health_card_permissions IS NULL;

-- ============================================================================
-- ROLLBACK PHASE 5: REMOVE ADMIN ROLE
-- ============================================================================

REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user FROM admin_role;
REVOKE EXECUTE ON FUNCTION public.switch_user_role FROM admin_role;

DROP ROLE IF EXISTS admin_role;
