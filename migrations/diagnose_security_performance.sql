-- ============================================================
-- Diagnostic Query: Security & Performance Issues
-- Run in Supabase SQL Editor to see current warnings
-- ============================================================

-- ============================================================
-- 1. Tables with RLS enabled but NO policies
-- ============================================================
SELECT 
  'RLS_NO_POLICY' as issue_type,
  schemaname,
  tablename,
  'Table has RLS enabled but no policies defined' as description
FROM pg_tables t
WHERE schemaname = 'public'
  AND rowsecurity = true
  AND NOT EXISTS (
    SELECT 1 FROM pg_policies p 
    WHERE p.schemaname = t.schemaname 
    AND p.tablename = t.tablename
  )
ORDER BY tablename;

-- ============================================================
-- 2. Security definer functions executable by anon
-- ============================================================
SELECT 
  'ANON_SECURITY_DEFINER' as issue_type,
  n.nspname as schema,
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  'Security definer function executable by anon role' as description
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.prosecdef = true
  AND has_function_privilege('anon', p.oid, 'EXECUTE')
ORDER BY p.proname;

-- ============================================================
-- 3. Security definer functions executable by authenticated (trigger-only)
-- ============================================================
SELECT 
  'AUTH_SECURITY_DEFINER_TRIGGER' as issue_type,
  n.nspname as schema,
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  'Trigger-only function should not be executable by authenticated' as description
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.prosecdef = true
  AND p.prorettype = 'trigger'::regtype
  AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
ORDER BY p.proname;

-- ============================================================
-- 4. Materialized views accessible by anon
-- ============================================================
SELECT 
  'MV_ANON_ACCESS' as issue_type,
  schemaname,
  matviewname as view_name,
  'Materialized view should not be accessible by anon' as description
FROM pg_matviews
WHERE schemaname = 'public'
  AND has_table_privilege('anon', schemaname || '.' || matviewname, 'SELECT')
ORDER BY matviewname;

-- ============================================================
-- 5. Extensions in public schema
-- ============================================================
SELECT 
  'EXTENSION_IN_PUBLIC' as issue_type,
  e.extname as extension_name,
  n.nspname as current_schema,
  'Extension should be in extensions schema, not public' as description
FROM pg_extension e
JOIN pg_namespace n ON e.extnamespace = n.oid
WHERE n.nspname = 'public'
  AND e.extname NOT IN ('plpgsql')
ORDER BY e.extname;

-- ============================================================
-- 6. Duplicate indexes (same columns, different names)
-- ============================================================
WITH index_columns AS (
  SELECT
    i.indexrelid::regclass AS index_name,
    i.indrelid::regclass AS table_name,
    array_agg(a.attname ORDER BY array_position(i.indkey, a.attnum)) AS columns
  FROM pg_index i
  JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
  WHERE i.indrelid::regclass::text LIKE 'public.%'
  GROUP BY i.indexrelid, i.indrelid
)
SELECT 
  'DUPLICATE_INDEX' as issue_type,
  ic1.table_name,
  ic1.index_name as index_1,
  ic2.index_name as index_2,
  ic1.columns,
  'Multiple indexes on same columns' as description
FROM index_columns ic1
JOIN index_columns ic2 
  ON ic1.table_name = ic2.table_name 
  AND ic1.columns = ic2.columns 
  AND ic1.index_name < ic2.index_name
ORDER BY ic1.table_name, ic1.index_name;

-- ============================================================
-- 7. Unindexed foreign keys
-- ============================================================
SELECT 
  'UNINDEXED_FK' as issue_type,
  conrelid::regclass AS table_name,
  conname AS constraint_name,
  pg_get_constraintdef(oid) AS constraint_definition,
  'Foreign key column should have an index' as description
FROM pg_constraint
WHERE contype = 'f'
  AND connamespace = 'public'::regnamespace
  AND NOT EXISTS (
    SELECT 1
    FROM pg_index i
    WHERE i.indrelid = conrelid
      AND conkey[1] = ANY(i.indkey)
  )
ORDER BY table_name, constraint_name;

-- ============================================================
-- 8. Tables without primary key
-- ============================================================
SELECT 
  'NO_PRIMARY_KEY' as issue_type,
  schemaname,
  tablename,
  'Table should have a primary key' as description
FROM pg_tables t
WHERE schemaname = 'public'
  AND NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    WHERE c.conrelid = (t.schemaname || '.' || t.tablename)::regclass
      AND c.contype = 'p'
  )
ORDER BY tablename;

-- ============================================================
-- Summary counts
-- ============================================================
SELECT 
  'SUMMARY' as report_type,
  (SELECT COUNT(*) FROM pg_tables t WHERE schemaname = 'public' AND rowsecurity = true AND NOT EXISTS (SELECT 1 FROM pg_policies p WHERE p.schemaname = t.schemaname AND p.tablename = t.tablename)) as rls_no_policy,
  (SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND p.prosecdef = true AND has_function_privilege('anon', p.oid, 'EXECUTE')) as anon_security_definer,
  (SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND p.prosecdef = true AND p.prorettype = 'trigger'::regtype AND has_function_privilege('authenticated', p.oid, 'EXECUTE')) as auth_trigger_executable,
  (SELECT COUNT(*) FROM pg_matviews WHERE schemaname = 'public' AND has_table_privilege('anon', schemaname || '.' || matviewname, 'SELECT')) as mv_anon_access,
  (SELECT COUNT(*) FROM pg_extension e JOIN pg_namespace n ON e.extnamespace = n.oid WHERE n.nspname = 'public' AND e.extname NOT IN ('plpgsql')) as extensions_in_public;
