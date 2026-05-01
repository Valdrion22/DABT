-- List ALL SELECT policies for behavior_incidents and exit_requests

SELECT 
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual  -- Shows the USING clause
FROM pg_policies 
WHERE tablename IN ('behavior_incidents', 'exit_requests')
  AND cmd = 'SELECT'
ORDER BY tablename, policyname;
