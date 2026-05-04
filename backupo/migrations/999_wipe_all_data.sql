-- =====================================================
-- NUCLEAR OPTION: DELETE ALL DATA FROM DATABASE
-- =====================================================
-- WARNING: This script will permanently delete ALL data
-- Run this ONLY if you want to completely reset the database
-- =====================================================

-- Disable triggers temporarily to avoid cascading issues
SET session_replication_role = 'replica';

-- =====================================================
-- STEP 1: Truncate all main tables (cascading)
-- =====================================================

-- Attendance & Scanning
TRUNCATE TABLE scan_events CASCADE;
TRUNCATE TABLE scan_sessions CASCADE;
TRUNCATE TABLE attendance_logs CASCADE;
TRUNCATE TABLE attendance_audit_log CASCADE;
TRUNCATE TABLE daily_attendance_summary CASCADE;

-- Behavior
TRUNCATE TABLE behavior_incidents CASCADE;
TRUNCATE TABLE incident_queue CASCADE;

-- Exits
TRUNCATE TABLE exit_requests CASCADE;
TRUNCATE TABLE exit_destinations CASCADE;

-- Health & Certificates
TRUNCATE TABLE health_cards CASCADE;
TRUNCATE TABLE achievement_certificates CASCADE;

-- Students & Teachers
TRUNCATE TABLE students CASCADE;
TRUNCATE TABLE teachers CASCADE;
TRUNCATE TABLE classes CASCADE;

-- Schedule
TRUNCATE TABLE class_sessions CASCADE;
TRUNCATE TABLE schedule_templates CASCADE;
TRUNCATE TABLE school_day_overrides CASCADE;

-- Users & Auth
TRUNCATE TABLE user_login_tokens CASCADE;
TRUNCATE TABLE users CASCADE;

-- Alerts & Logs
TRUNCATE TABLE alert_log CASCADE;
TRUNCATE TABLE audit_trail CASCADE;
TRUNCATE TABLE security_events CASCADE;
TRUNCATE TABLE rate_limit_tracking CASCADE;

-- Analytics
TRUNCATE TABLE predictive_insights CASCADE;
TRUNCATE TABLE analytics_snapshots CASCADE;

-- Configuration
TRUNCATE TABLE printer_profiles CASCADE;
TRUNCATE TABLE school_grade_config CASCADE;
TRUNCATE TABLE late_policy CASCADE;

-- Data Management
TRUNCATE TABLE data_modifications CASCADE;
TRUNCATE TABLE encrypted_fields CASCADE;
TRUNCATE TABLE encryption_keys CASCADE;

-- Schools (this will cascade to everything due to foreign keys)
TRUNCATE TABLE schools CASCADE;

-- =====================================================
-- STEP 2: Reset sequences
-- =====================================================

-- Reset all sequences to 1
DO $$
DECLARE
    seq_record RECORD;
BEGIN
    FOR seq_record IN 
        SELECT sequence_name 
        FROM information_schema.sequences 
        WHERE sequence_schema = 'public'
    LOOP
        EXECUTE 'ALTER SEQUENCE ' || seq_record.sequence_name || ' RESTART WITH 1';
    END LOOP;
END $$;

-- Re-enable triggers
SET session_replication_role = 'origin';

-- =====================================================
-- STEP 3: Verification
-- =====================================================

-- Count remaining rows (should all be 0)
DO $$
DECLARE
    table_record RECORD;
    row_count INTEGER;
    total_rows INTEGER := 0;
BEGIN
    FOR table_record IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public'
        AND tablename NOT LIKE 'pg_%'
        AND tablename NOT LIKE 'sql_%'
    LOOP
        EXECUTE 'SELECT COUNT(*) FROM ' || table_record.tablename INTO row_count;
        IF row_count > 0 THEN
            RAISE NOTICE 'Table % still has % rows', table_record.tablename, row_count;
            total_rows := total_rows + row_count;
        END IF;
    END LOOP;
    
    IF total_rows = 0 THEN
        RAISE NOTICE '✅ All tables successfully wiped. Total rows: 0';
    ELSE
        RAISE NOTICE '⚠️  Warning: % rows remaining across tables', total_rows;
    END IF;
END $$;

-- =====================================================
-- NOTES:
-- =====================================================
-- 1. This script does NOT delete auth.users (Supabase Auth)
--    To delete auth users, use Supabase dashboard or API
-- 2. This script does NOT drop tables or schemas
--    It only deletes data
-- 3. RLS policies remain intact
-- 4. Functions and triggers remain intact
-- 5. To reseed data, run seed scripts in migrations/seed/
-- =====================================================
