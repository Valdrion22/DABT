-- ============================================
-- CLEANUP: Remove False Partition Tables from Database
-- ============================================
-- This removes duplicate monthly tables that are not real PostgreSQL partitions
-- Date: 2026-05-03
-- ============================================

-- ============================================
-- STEP 1: Create backup schema
-- ============================================
CREATE SCHEMA IF NOT EXISTS false_partition_backup;

-- ============================================
-- STEP 2: List all false partition tables to remove
-- ============================================
DO $$
DECLARE
  v_table RECORD;
  v_count INTEGER := 0;
BEGIN
  FOR v_table IN
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND (
        table_name LIKE 'attendance_logs_2%'
        OR table_name LIKE 'audit_trail_2%'
        OR table_name LIKE 'scan_events_2%'
        OR table_name LIKE '%_default'
      )
      AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events')
    ORDER BY table_name
  LOOP
    RAISE NOTICE 'Found false partition table: %', v_table.table_name;
    v_count := v_count + 1;
  END LOOP;
  
  RAISE NOTICE 'Total false partition tables found: %', v_count;
END $$;

-- ============================================
-- STEP 3: Backup and drop false partition tables
-- ============================================
DO $$
DECLARE
  v_table RECORD;
  v_data_count INTEGER;
  v_backup_name TEXT;
BEGIN
  FOR v_table IN
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND (
        table_name LIKE 'attendance_logs_2%'
        OR table_name LIKE 'audit_trail_2%'
        OR table_name LIKE 'scan_events_2%'
        OR table_name LIKE '%_default'
      )
      AND table_name NOT IN ('attendance_logs', 'audit_trail', 'scan_events')
    ORDER BY table_name
  LOOP
    -- Get row count
    EXECUTE 'SELECT COUNT(*) FROM public.' || v_table.table_name INTO v_data_count;
    
    -- Backup if has data
    IF v_data_count > 0 THEN
      v_backup_name := 'false_partition_backup.' || v_table.table_name;
      EXECUTE 'CREATE TABLE ' || v_backup_name || ' AS SELECT * FROM public.' || v_table.table_name;
      RAISE NOTICE 'Backed up % (%) rows', v_table.table_name, v_data_count;
    ELSE
      RAISE NOTICE 'No data in % - skipping backup', v_table.table_name;
    END IF;
    
    -- Drop the table
    EXECUTE 'DROP TABLE public.' || v_table.table_name || ' CASCADE';
    RAISE NOTICE 'Dropped %', v_table.table_name;
  END LOOP;
  
  RAISE NOTICE '✅ All false partition tables removed successfully!';
END $$;

-- ============================================
-- STEP 4: Verify cleanup
-- ============================================
SELECT 
  'Remaining tables in public schema' as info,
  COUNT(*) as count
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE';

-- List any remaining attendance_logs, audit_trail, scan_events tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name LIKE '%attendance_logs%'
     OR table_name LIKE '%audit_trail%'
     OR table_name LIKE '%scan_events%'
ORDER BY table_name;

-- ============================================
-- STEP 5: Verify main tables still work
-- ============================================
DO $$
DECLARE
  v_error TEXT;
BEGIN
  -- Test attendance_logs
  PERFORM COUNT(*) FROM attendance_logs LIMIT 1;
  RAISE NOTICE '✅ attendance_logs is accessible';
  
  -- Test audit_trail  
  PERFORM COUNT(*) FROM audit_trail LIMIT 1;
  RAISE NOTICE '✅ audit_trail is accessible';
  
  -- Test scan_events
  PERFORM COUNT(*) FROM scan_events LIMIT 1;
  RAISE NOTICE '✅ scan_events is accessible';
  
  RAISE NOTICE '🎉 All main tables verified!';
EXCEPTION WHEN OTHERS THEN
  GET STACKED DIAGNOSTICS v_error = MESSAGE_TEXT;
  RAISE NOTICE '❌ Error: %', v_error;
END $$;
