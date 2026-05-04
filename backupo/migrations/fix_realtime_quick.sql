-- Quick Realtime Fix
-- Run this if verify_realtime_setup.sql shows issues

-- ============================================================================
-- FIX 1: Add tables to publication (safe to run multiple times)
-- ============================================================================

DO $$
DECLARE
  tables_to_add text[] := ARRAY[
    'behavior_incidents',
    'exit_requests',
    'scan_sessions',
    'scan_events',
    'alert_log',
    'attendance_logs',
    'daily_attendance_summary',
    'students',
    'health_cards'
  ];
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY tables_to_add
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE %I', table_name);
      RAISE NOTICE '✅ Added % to publication', table_name;
    EXCEPTION 
      WHEN duplicate_object THEN
        RAISE NOTICE '⏭️  % already in publication', table_name;
      WHEN undefined_table THEN
        RAISE NOTICE '⚠️  Table % does not exist', table_name;
    END;
  END LOOP;
END $$;

-- ============================================================================
-- FIX 2: Set REPLICA IDENTITY to FULL (required for UPDATE/DELETE events)
-- ============================================================================

ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;
ALTER TABLE exit_requests REPLICA IDENTITY FULL;
ALTER TABLE scan_sessions REPLICA IDENTITY FULL;
ALTER TABLE scan_events REPLICA IDENTITY FULL;
ALTER TABLE alert_log REPLICA IDENTITY FULL;
ALTER TABLE attendance_logs REPLICA IDENTITY FULL;
ALTER TABLE daily_attendance_summary REPLICA IDENTITY FULL;
ALTER TABLE students REPLICA IDENTITY FULL;
ALTER TABLE health_cards REPLICA IDENTITY FULL;

-- ============================================================================
-- FIX 3: Ensure SELECT policies exist (realtime needs SELECT access)
-- ============================================================================

-- behavior_incidents
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'behavior_incidents' 
    AND cmd IN ('SELECT', 'ALL')
  ) THEN
    CREATE POLICY "Users can view school behavior incidents"
    ON behavior_incidents FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
    RAISE NOTICE '✅ Created SELECT policy for behavior_incidents';
  ELSE
    RAISE NOTICE '⏭️  SELECT policy already exists for behavior_incidents';
  END IF;
END $$;

-- exit_requests
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'exit_requests' 
    AND cmd IN ('SELECT', 'ALL')
  ) THEN
    CREATE POLICY "Users can view school exit requests"
    ON exit_requests FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
    RAISE NOTICE '✅ Created SELECT policy for exit_requests';
  ELSE
    RAISE NOTICE '⏭️  SELECT policy already exists for exit_requests';
  END IF;
END $$;

-- scan_sessions
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'scan_sessions' 
    AND cmd IN ('SELECT', 'ALL')
  ) THEN
    CREATE POLICY "Users can view school scan sessions"
    ON scan_sessions FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
    RAISE NOTICE '✅ Created SELECT policy for scan_sessions';
  ELSE
    RAISE NOTICE '⏭️  SELECT policy already exists for scan_sessions';
  END IF;
END $$;

-- alert_log
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'alert_log' 
    AND cmd IN ('SELECT', 'ALL')
  ) THEN
    CREATE POLICY "Users can view school alerts"
    ON alert_log FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
    RAISE NOTICE '✅ Created SELECT policy for alert_log';
  ELSE
    RAISE NOTICE '⏭️  SELECT policy already exists for alert_log';
  END IF;
END $$;

-- students
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'students' 
    AND cmd IN ('SELECT', 'ALL')
  ) THEN
    CREATE POLICY "Users can view school students"
    ON students FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
    RAISE NOTICE '✅ Created SELECT policy for students';
  ELSE
    RAISE NOTICE '⏭️  SELECT policy already exists for students';
  END IF;
END $$;

-- ============================================================================
-- VERIFY: Check everything is working
-- ============================================================================

-- Show publication status
SELECT 
  tablename,
  '✅ Published' as status
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
  AND tablename IN (
    'behavior_incidents',
    'exit_requests',
    'scan_sessions',
    'alert_log',
    'students'
  )
ORDER BY tablename;

-- Show replica identity
SELECT 
  tablename,
  CASE relreplident
    WHEN 'f' THEN '✅ FULL'
    ELSE '⚠️  ' || relreplident::text
  END as replica_identity
FROM pg_class c
JOIN pg_tables t ON t.tablename = c.relname
WHERE t.schemaname = 'public'
  AND t.tablename IN (
    'behavior_incidents',
    'exit_requests',
    'scan_sessions',
    'alert_log',
    'students'
  )
ORDER BY tablename;

-- Show SELECT policies
SELECT 
  tablename,
  COUNT(*) as select_policies
FROM pg_policies
WHERE tablename IN (
  'behavior_incidents',
  'exit_requests',
  'scan_sessions',
  'alert_log',
  'students'
)
AND cmd IN ('SELECT', 'ALL')
GROUP BY tablename
ORDER BY tablename;
