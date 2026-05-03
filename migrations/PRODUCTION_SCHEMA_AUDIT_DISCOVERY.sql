-- ============================================
-- PRODUCTION SCHEMA AUDIT - DISCOVERY PHASE
-- ============================================
-- DO NOT MODIFY DATA - READ ONLY ANALYSIS
-- Run this first to understand current state
-- ============================================

-- ============================================
-- A. TABLE INVENTORY
-- ============================================

-- List all public tables with size and row estimates
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as total_size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) as table_size,
  pg_size_pretty(pg_indexes_size(schemaname||'.'||tablename)) as indexes_size,
  (SELECT reltuples::bigint FROM pg_class WHERE relname = tablename) as estimated_rows
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Get actual row counts for core tables
SELECT 'students' as table_name, COUNT(*) as actual_rows FROM students
UNION ALL
SELECT 'teachers', COUNT(*) FROM teachers
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'scan_events', COUNT(*) FROM scan_events
UNION ALL
SELECT 'attendance_logs', COUNT(*) FROM attendance_logs
UNION ALL
SELECT 'audit_trail', COUNT(*) FROM audit_trail
UNION ALL
SELECT 'behavior_incidents', COUNT(*) FROM behavior_incidents
UNION ALL
SELECT 'exit_requests', COUNT(*) FROM exit_requests
UNION ALL
SELECT 'health_cards', COUNT(*) FROM health_cards;

-- ============================================
-- B. TEACHERS vs USERS COMPARISON
-- ============================================

-- Compare teachers table with users table
SELECT 
  'teachers_total' as metric,
  COUNT(*) as count
FROM teachers
UNION ALL
SELECT 
  'teachers_active',
  COUNT(*)
FROM teachers
WHERE active = true
UNION ALL
SELECT 
  'users_total',
  COUNT(*)
FROM users
UNION ALL
SELECT 
  'users_teacher_role',
  COUNT(*)
FROM users
WHERE role = 'teacher' OR 'teacher' = ANY(roles)
UNION ALL
SELECT 
  'users_active_teacher',
  COUNT(*)
FROM users
WHERE (role = 'teacher' OR 'teacher' = ANY(roles)) AND is_active = true;

-- Find teachers WITHOUT corresponding users record
SELECT 
  'teachers_without_users' as issue,
  COUNT(*) as count
FROM teachers t
WHERE NOT EXISTS (
  SELECT 1 FROM users u WHERE u.id = t.user_id
);

-- Find users with teacher role WITHOUT corresponding teachers record
SELECT 
  'users_without_teachers' as issue,
  COUNT(*) as count
FROM users u
WHERE (u.role = 'teacher' OR 'teacher' = ANY(u.roles))
  AND NOT EXISTS (
    SELECT 1 FROM teachers t WHERE t.user_id = u.id
  );

-- Compare data fields between teachers and users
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
WHERE t.active = true
ORDER BY data_status DESC, t.school_id;

-- Check for unique data in teachers that would be lost
SELECT 
  'teachers_with_unique_subjects' as metric,
  COUNT(*) as count
FROM teachers
WHERE subject_ar IS NOT NULL OR subject_en IS NOT NULL;

SELECT 
  'teachers_with_unique_grade_section' as metric,
  COUNT(*) as count
FROM teachers
WHERE grade IS NOT NULL OR section IS NOT NULL;

-- ============================================
-- C. FOREIGN KEY DEPENDENCIES
-- ============================================

-- Find all foreign keys referencing teachers table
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

-- Count references to teachers.id in other tables
SELECT 
  'behavior_incidents' as referencing_table,
  COUNT(*) as references_to_teachers
FROM behavior_incidents
WHERE teacher_id IS NOT NULL
UNION ALL
SELECT 
  'exit_requests',
  COUNT(*)
FROM exit_requests
WHERE teacher_id IS NOT NULL
UNION ALL
SELECT 
  'scan_sessions',
  COUNT(*)
FROM scan_sessions
WHERE teacher_id IS NOT NULL
UNION ALL
SELECT 
  'class_sessions',
  COUNT(*)
FROM class_sessions
WHERE teacher_id IS NOT NULL;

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

-- Get row counts for mapping tables (run separately if they exist)
-- SELECT 'teacher_id_mapping' as table_name, COUNT(*) as row_count FROM teacher_id_mapping;
-- SELECT 'student_id_mapping' as table_name, COUNT(*) as row_count FROM student_id_mapping;

-- If mapping tables exist, check their usage
-- (This will error if tables don't exist - that's OK)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'teacher_id_mapping') THEN
    RAISE NOTICE 'teacher_id_mapping exists with % rows', (SELECT COUNT(*) FROM teacher_id_mapping);
    
    -- Check if any functions use it
    PERFORM 1 FROM information_schema.routines 
    WHERE routine_schema = 'public' 
      AND routine_definition ILIKE '%teacher_id_mapping%';
    
    IF FOUND THEN
      RAISE NOTICE 'Functions reference teacher_id_mapping';
    ELSE
      RAISE NOTICE 'No functions reference teacher_id_mapping';
    END IF;
  ELSE
    RAISE NOTICE 'teacher_id_mapping does not exist';
  END IF;
END $$;

-- ============================================
-- H. PARTITION ANALYSIS
-- ============================================

-- Check if tables are partitioned
SELECT 
  c.relname AS table_name,
  CASE 
    WHEN c.relkind = 'p' THEN 'PARTITIONED'
    WHEN c.relkind = 'r' THEN 'REGULAR'
    ELSE c.relkind::text
  END as table_type,
  c.relkind
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('scan_events', 'attendance_logs', 'audit_trail')
ORDER BY c.relname;

-- Count partitions if tables are partitioned
SELECT 
  parent.relname AS parent_table,
  COUNT(child.relname) as partition_count
FROM pg_class parent
JOIN pg_namespace n ON n.oid = parent.relnamespace
LEFT JOIN pg_inherits ON pg_inherits.inhparent = parent.oid
LEFT JOIN pg_class child ON pg_inherits.inhrelid = child.oid
WHERE n.nspname = 'public'
  AND parent.relname IN ('scan_events', 'attendance_logs', 'audit_trail')
  AND parent.relkind = 'p'
GROUP BY parent.relname;

-- List all partition tables (if any)
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
  AND (
    tablename ~ 'scan_events_\d{4}_\d{2}' OR
    tablename ~ 'attendance_logs_\d{4}_\d{2}' OR
    tablename ~ 'audit_trail_\d{4}_\d{2}'
  )
ORDER BY tablename;

-- ============================================
-- I. SUSPICIOUS/UNUSED TABLES
-- ============================================

-- Check for potentially unused tables
SELECT 
  t.table_name,
  t.table_type,
  pg_size_pretty(pg_total_relation_size('public.' || t.table_name)) as size
FROM information_schema.tables t
WHERE t.table_schema = 'public'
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

-- Count FK constraints for suspicious tables
SELECT 
  tc.table_name,
  COUNT(*) as fk_count
FROM information_schema.table_constraints tc
WHERE tc.table_schema = 'public'
  AND tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN (
    'incident_queue', 'exit_cards', 'encrypted_fields', 'encryption_keys',
    'analytics_snapshots', 'predictive_insights', 'teacher_id_mapping',
    'student_id_mapping', 'rate_limit_tracking', 'security_events'
  )
GROUP BY tc.table_name;

-- ============================================
-- J. DATA INTEGRITY CHECKS
-- ============================================

-- Check for orphaned records
SELECT 
  'behavior_incidents_orphaned_teacher' as issue,
  COUNT(*) as count
FROM behavior_incidents bi
WHERE bi.teacher_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = bi.teacher_id)
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = bi.teacher_id);

SELECT 
  'exit_requests_orphaned_teacher' as issue,
  COUNT(*) as count
FROM exit_requests er
WHERE er.teacher_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = er.teacher_id)
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = er.teacher_id);

SELECT 
  'scan_sessions_orphaned_teacher' as issue,
  COUNT(*) as count
FROM scan_sessions ss
WHERE ss.teacher_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = ss.teacher_id)
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ss.teacher_id);

-- Check for duplicate users
SELECT 
  email,
  COUNT(*) as duplicate_count
FROM users
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1;

-- Check for users without school_id
SELECT 
  'users_without_school' as issue,
  COUNT(*) as count
FROM users
WHERE school_id IS NULL;

-- ============================================
-- K. SCHEMA STRUCTURE VALIDATION
-- ============================================

-- Check teachers table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'teachers'
ORDER BY ordinal_position;

-- Check users table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'users'
ORDER BY ordinal_position;

-- ============================================
-- L. APPLICATION USAGE RISK ASSESSMENT
-- ============================================

-- Check recent activity on teachers table
SELECT 
  'teachers_table_recent_updates' as metric,
  COUNT(*) as count
FROM teachers
WHERE updated_at > NOW() - INTERVAL '7 days'
  OR created_at > NOW() - INTERVAL '7 days';

-- Check recent activity on users table
SELECT 
  'users_table_recent_updates' as metric,
  COUNT(*) as count
FROM users
WHERE updated_at > NOW() - INTERVAL '7 days'
  OR created_at > NOW() - INTERVAL '7 days';

-- ============================================
-- END OF DISCOVERY
-- ============================================

-- Summary: Run all queries above to understand:
-- 1. Which tables are safe to remove
-- 2. Which tables need migration
-- 3. Which foreign keys need updating
-- 4. Which views/functions need updating
-- 5. Data integrity issues
-- 6. Application usage patterns
