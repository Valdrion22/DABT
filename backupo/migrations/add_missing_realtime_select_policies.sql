-- Add missing SELECT policies for realtime subscriptions
-- behavior_incidents and exit_requests need SELECT policies for authenticated users

-- behavior_incidents: Add realtime SELECT policy
CREATE POLICY "Realtime: authenticated users can view their school's behavior incidents"
ON behavior_incidents
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid()
  )
);

-- exit_requests: Add realtime SELECT policy
CREATE POLICY "Realtime: authenticated users can view their school's exit requests"
ON exit_requests
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid()
  )
);

-- Verify all 4 tables now have SELECT policies
SELECT tablename, policyname, roles, cmd 
FROM pg_policies 
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND cmd = 'SELECT'
ORDER BY tablename, policyname;
