-- Fix Realtime Subscription Errors
-- Tables: behavior_incidents, exit_requests, scan_sessions, alert_log

-- 1. Add tables to realtime publication (skip if already exists)
DO $$
BEGIN
  -- Check and add behavior_incidents
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'behavior_incidents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE behavior_incidents;
  END IF;

  -- Check and add exit_requests
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'exit_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE exit_requests;
  END IF;

  -- Check and add scan_sessions
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'scan_sessions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE scan_sessions;
  END IF;

  -- Check and add alert_log
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'alert_log'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE alert_log;
  END IF;
END $$;

-- 2. Enable replica identity (required for realtime)
ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;
ALTER TABLE exit_requests REPLICA IDENTITY FULL;
ALTER TABLE scan_sessions REPLICA IDENTITY FULL;
ALTER TABLE alert_log REPLICA IDENTITY FULL;

-- 3. Verify RLS policies allow SELECT for authenticated users
-- Check existing policies
DO $$
BEGIN
  -- behavior_incidents
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'behavior_incidents' 
    AND policyname LIKE '%select%'
  ) THEN
    CREATE POLICY "Users can view behavior incidents in their school"
      ON behavior_incidents FOR SELECT
      USING (
        school_id IN (
          SELECT school_id FROM users WHERE id = auth.uid()
        )
      );
  END IF;

  -- exit_requests
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'exit_requests' 
    AND policyname LIKE '%select%'
  ) THEN
    CREATE POLICY "Users can view exit requests in their school"
      ON exit_requests FOR SELECT
      USING (
        school_id IN (
          SELECT school_id FROM users WHERE id = auth.uid()
        )
      );
  END IF;

  -- scan_sessions
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'scan_sessions' 
    AND policyname LIKE '%select%'
  ) THEN
    CREATE POLICY "Users can view scan sessions in their school"
      ON scan_sessions FOR SELECT
      USING (
        school_id IN (
          SELECT school_id FROM users WHERE id = auth.uid()
        )
      );
  END IF;

  -- alert_log
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'alert_log' 
    AND policyname LIKE '%select%'
  ) THEN
    CREATE POLICY "Users can view alerts in their school"
      ON alert_log FOR SELECT
      USING (
        school_id IN (
          SELECT school_id FROM users WHERE id = auth.uid()
        )
      );
  END IF;
END $$;

-- 4. Verify publication includes tables
SELECT 
  schemaname,
  tablename,
  pubname
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
  AND tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
ORDER BY tablename;

-- 5. Verify RLS policies exist
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE tablename IN ('behavior_incidents', 'exit_requests', 'scan_sessions', 'alert_log')
  AND cmd = 'SELECT'
ORDER BY tablename, policyname;
