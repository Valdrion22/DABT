-- Verify Realtime Setup
-- Check which tables are in supabase_realtime publication

SELECT 
  schemaname,
  tablename,
  pubname
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
  AND tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
ORDER BY tablename;

-- Check replica identity (required for realtime)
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

-- Check RLS policies for SELECT (required for realtime)
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  qual
FROM pg_policies
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND cmd = 'SELECT'
ORDER BY tablename, policyname;
