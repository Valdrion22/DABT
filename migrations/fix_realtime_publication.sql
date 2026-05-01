-- Fix Realtime Publication for Student Affairs
-- Add missing tables to supabase_realtime publication

-- Drop and recreate publication with all required tables
DROP PUBLICATION IF EXISTS supabase_realtime;

CREATE PUBLICATION supabase_realtime FOR TABLE
  behavior_incidents,
  exit_requests,
  scan_sessions,
  scan_events,
  alert_log,
  students,
  attendance_logs,
  daily_attendance_summary,
  health_cards;

-- Verify publication
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- Enable replica identity for realtime updates
ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;
ALTER TABLE exit_requests REPLICA IDENTITY FULL;
ALTER TABLE scan_sessions REPLICA IDENTITY FULL;
ALTER TABLE alert_log REPLICA IDENTITY FULL;

-- Verify RLS policies allow SELECT for authenticated users
-- (Required for realtime subscriptions)

-- Check behavior_incidents
SELECT tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'behavior_incidents' AND cmd = 'SELECT';

-- Check exit_requests
SELECT tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'exit_requests' AND cmd = 'SELECT';

-- Check scan_sessions
SELECT tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'scan_sessions' AND cmd = 'SELECT';

-- Check alert_log
SELECT tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'alert_log' AND cmd = 'SELECT';
