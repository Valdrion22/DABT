-- ============================================
-- CLEANUP: Remove False Partition Tables from Database
-- ============================================
-- False partitions found: attendance_logs_*, audit_trail_*, scan_events_*
-- These are duplicate tables, not real PostgreSQL partitions
-- ============================================

-- ============================================
-- STEP 1: List tables to be removed
-- ============================================
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND (
    table_name ~ '^attendance_logs_20[0-9]{2}_[01][0-9]$'
    OR table_name ~ '^audit_trail_20[0-9]{2}_[01][0-9]$'
    OR table_name ~ '^scan_events_20[0-9]{2}_[01][0-9]$'
    OR table_name LIKE '%_default'
  )
  AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events')
ORDER BY table_name;

-- ============================================
-- STEP 2: Create backup of any data
-- ============================================
CREATE SCHEMA IF NOT EXISTS backup_false_partitions;

DO $$
DECLARE
  v_table TEXT;
  v_count INTEGER;
  v_backup_stmt TEXT;
BEGIN
  FOR v_table IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND (
        table_name ~ '^attendance_logs_20[0-9]{2}_[01][0-9]$'
        OR table_name ~ '^audit_trail_20[0-9]{2}_[01][0-9]$'
        OR table_name ~ '^scan_events_20[0-9]{2}_[01][0-9]$'
        OR table_name LIKE '%_default'
      )
      AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events')
  LOOP
    -- Check if table has data
    EXECUTE 'SELECT COUNT(*) FROM public.' || v_table INTO v_count;

    IF v_count > 0 THEN
      -- Create backup
      v_backup_stmt := 'CREATE TABLE backup_false_partitions.' || v_table || ' AS SELECT * FROM public.' || v_table;
      EXECUTE v_backup_stmt;
      RAISE NOTICE 'Backed up % (%) rows', v_table, v_count;
    ELSE
      RAISE NOTICE 'Skipping % (no data)', v_table;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- STEP 3: Drop all false partition tables
-- ============================================
DO $$
DECLARE
  v_table TEXT;
  v_drop_stmt TEXT;
BEGIN
  FOR v_table IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND (
        table_name ~ '^attendance_logs_20[0-9]{2}_[01][0-9]$'
        OR table_name ~ '^audit_trail_20[0-9]{2}_[01][0-9]$'
        OR table_name ~ '^scan_events_20[0-9]{2}_[01][0-9]$'
        OR table_name LIKE '%_default'
      )
      AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events')
  LOOP
    v_drop_stmt := 'DROP TABLE public.' || v_table || ' CASCADE';
    EXECUTE v_drop_stmt;
    RAISE NOTICE 'Dropped %', v_table;
  END LOOP;

  RAISE NOTICE '✅ All false partition tables dropped!';
END $$;

-- ============================================
-- STEP 4: Verify main tables still exist
-- ============================================
SELECT
  COUNT(*) as main_tables_remaining
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('attendance_logs', 'audit_trail', 'scan_events');

-- ============================================
-- STEP 5: Verify no more false partitions
-- ============================================
SELECT
  COUNT(*) as false_partitions_remaining
FROM information_schema.tables
WHERE table_schema = 'public'
  AND (
    table_name ~ '^attendance_logs_20[0-9]{2}_[01][0-9]$'
    OR table_name ~ '^audit_trail_20[0-9]{2}_[01][0-9]$'
    OR table_name ~ '^scan_events_20[0-9]{2}_[01][0-9]$'
    OR table_name LIKE '%_default'
  )
  AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events');

-- ============================================
-- STEP 6: Quick sanity check
-- ============================================
SELECT 'attendance_logs' as table_name, COUNT(*) as rows FROM attendance_logs
UNION ALL
SELECT 'audit_trail', COUNT(*) FROM audit_trail
UNION ALL
SELECT 'scan_events', COUNT(*) FROM scan_events;

-- ============================================
-- DONE!
-- ============================================
SELECT '✅ False partition tables removed from database!' as status;
