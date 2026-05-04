-- Debug Realtime CHANNEL_ERROR
-- Run this in Supabase SQL Editor

-- 1. Verify tables are in publication (should show all 4)
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
  AND tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
ORDER BY tablename;

-- 2. Check if RLS is blocking realtime (common cause of CHANNEL_ERROR)
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
ORDER BY tablename;

-- 3. Check RLS policies for SELECT (realtime needs SELECT permission)
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND cmd IN ('SELECT', 'ALL')
ORDER BY tablename, policyname;

-- 4. If RLS is blocking, grant realtime SELECT access
-- Uncomment and run if policies are missing:

-- GRANT SELECT ON behavior_incidents TO authenticated;
-- GRANT SELECT ON exit_requests TO authenticated;
-- GRANT SELECT ON scan_sessions TO authenticated;
-- GRANT SELECT ON alert_log TO authenticated;
