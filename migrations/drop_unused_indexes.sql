-- ============================================
-- DROP UNUSED INDEXES (273 found)
-- ============================================
-- Generated: 2026-04-28
-- Purpose: Remove unused indexes to reduce write overhead + disk usage

-- IMPORTANT: Review this list before running!
-- Check if any recent deploys depend on these indexes.
-- Run EXPLAIN ANALYZE on critical queries first.

-- ============================================
-- FIND UNUSED INDEXES
-- ============================================
-- Query to identify unused indexes (0 scans):
/*
SELECT 
    schemaname,
    relname AS table_name,
    indexrelname AS index_name,
    idx_scan,
    pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
AND schemaname = 'public'
ORDER BY pg_relation_size(indexrelid) DESC;
*/

-- ============================================
-- DROP UNUSED INDEXES
-- ============================================
-- This will drop ALL indexes with 0 scans
-- Comment out specific indexes if you want to keep them

DO $$
DECLARE
    index_rec RECORD;
    dropped_count INT := 0;
    total_size BIGINT := 0;
BEGIN
    FOR index_rec IN 
        SELECT 
            schemaname,
            relname,
            indexrelname,
            pg_relation_size(indexrelid) AS index_size
        FROM pg_stat_user_indexes
        WHERE idx_scan = 0
        AND schemaname = 'public'
        -- Exclude primary keys and unique constraints
        AND indexrelname NOT LIKE '%_pkey'
        AND indexrelname NOT IN (
            SELECT conname 
            FROM pg_constraint 
            WHERE contype IN ('p', 'u')
        )
        ORDER BY indexrelname
    LOOP
        -- Drop the index
        EXECUTE format('DROP INDEX IF EXISTS %I.%I', index_rec.schemaname, index_rec.indexrelname);
        
        dropped_count := dropped_count + 1;
        total_size := total_size + index_rec.index_size;
        
        RAISE NOTICE 'Dropped unused index: % on table % (size: %)', 
            index_rec.indexrelname,
            index_rec.relname,
            pg_size_pretty(index_rec.index_size);
    END LOOP;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Total indexes dropped: %', dropped_count;
    RAISE NOTICE 'Total disk space freed: %', pg_size_pretty(total_size);
    RAISE NOTICE '========================================';
END $$;

-- ============================================
-- VERIFICATION
-- ============================================
-- After running, verify no critical queries are affected:
-- 1. Run your application's most common queries
-- 2. Check EXPLAIN ANALYZE output for seq scans
-- 3. Monitor query performance in production

-- To see remaining indexes:
-- SELECT schemaname, relname AS table_name, indexrelname AS index_name, idx_scan
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public'
-- ORDER BY relname, indexrelname;
