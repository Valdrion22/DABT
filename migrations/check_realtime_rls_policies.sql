-- Check RLS policies for realtime tables

-- behavior_incidents
SELECT 'behavior_incidents' as table_name, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'behavior_incidents' AND cmd = 'SELECT';

-- exit_requests
SELECT 'exit_requests' as table_name, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'exit_requests' AND cmd = 'SELECT';

-- scan_sessions
SELECT 'scan_sessions' as table_name, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'scan_sessions' AND cmd = 'SELECT';

-- Check if tables are in publication
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;
