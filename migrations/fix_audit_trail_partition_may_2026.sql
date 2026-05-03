-- ============================================
-- Fix: Create missing audit_trail partition for May 2026
-- ============================================
-- Issue: audit_trail is partitioned but missing current month partition
-- Error: "no partition of relation audit_trail found for row"

-- Check if audit_trail is partitioned
SELECT 
  c.relname as table_name,
  CASE c.relkind 
    WHEN 'p' THEN 'partitioned table'
    WHEN 'r' THEN 'regular table'
  END as table_type
FROM pg_class c
WHERE c.relname = 'audit_trail';

-- List existing partitions
SELECT 
  parent.relname AS parent_table,
  child.relname AS partition_name,
  pg_get_expr(child.relpartbound, child.oid) AS partition_bounds
FROM pg_inherits
JOIN pg_class parent ON pg_inherits.inhparent = parent.oid
JOIN pg_class child ON pg_inherits.inhrelid = child.oid
WHERE parent.relname = 'audit_trail'
ORDER BY child.relname;

-- Create partition for May 2026 (current month)
DO $
DECLARE
  start_date DATE := '2026-05-01';
  end_date DATE := '2026-06-01';
  partition_name TEXT := 'audit_trail_2026_05';
BEGIN
  -- Check if partition already exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_class WHERE relname = partition_name
  ) THEN
    EXECUTE format(
      'CREATE TABLE %I PARTITION OF audit_trail FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_date, end_date
    );
    RAISE NOTICE 'Created partition: %', partition_name;
  ELSE
    RAISE NOTICE 'Partition % already exists', partition_name;
  END IF;
END $;

-- Create partitions for next 3 months (June, July, August 2026)
DO $
DECLARE
  start_date DATE;
  end_date DATE;
  partition_name TEXT;
BEGIN
  FOR i IN 1..3 LOOP
    start_date := date_trunc('month', '2026-05-01'::DATE + (i || ' months')::INTERVAL)::DATE;
    end_date := (start_date + INTERVAL '1 month')::DATE;
    partition_name := 'audit_trail_' || to_char(start_date, 'YYYY_MM');
    
    IF NOT EXISTS (
      SELECT 1 FROM pg_class WHERE relname = partition_name
    ) THEN
      EXECUTE format(
        'CREATE TABLE %I PARTITION OF audit_trail FOR VALUES FROM (%L) TO (%L)',
        partition_name, start_date, end_date
      );
      RAISE NOTICE 'Created partition: %', partition_name;
    ELSE
      RAISE NOTICE 'Partition % already exists', partition_name;
    END IF;
  END LOOP;
END $;

-- Verify partitions
SELECT 
  child.relname AS partition_name,
  pg_get_expr(child.relpartbound, child.oid) AS partition_bounds,
  pg_size_pretty(pg_total_relation_size(child.oid)) as size
FROM pg_inherits
JOIN pg_class parent ON pg_inherits.inhparent = parent.oid
JOIN pg_class child ON pg_inherits.inhrelid = child.oid
WHERE parent.relname = 'audit_trail'
ORDER BY child.relname;
