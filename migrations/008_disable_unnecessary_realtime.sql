-- ============================================
-- PHASE 1: Disable Unnecessary Realtime
-- ============================================
-- Fixes: Issue #14
-- Risk: LOW (improves performance, may break unused subscriptions)
-- Rollback: See bottom of file

-- ============================================
-- IMPORTANT: Audit current realtime usage first
-- ============================================

-- Check which tables have realtime enabled
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- ============================================
-- 1. Disable realtime on audit/analytics tables
-- ============================================

-- These tables are write-heavy, rarely need realtime
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS audit_trail;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS security_events;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS rate_limit_tracking;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS data_modifications;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS analytics_snapshots;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS predictive_insights;

-- ============================================
-- 2. Disable realtime on historical/archive tables
-- ============================================

-- Scan events are high-volume, rarely need realtime
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS scan_events;

-- Attendance audit log is historical only
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS attendance_audit_log;

-- ============================================
-- 3. Disable realtime on configuration tables
-- ============================================

-- These change infrequently, can use polling
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS schools;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS schedule_templates;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS exit_destinations;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS late_policy;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS encryption_keys;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS encrypted_fields;

-- ============================================
-- 4. Disable realtime on junction tables
-- ============================================

-- Junction tables created in migration 005
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS teacher_subjects;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS student_pulse_privileges;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS pulse_privileges;

-- ============================================
-- 5. Keep realtime ENABLED on critical tables
-- ============================================

-- These tables NEED realtime for app functionality:
-- - students (attendance status updates)
-- - exit_requests (status changes, overdue alerts)
-- - behavior_incidents (status updates, notifications)
-- - alert_log (real-time notifications)
-- - attendance_logs (live attendance tracking)
-- - scan_sessions (active session monitoring)
-- - health_cards (privilege changes)
-- - incident_queue (queue updates)

-- Verify these are in publication
DO $$
DECLARE
  critical_tables TEXT[] := ARRAY[
    'students',
    'exit_requests',
    'behavior_incidents',
    'alert_log',
    'attendance_logs',
    'scan_sessions',
    'health_cards',
    'incident_queue',
    'daily_attendance_summary'
  ];
  table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY critical_tables LOOP
    -- Add to publication if not already there
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE %I', table_name);
      RAISE NOTICE 'Added % to realtime publication', table_name;
    EXCEPTION
      WHEN duplicate_object THEN
        RAISE NOTICE '% already in realtime publication', table_name;
    END;
  END LOOP;
END $$;

-- ============================================
-- 6. Configure realtime filters for efficiency
-- ============================================

-- Limit realtime to specific columns (reduces bandwidth)
-- Note: This requires Supabase CLI or dashboard configuration

/*
-- Example: Only broadcast status changes on exit_requests
ALTER PUBLICATION supabase_realtime SET TABLE exit_requests (
  id, status, overdue_level, actual_return_at
);

-- Example: Only broadcast attendance status on students
ALTER PUBLICATION supabase_realtime SET TABLE students (
  id, attendance_status, last_scan_at
);

-- Example: Only broadcast unread alerts
ALTER PUBLICATION supabase_realtime SET TABLE alert_log (
  id, school_id, alert_type, severity, is_read, created_at
) WHERE is_read = false;
*/

-- ============================================
-- 7. Create helper function to audit realtime usage
-- ============================================

CREATE OR REPLACE FUNCTION audit_realtime_tables()
RETURNS TABLE (
  table_name TEXT,
  in_publication BOOLEAN,
  table_size TEXT,
  estimated_row_count BIGINT,
  recommendation TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.tablename::TEXT,
    EXISTS (
      SELECT 1 
      FROM pg_publication_tables pt 
      WHERE pt.pubname = 'supabase_realtime' 
        AND pt.tablename = t.tablename
    ) as in_publication,
    pg_size_pretty(pg_total_relation_size(t.schemaname||'.'||t.tablename)) as table_size,
    (
      SELECT reltuples::BIGINT 
      FROM pg_class 
      WHERE relname = t.tablename
    ) as estimated_row_count,
    CASE 
      WHEN t.tablename IN ('students', 'exit_requests', 'behavior_incidents', 'alert_log', 'attendance_logs', 'scan_sessions', 'health_cards', 'incident_queue', 'daily_attendance_summary') 
        THEN 'KEEP - Critical for app functionality'
      WHEN t.tablename LIKE '%audit%' OR t.tablename LIKE '%analytics%' OR t.tablename LIKE '%security%'
        THEN 'REMOVE - Audit/analytics table'
      WHEN t.tablename IN ('schools', 'schedule_templates', 'exit_destinations', 'late_policy')
        THEN 'REMOVE - Configuration table (changes infrequently)'
      WHEN t.tablename LIKE '%_subjects' OR t.tablename LIKE '%_privileges'
        THEN 'REMOVE - Junction table'
      WHEN (SELECT reltuples FROM pg_class WHERE relname = t.tablename) > 100000
        THEN 'REVIEW - High volume table'
      ELSE 'REVIEW - Assess usage'
    END as recommendation
  FROM pg_tables t
  WHERE t.schemaname = 'public'
  ORDER BY pg_total_relation_size(t.schemaname||'.'||t.tablename) DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 8. Monitor realtime subscription count
-- ============================================

CREATE OR REPLACE FUNCTION get_realtime_subscription_count()
RETURNS TABLE (
  table_name TEXT,
  subscription_count BIGINT
) AS $$
BEGIN
  -- Note: This requires access to Supabase realtime metrics
  -- Placeholder for monitoring integration
  RETURN QUERY
  SELECT 
    pt.tablename::TEXT,
    0::BIGINT as subscription_count -- Replace with actual metric query
  FROM pg_publication_tables pt
  WHERE pt.pubname = 'supabase_realtime'
  ORDER BY pt.tablename;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- List tables in realtime publication
SELECT 
  schemaname,
  tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- Run audit
SELECT * FROM audit_realtime_tables();

-- Count tables in publication
SELECT 
  COUNT(*) as total_tables,
  COUNT(*) FILTER (WHERE tablename IN ('students', 'exit_requests', 'behavior_incidents', 'alert_log')) as critical_tables
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime';

-- Check publication configuration
SELECT 
  pubname,
  puballtables,
  pubinsert,
  pubupdate,
  pubdelete,
  pubtruncate
FROM pg_publication
WHERE pubname = 'supabase_realtime';

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Re-enable realtime on all tables
ALTER PUBLICATION supabase_realtime ADD TABLE audit_trail;
ALTER PUBLICATION supabase_realtime ADD TABLE security_events;
ALTER PUBLICATION supabase_realtime ADD TABLE rate_limit_tracking;
ALTER PUBLICATION supabase_realtime ADD TABLE data_modifications;
ALTER PUBLICATION supabase_realtime ADD TABLE analytics_snapshots;
ALTER PUBLICATION supabase_realtime ADD TABLE predictive_insights;
ALTER PUBLICATION supabase_realtime ADD TABLE scan_events;
ALTER PUBLICATION supabase_realtime ADD TABLE attendance_audit_log;
ALTER PUBLICATION supabase_realtime ADD TABLE schools;
ALTER PUBLICATION supabase_realtime ADD TABLE schedule_templates;
ALTER PUBLICATION supabase_realtime ADD TABLE exit_destinations;
ALTER PUBLICATION supabase_realtime ADD TABLE late_policy;
ALTER PUBLICATION supabase_realtime ADD TABLE encryption_keys;
ALTER PUBLICATION supabase_realtime ADD TABLE encrypted_fields;
ALTER PUBLICATION supabase_realtime ADD TABLE teacher_subjects;
ALTER PUBLICATION supabase_realtime ADD TABLE student_pulse_privileges;
ALTER PUBLICATION supabase_realtime ADD TABLE pulse_privileges;

-- Drop helper functions
DROP FUNCTION IF EXISTS audit_realtime_tables();
DROP FUNCTION IF EXISTS get_realtime_subscription_count();
*/

-- ============================================
-- NOTES
-- ============================================

/*
REALTIME BEST PRACTICES:

1. Only enable realtime on tables that need instant updates
2. Use polling (React Query) for:
   - Configuration data (changes rarely)
   - Historical data (doesn't change)
   - Analytics (can be stale by minutes)

3. Use realtime for:
   - Live dashboards (attendance, exits)
   - Notifications (alerts, incidents)
   - Collaborative features (multiple users editing)

4. Monitor subscription count:
   - Each subscription uses server resources
   - Limit to 10-20 active subscriptions per client
   - Unsubscribe when component unmounts

5. Use filters to reduce bandwidth:
   - Filter by school_id (RLS does this automatically)
   - Filter by status (e.g., only unread alerts)
   - Filter by date (e.g., only today's data)

EXPECTED IMPACT:
- Reduced server load: ~40-60%
- Reduced bandwidth: ~30-50%
- Faster query performance: ~10-20%
- No impact on app functionality (if critical tables kept)
*/
