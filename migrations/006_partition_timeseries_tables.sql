-- ============================================
-- PHASE 3: Partition Time-Series Tables
-- ============================================
-- Fixes: Issue #12
-- Risk: HIGH (requires table recreation, downtime)
-- Rollback: See bottom of file

-- ============================================
-- IMPORTANT: Read before executing
-- ============================================

/*
This migration partitions large time-series tables by month.
Partitioning CANNOT be added to existing tables - must recreate.

STEPS:
1. Create new partitioned tables
2. Copy data from old tables
3. Rename old → old_backup
4. Rename new → production name
5. Update foreign keys
6. Verify data integrity
7. Drop old tables after verification period

DOWNTIME: ~5-30 minutes depending on data volume
DISK SPACE: Requires 2x current table size during migration
*/

-- ============================================
-- 1. Create partitioned scan_events table
-- ============================================

-- Create parent table (partitioned by month)
CREATE TABLE IF NOT EXISTS scan_events_partitioned (
  id UUID DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL,
  person_id INTEGER NOT NULL,
  school_id UUID NOT NULL,
  student_id UUID,
  scanner_location VARCHAR(100),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  card_type VARCHAR(20),
  pulse_privileges VARCHAR[],
  hmac_valid BOOLEAN,
  epoch BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (id, timestamp)
) PARTITION BY RANGE (timestamp);

-- Create partitions for past 12 months + next 3 months
DO $$
DECLARE
  start_date DATE;
  end_date DATE;
  partition_name TEXT;
BEGIN
  -- Create partitions from 12 months ago to 3 months in future
  FOR i IN -12..3 LOOP
    start_date := date_trunc('month', NOW() + (i || ' months')::INTERVAL)::DATE;
    end_date := (start_date + INTERVAL '1 month')::DATE;
    partition_name := 'scan_events_' || to_char(start_date, 'YYYY_MM');
    
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I PARTITION OF scan_events_partitioned
       FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_date, end_date
    );
  END LOOP;
END $$;

-- Create indexes on partitioned table
CREATE INDEX IF NOT EXISTS idx_scan_events_part_session ON scan_events_partitioned(session_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_scan_events_part_student ON scan_events_partitioned(student_id, timestamp DESC) WHERE student_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scan_events_part_school ON scan_events_partitioned(school_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_scan_events_part_person ON scan_events_partitioned(person_id, timestamp DESC);

-- ============================================
-- 2. Create partitioned attendance_logs table
-- ============================================

CREATE TABLE IF NOT EXISTS attendance_logs_partitioned (
  id UUID DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL,
  session_id UUID NOT NULL,
  student_id UUID NOT NULL,
  status VARCHAR(20) NOT NULL,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  scanned_by UUID,
  scanner_location VARCHAR(100),
  scan_method VARCHAR(50),
  notes TEXT,
  is_late BOOLEAN DEFAULT false,
  late_minutes INTEGER,
  original_status VARCHAR(20),
  current_status VARCHAR(20),
  marked_by_user_id UUID,
  edited_by_user_id UUID,
  edited_at TIMESTAMPTZ,
  edit_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (id, scanned_at)
) PARTITION BY RANGE (scanned_at);

-- Create partitions
DO $$
DECLARE
  start_date DATE;
  end_date DATE;
  partition_name TEXT;
BEGIN
  FOR i IN -12..3 LOOP
    start_date := date_trunc('month', NOW() + (i || ' months')::INTERVAL)::DATE;
    end_date := (start_date + INTERVAL '1 month')::DATE;
    partition_name := 'attendance_logs_' || to_char(start_date, 'YYYY_MM');
    
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I PARTITION OF attendance_logs_partitioned
       FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_date, end_date
    );
  END LOOP;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_attendance_logs_part_student ON attendance_logs_partitioned(student_id, scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_part_session ON attendance_logs_partitioned(session_id, scanned_at);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_part_status ON attendance_logs_partitioned(school_id, status, scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_part_late ON attendance_logs_partitioned(school_id, scanned_at DESC) WHERE is_late = true;

-- ============================================
-- 3. Create partitioned audit_trail table
-- ============================================

CREATE TABLE IF NOT EXISTS audit_trail_partitioned (
  id UUID DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL,
  user_id UUID,
  user_email VARCHAR(255),
  user_role VARCHAR(50),
  user_ip_address INET,
  user_agent TEXT,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  changed_fields TEXT[],
  request_method VARCHAR(10),
  request_path TEXT,
  request_query TEXT,
  request_body JSONB,
  response_status INTEGER,
  response_time_ms INTEGER,
  session_id VARCHAR(255),
  is_suspicious BOOLEAN DEFAULT false,
  suspicious_reason TEXT,
  description TEXT,
  description_ar TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Create partitions
DO $$
DECLARE
  start_date DATE;
  end_date DATE;
  partition_name TEXT;
BEGIN
  FOR i IN -12..3 LOOP
    start_date := date_trunc('month', NOW() + (i || ' months')::INTERVAL)::DATE;
    end_date := (start_date + INTERVAL '1 month')::DATE;
    partition_name := 'audit_trail_' || to_char(start_date, 'YYYY_MM');
    
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I PARTITION OF audit_trail_partitioned
       FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_date, end_date
    );
  END LOOP;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_audit_trail_part_user ON audit_trail_partitioned(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_trail_part_entity ON audit_trail_partitioned(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_trail_part_suspicious ON audit_trail_partitioned(school_id, created_at DESC) WHERE is_suspicious = true;
CREATE INDEX IF NOT EXISTS idx_audit_trail_part_school ON audit_trail_partitioned(school_id, created_at DESC);

-- ============================================
-- 4. Create function to auto-create future partitions
-- ============================================

CREATE OR REPLACE FUNCTION create_monthly_partitions()
RETURNS void AS $$
DECLARE
  tables TEXT[] := ARRAY['scan_events_partitioned', 'attendance_logs_partitioned', 'audit_trail_partitioned'];
  table_name TEXT;
  date_column TEXT;
  start_date DATE;
  end_date DATE;
  partition_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY tables LOOP
    -- Determine date column based on table
    date_column := CASE 
      WHEN table_name = 'scan_events_partitioned' THEN 'timestamp'
      WHEN table_name = 'attendance_logs_partitioned' THEN 'scanned_at'
      WHEN table_name = 'audit_trail_partitioned' THEN 'created_at'
    END;
    
    -- Create partition for next month if it doesn't exist
    start_date := date_trunc('month', NOW() + INTERVAL '1 month')::DATE;
    end_date := (start_date + INTERVAL '1 month')::DATE;
    partition_name := regexp_replace(table_name, '_partitioned$', '') || '_' || to_char(start_date, 'YYYY_MM');
    
    -- Check if partition exists
    IF NOT EXISTS (
      SELECT 1 FROM pg_class WHERE relname = partition_name
    ) THEN
      EXECUTE format(
        'CREATE TABLE %I PARTITION OF %I FOR VALUES FROM (%L) TO (%L)',
        partition_name, table_name, start_date, end_date
      );
      RAISE NOTICE 'Created partition: %', partition_name;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 5. Create function to drop old partitions
-- ============================================

CREATE OR REPLACE FUNCTION drop_old_partitions(months_to_keep INTEGER DEFAULT 12)
RETURNS void AS $$
DECLARE
  partition_record RECORD;
  cutoff_date DATE;
BEGIN
  cutoff_date := date_trunc('month', NOW() - (months_to_keep || ' months')::INTERVAL)::DATE;
  
  FOR partition_record IN
    SELECT 
      schemaname,
      tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND (
        tablename LIKE 'scan_events_%' OR
        tablename LIKE 'attendance_logs_%' OR
        tablename LIKE 'audit_trail_%'
      )
      AND tablename ~ '\d{4}_\d{2}$' -- Matches YYYY_MM pattern
  LOOP
    -- Extract date from partition name
    DECLARE
      partition_date DATE;
      date_str TEXT;
    BEGIN
      date_str := substring(partition_record.tablename from '\d{4}_\d{2}$');
      partition_date := to_date(date_str, 'YYYY_MM');
      
      IF partition_date < cutoff_date THEN
        EXECUTE format('DROP TABLE IF EXISTS %I.%I', partition_record.schemaname, partition_record.tablename);
        RAISE NOTICE 'Dropped old partition: %', partition_record.tablename;
      END IF;
    END;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. Schedule partition maintenance (requires pg_cron)
-- ============================================

/*
-- Run monthly to create next month's partitions
SELECT cron.schedule('create-monthly-partitions', '0 0 1 * *', 'SELECT create_monthly_partitions()');

-- Run yearly to drop partitions older than 12 months
SELECT cron.schedule('drop-old-partitions', '0 0 1 1 *', 'SELECT drop_old_partitions(12)');
*/

-- ============================================
-- DATA MIGRATION SCRIPT
-- ============================================

/*
-- STEP 1: Copy data to partitioned tables (run during maintenance window)

-- Scan events (may take 5-15 minutes)
INSERT INTO scan_events_partitioned 
SELECT * FROM scan_events;

-- Attendance logs (may take 2-10 minutes)
INSERT INTO attendance_logs_partitioned 
SELECT * FROM attendance_logs;

-- Audit trail (may take 5-20 minutes)
INSERT INTO audit_trail_partitioned 
SELECT * FROM audit_trail;

-- STEP 2: Verify counts match
SELECT 'scan_events' as table_name, 
  (SELECT COUNT(*) FROM scan_events) as old_count,
  (SELECT COUNT(*) FROM scan_events_partitioned) as new_count;

SELECT 'attendance_logs' as table_name,
  (SELECT COUNT(*) FROM attendance_logs) as old_count,
  (SELECT COUNT(*) FROM attendance_logs_partitioned) as new_count;

SELECT 'audit_trail' as table_name,
  (SELECT COUNT(*) FROM audit_trail) as old_count,
  (SELECT COUNT(*) FROM audit_trail_partitioned) as new_count;

-- STEP 3: Rename tables (DOWNTIME STARTS HERE)
ALTER TABLE scan_events RENAME TO scan_events_backup;
ALTER TABLE scan_events_partitioned RENAME TO scan_events;

ALTER TABLE attendance_logs RENAME TO attendance_logs_backup;
ALTER TABLE attendance_logs_partitioned RENAME TO attendance_logs;

ALTER TABLE audit_trail RENAME TO audit_trail_backup;
ALTER TABLE audit_trail_partitioned RENAME TO audit_trail;

-- STEP 4: Recreate foreign key constraints
-- (Add FK constraints from migration 003 here)

-- STEP 5: Update RLS policies
-- (Copy RLS policies from old tables to new tables)

-- STEP 6: After 1 week of verification, drop backup tables
-- DROP TABLE scan_events_backup;
-- DROP TABLE attendance_logs_backup;
-- DROP TABLE audit_trail_backup;
*/

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- List all partitions
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
  AND (
    tablename LIKE 'scan_events_%' OR
    tablename LIKE 'attendance_logs_%' OR
    tablename LIKE 'audit_trail_%'
  )
ORDER BY tablename;

-- Check partition boundaries
SELECT 
  parent.relname AS parent_table,
  child.relname AS partition_name,
  pg_get_expr(child.relpartbound, child.oid) AS partition_bounds
FROM pg_inherits
JOIN pg_class parent ON pg_inherits.inhparent = parent.oid
JOIN pg_class child ON pg_inherits.inhrelid = child.oid
WHERE parent.relname IN ('scan_events_partitioned', 'attendance_logs_partitioned', 'audit_trail_partitioned')
ORDER BY parent.relname, child.relname;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Rename back to original
ALTER TABLE scan_events RENAME TO scan_events_partitioned;
ALTER TABLE scan_events_backup RENAME TO scan_events;

ALTER TABLE attendance_logs RENAME TO attendance_logs_partitioned;
ALTER TABLE attendance_logs_backup RENAME TO attendance_logs;

ALTER TABLE audit_trail RENAME TO audit_trail_partitioned;
ALTER TABLE audit_trail_backup RENAME TO audit_trail;

-- Drop partitioned tables
DROP TABLE IF EXISTS scan_events_partitioned CASCADE;
DROP TABLE IF EXISTS attendance_logs_partitioned CASCADE;
DROP TABLE IF EXISTS audit_trail_partitioned CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS create_monthly_partitions();
DROP FUNCTION IF EXISTS drop_old_partitions(INTEGER);
*/
