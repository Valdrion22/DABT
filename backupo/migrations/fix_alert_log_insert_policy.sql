-- Fix alert_log INSERT policy for server actions
-- Allows authenticated users to create alerts for their school

-- Drop existing INSERT policies if any
DROP POLICY IF EXISTS "Users can create alerts in their school" ON alert_log;
DROP POLICY IF EXISTS "System can create alerts" ON alert_log;

-- Create INSERT policy for alert_log
CREATE POLICY "Users can create alerts in their school"
ON alert_log FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
);

-- Verify policy was created
SELECT 
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'alert_log'
  AND cmd = 'INSERT'
ORDER BY policyname;
