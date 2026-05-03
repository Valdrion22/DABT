-- ============================================
-- PRODUCTION SCHEMA AUDIT - DISCOVERY PHASE
-- ============================================
-- DO NOT MODIFY DATA - READ ONLY ANALYSIS
-- Run this first in Supabase SQL Editor to inspect current state
-- ============================================

-- ============================================
-- A. TABLE INVENTORY
-- ============================================

-- List all public tables with size and row estimates
SELECT 
  t.schemaname,
  t.tablename,
  pg_size_pretty(pg_total_relation_size(t.schemaname||'.'||t.tablename)) as total_size,
  pg_size_pretty(pg_relation_size(t.schemaname||'.'||t.tablename)) as table_size,
  pg_size_pretty(pg_indexes_size(t.schemaname||'.'||t.tablename)) as indexes_size,
  c.reltuples::bigint as estimated_rows
FROM pg_tables t
JOIN pg_class c ON t.tablename = c.relname AND t.schemaname = (SELECT nspname FROM pg_namespace WHERE oid = c.relnamespace)
WHERE t.schemaname = 'public'
ORDER BY pg_total_relation_size(t.schemaname||'.'||t.tablename) DESC;

-- ============================================
-- B. TEACHERS vs USERS COMPARISON
-- ============================================

-- Get row counts for core tables
SELECT
  'teachers' as table_name,
  COUNT(*) as actual_rows,
  COUNT(*) FILTER (WHERE active = true) as active_rows
FROM teachers
UNION ALL
SELECT
  'users',
  COUNT(*),
  COUNT(*) FILTER (WHERE is_active = true)
FROM users
UNION ALL
SELECT
  'students',
  COUNT(*),
  COUNT(*) FILTER (WHERE is_active = true)
FROM students
UNION ALL
SELECT
  'scan_events',
  COUNT(*),
  NULL
FROM scan_events
UNION ALL
SELECT
  'attendance_logs',
  COUNT(*),
  NULL
FROM attendance_logs
UNION ALL
SELECT
  'audit_trail',
  COUNT(*),
  NULL
FROM audit_trail
UNION ALL
SELECT
  'behavior_incidents',
  COUNT(*),
  NULL
FROM behavior_incidents
UNION ALL
SELECT
  'exit_requests',
  COUNT(*),
  NULL
FROM exit_requests
UNION ALL
SELECT
  'health_cards',
  COUNT(*),
  NULL
FROM health_cards;

-- Compare teachers with users (match status)
SELECT 
  t.id as teacher_id,
  t.user_id,
  t.school_id as teacher_school_id,
  u.school_id as user_school_id,
  t.full_name_ar as teacher_name_ar,
  u.full_name_ar as user_name_ar,
  t.full_name_en as teacher_name_en,
  u.full_name_en as user_name_en,
  t.email as teacher_email,
  u.email as user_email,
  t.phone as teacher_phone,
  u.phone as user_phone,
  t.active as teacher_active,
  u.is_active as user_active,
  t.role as teacher_role,
  u.role as user_role,
  u.roles as user_roles_array,
  CASE 
    WHEN u.id IS NULL THEN 'NO_USER'
    WHEN t.school_id != u.school_id THEN 'SCHOOL_MISMATCH'
    WHEN t.full_name_ar != u.full_name_ar THEN 'NAME_MISMATCH'
    WHEN t.email != u.email THEN 'EMAIL_MISMATCH'
    WHEN t.active != u.is_active THEN 'STATUS_MISMATCH'
    ELSE 'MATCH'
  END as data_status
FROM teachers t
LEFT JOIN users u ON u.id = t.user_id
ORDER BY data_status DESC, t.school_id;

-- ============================================
-- C. FOREIGN KEY DEPENDENCIES
-- ============================================

-- Find all foreign keys referencing teachers table (if any)
SELECT 
  tc.table_schema, 
  tc.table_name, 
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  tc.constraint_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND ccu.table_name = 'teachers'
ORDER BY tc.table_name;

-- Find all foreign keys FROM teachers table
SELECT 
  tc.table_schema, 
  tc.table_name, 
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  tc.constraint_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'teachers'
ORDER BY ccu.table_name;

-- ============================================
-- D. VIEWS, FUNCTIONS, TRIGGERS DEPENDING ON TEACHERS
-- ============================================

-- Find views that reference teachers table
SELECT 
  table_name as view_name,
  view_definition
FROM information_schema.views
WHERE table_schema = 'public'
  AND view_definition ILIKE '%teachers%'
ORDER BY table_name;

-- Find functions that reference teachers table
SELECT 
  routine_name,
  routine_type,
  routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_definition ILIKE '%teachers%'
ORDER BY routine_name;

-- Find triggers on teachers table
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table = 'teachers'
ORDER BY trigger_name;

-- ============================================
-- E. RLS POLICIES
-- ============================================

-- Check RLS status on key tables
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('teachers', 'users', 'students', 'behavior_incidents', 'exit_requests', 'scan_events', 'attendance_logs')
ORDER BY tablename;

-- List all policies on teachers table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'teachers'
ORDER BY policyname;

-- List all policies on users table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'users'
ORDER BY policyname;

-- ============================================
-- F. INDEXES
-- ============================================

-- List all indexes on teachers table
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'teachers'
ORDER BY indexname;

-- List all indexes on users table
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'users'
ORDER BY indexname;

-- ============================================
-- G. MAPPING TABLES ANALYSIS
-- ============================================

-- Check if mapping tables exist
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('teacher_id_mapping', 'student_id_mapping')
ORDER BY table_name;

-- ============================================
-- H. SUSPICIOUS/UNUSED TABLES CHECK
-- ============================================

-- Check for potentially unused tables
SELECT 
  t.table_name,
  t.table_type,
  pg_size_pretty(pg_total_relation_size('public.' || t.table_name)) as size,
  c.reltuples::bigint as estimated_rows
FROM information_schema.tables t
JOIN pg_class c ON t.table_name = c.relname
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE t.table_schema = 'public'
  AND n.nspname = 'public'
  AND t.table_type = 'BASE TABLE'
  AND t.table_name IN (
    'incident_queue',
    'exit_cards',
    'encrypted_fields',
    'encryption_keys',
    'analytics_snapshots',
    'predictive_insights',
    'teacher_id_mapping',
    'student_id_mapping',
    'rate_limit_tracking',
    'security_events'
  )
ORDER BY t.table_name;

-- ============================================
-- END OF DISCOVERY
-- ============================================
