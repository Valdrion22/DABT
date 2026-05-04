-- Fix Realtime CHANNEL_ERROR by adding RLS policies for missing tables
-- and ensuring realtime can subscribe before full user context loads

-- 1. Add SELECT policies for scan_sessions
DROP POLICY IF EXISTS "Teachers can view school scan sessions" ON scan_sessions;
CREATE POLICY "Teachers can view school scan sessions"
ON scan_sessions FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
      AND users.school_id = scan_sessions.school_id
      AND users.is_active = true
  )
);

-- 2. Add SELECT policies for alert_log
DROP POLICY IF EXISTS "Teachers can view school alerts" ON alert_log;
CREATE POLICY "Teachers can view school alerts"
ON alert_log FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
      AND users.school_id = alert_log.school_id
      AND users.is_active = true
  )
);

-- 3. Verify all 4 tables have SELECT policies
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND cmd = 'SELECT'
ORDER BY tablename;
