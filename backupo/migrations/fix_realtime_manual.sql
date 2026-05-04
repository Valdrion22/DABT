-- Fix Realtime - RUN IN SUPABASE SQL EDITOR
-- The remote API doesn't support REPLICA IDENTITY commands
-- Copy/paste this entire file into Supabase SQL Editor and run

-- 1. Set REPLICA IDENTITY FULL (required for realtime DELETE/UPDATE events)
ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;
ALTER TABLE exit_requests REPLICA IDENTITY FULL;
ALTER TABLE scan_sessions REPLICA IDENTITY FULL;
ALTER TABLE alert_log REPLICA IDENTITY FULL;

-- 2. Verify replica identity is set
SELECT 
  c.relname AS table_name,
  CASE c.relreplident
    WHEN 'd' THEN 'default'
    WHEN 'n' THEN 'nothing'
    WHEN 'f' THEN 'full'
    WHEN 'i' THEN 'index'
  END AS replica_identity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
ORDER BY c.relname;

-- Expected output: all 4 tables should show 'full'
