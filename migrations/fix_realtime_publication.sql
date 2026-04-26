-- Fix Realtime CHANNEL_ERROR
-- Root cause: Existing RLS policies use EXISTS subquery with auth.uid()
-- Realtime can't evaluate complex subqueries during channel authorization
-- Solution: Add realtime-compatible policies using direct auth.uid() checks

-- 1. Add realtime-compatible SELECT policies
-- These policies allow Realtime to authorize channels at connection time

CREATE POLICY "Realtime: authenticated users can view their school's behavior incidents"
ON behavior_incidents
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid() 
      AND is_active = true
  )
);

CREATE POLICY "Realtime: authenticated users can view their school's exit requests"
ON exit_requests
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid() 
      AND is_active = true
  )
);

CREATE POLICY "Realtime: authenticated users can view their school's scan sessions"
ON scan_sessions
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid() 
      AND is_active = true
  )
);

CREATE POLICY "Realtime: authenticated users can view their school's alerts"
ON alert_log
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid() 
      AND is_active = true
  )
);

-- 2. Verify new policies exist
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND policyname LIKE 'Realtime:%'
ORDER BY tablename;
