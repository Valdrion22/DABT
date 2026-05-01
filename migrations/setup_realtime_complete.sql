-- Complete Realtime Setup for DABT
-- Run this in Supabase SQL Editor to enable realtime subscriptions

-- ============================================================================
-- STEP 1: Enable Realtime Publication for All Tables
-- ============================================================================

-- Core tables for realtime updates
-- Note: Ignore "already a member" errors if tables already added
DO $$
BEGIN
  -- behavior_incidents
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE behavior_incidents;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- exit_requests
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE exit_requests;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- scan_sessions
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE scan_sessions;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- scan_events
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE scan_events;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- alert_log
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE alert_log;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- attendance_logs
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE attendance_logs;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- daily_attendance_summary
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE daily_attendance_summary;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- students
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE students;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- administrative_referrals
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE administrative_referrals;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- late_return_alerts
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE late_return_alerts;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- student_events
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE student_events;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  -- health_cards
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE health_cards;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
END $$;

-- ============================================================================
-- STEP 2: Verify Publication (should show all tables above)
-- ============================================================================

SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
  AND tablename IN (
    'behavior_incidents',
    'exit_requests', 
    'scan_sessions',
    'scan_events',
    'alert_log',
    'attendance_logs',
    'daily_attendance_summary',
    'students',
    'administrative_referrals',
    'late_return_alerts',
    'student_events',
    'health_cards'
  )
ORDER BY tablename;

-- ============================================================================
-- STEP 3: Add SELECT Policies for Realtime (RLS must allow SELECT)
-- ============================================================================

-- behavior_incidents
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'behavior_incidents' 
    AND policyname = 'Realtime: users can view school behavior incidents'
  ) THEN
    CREATE POLICY "Realtime: users can view school behavior incidents"
    ON behavior_incidents FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- exit_requests
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'exit_requests' 
    AND policyname = 'Realtime: users can view school exit requests'
  ) THEN
    CREATE POLICY "Realtime: users can view school exit requests"
    ON exit_requests FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- scan_sessions
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'scan_sessions' 
    AND policyname = 'Realtime: users can view school scan sessions'
  ) THEN
    CREATE POLICY "Realtime: users can view school scan sessions"
    ON scan_sessions FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- scan_events
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'scan_events' 
    AND policyname = 'Realtime: users can view school scan events'
  ) THEN
    CREATE POLICY "Realtime: users can view school scan events"
    ON scan_events FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- alert_log
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'alert_log' 
    AND policyname = 'Realtime: users can view school alerts'
  ) THEN
    CREATE POLICY "Realtime: users can view school alerts"
    ON alert_log FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- attendance_logs
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'attendance_logs' 
    AND policyname = 'Realtime: users can view school attendance logs'
  ) THEN
    CREATE POLICY "Realtime: users can view school attendance logs"
    ON attendance_logs FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- daily_attendance_summary
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'daily_attendance_summary' 
    AND policyname = 'Realtime: users can view school attendance summary'
  ) THEN
    CREATE POLICY "Realtime: users can view school attendance summary"
    ON daily_attendance_summary FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- students
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'students' 
    AND policyname = 'Realtime: users can view school students'
  ) THEN
    CREATE POLICY "Realtime: users can view school students"
    ON students FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- administrative_referrals
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'administrative_referrals' 
    AND policyname = 'Realtime: users can view school admin referrals'
  ) THEN
    CREATE POLICY "Realtime: users can view school admin referrals"
    ON administrative_referrals FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- late_return_alerts
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'late_return_alerts' 
    AND policyname = 'Realtime: users can view school late return alerts'
  ) THEN
    CREATE POLICY "Realtime: users can view school late return alerts"
    ON late_return_alerts FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- student_events
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'student_events' 
    AND policyname = 'Realtime: users can view school student events'
  ) THEN
    CREATE POLICY "Realtime: users can view school student events"
    ON student_events FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- health_cards
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'health_cards' 
    AND policyname = 'Realtime: users can view school health cards'
  ) THEN
    CREATE POLICY "Realtime: users can view school health cards"
    ON health_cards FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid()
      )
    );
  END IF;
END $$;

-- ============================================================================
-- STEP 4: Verify RLS Policies (should show SELECT policies for all tables)
-- ============================================================================

SELECT 
  tablename,
  policyname,
  cmd,
  roles
FROM pg_policies
WHERE tablename IN (
  'behavior_incidents',
  'exit_requests',
  'scan_sessions',
  'scan_events',
  'alert_log',
  'attendance_logs',
  'daily_attendance_summary',
  'students',
  'administrative_referrals',
  'late_return_alerts',
  'student_events',
  'health_cards'
)
AND cmd IN ('SELECT', 'ALL')
ORDER BY tablename, policyname;

-- ============================================================================
-- STEP 5: Enable REPLICA IDENTITY for Realtime (required for UPDATE/DELETE)
-- ============================================================================

ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;
ALTER TABLE exit_requests REPLICA IDENTITY FULL;
ALTER TABLE scan_sessions REPLICA IDENTITY FULL;
ALTER TABLE scan_events REPLICA IDENTITY FULL;
ALTER TABLE alert_log REPLICA IDENTITY FULL;
ALTER TABLE attendance_logs REPLICA IDENTITY FULL;
ALTER TABLE daily_attendance_summary REPLICA IDENTITY FULL;
ALTER TABLE students REPLICA IDENTITY FULL;
ALTER TABLE administrative_referrals REPLICA IDENTITY FULL;
ALTER TABLE late_return_alerts REPLICA IDENTITY FULL;
ALTER TABLE student_events REPLICA IDENTITY FULL;
ALTER TABLE health_cards REPLICA IDENTITY FULL;

-- ============================================================================
-- STEP 6: Verify REPLICA IDENTITY
-- ============================================================================

SELECT 
  schemaname,
  tablename,
  CASE relreplident
    WHEN 'd' THEN 'default'
    WHEN 'n' THEN 'nothing'
    WHEN 'f' THEN 'full'
    WHEN 'i' THEN 'index'
  END as replica_identity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
JOIN pg_tables t ON t.tablename = c.relname AND t.schemaname = n.nspname
WHERE t.tablename IN (
  'behavior_incidents',
  'exit_requests',
  'scan_sessions',
  'scan_events',
  'alert_log',
  'attendance_logs',
  'daily_attendance_summary',
  'students',
  'administrative_referrals',
  'late_return_alerts',
  'student_events',
  'health_cards'
)
ORDER BY tablename;

-- ============================================================================
-- STEP 7: Test Realtime Connection (run in browser console)
-- ============================================================================

/*
// Copy this to browser console to test realtime:

const { createClient } = supabase;
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_ANON_KEY';
const client = createClient(supabaseUrl, supabaseKey);

// Test behavior_incidents channel
const channel = client
  .channel('test-behavior')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'behavior_incidents',
      filter: 'school_id=eq.YOUR_SCHOOL_ID'
    },
    (payload) => {
      console.log('Behavior change:', payload);
    }
  )
  .subscribe((status) => {
    console.log('Channel status:', status);
    if (status === 'SUBSCRIBED') {
      console.log('✅ Realtime working!');
    } else if (status === 'CHANNEL_ERROR') {
      console.error('❌ Realtime error - check RLS policies');
    }
  });

// Cleanup after 30 seconds
setTimeout(() => {
  client.removeChannel(channel);
  console.log('Test complete');
}, 30000);
*/

-- ============================================================================
-- DONE! Realtime is now enabled
-- ============================================================================

-- Next steps:
-- 1. Run this migration in Supabase SQL Editor
-- 2. Verify all tables appear in publication (STEP 2 output)
-- 3. Verify all SELECT policies exist (STEP 4 output)
-- 4. Test in browser console (STEP 7 code)
-- 5. Check app realtime subscriptions work

-- Troubleshooting:
-- - CHANNEL_ERROR: Missing SELECT policy or wrong school_id filter
-- - TIMED_OUT: Network issue or Supabase realtime not enabled
-- - No updates: Check REPLICA IDENTITY is 'full' (STEP 6 output)
