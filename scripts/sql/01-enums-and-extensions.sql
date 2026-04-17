-- ============================================================================
-- DABT v2 - Supabase Schema Part 1: Extensions and Enums
-- ============================================================================
-- Description: PostgreSQL extensions and custom enum types
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- SECURITY EXTENSIONS
-- ============================================================================

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- UUID generation
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Fuzzy text search
CREATE EXTENSION IF NOT EXISTS "btree_gin";      -- GIN indexes for better performance
CREATE EXTENSION IF NOT EXISTS "pgcrypto";       -- Encryption functions (for future use)

-- ============================================================================
-- CUSTOM ENUM TYPES
-- ============================================================================

-- User roles (single users table for all roles)
-- SECURITY: Expanded roles for granular access control
CREATE TYPE user_role AS ENUM (
  'principal',              -- Full school access
  'assistant_principal',    -- Deputy with elevated permissions
  'teacher',                -- Standard teaching staff
  'attendance_officer',     -- Specialized attendance management
  'student_affairs',        -- Behavior and discipline management
  'activities_specialist',  -- Extracurricular activities
  'parent',                 -- Parent/guardian access (read-only for their children)
  'staff',                  -- General staff
  'admin'                   -- System administrator
);

-- Student gender
CREATE TYPE gender AS ENUM (
  'male',
  'female'
);

-- Attendance status
CREATE TYPE attendance_status AS ENUM (
  'present',
  'absent',
  'late',
  'excused'
);

-- Scan session status
CREATE TYPE session_status AS ENUM (
  'active',
  'completed',
  'cancelled'
);

-- Behavior incident type
CREATE TYPE behavior_type AS ENUM (
  'positive',
  'negative'
);

-- Behavior severity levels
CREATE TYPE severity_level AS ENUM (
  'level_1',  -- Minor
  'level_2',  -- Moderate
  'level_3'   -- Severe
);

-- Behavior resolution status
CREATE TYPE resolution_status AS ENUM (
  'pending',
  'in_progress',
  'resolved'
);

-- Exit request status
CREATE TYPE exit_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'returned',
  'overdue',
  'cancelled'
);

-- Exit destination category
CREATE TYPE destination_category AS ENUM (
  'restroom',
  'clinic',
  'office',
  'library',
  'lab',
  'sports',
  'other'
);

-- Class period type
CREATE TYPE period_type AS ENUM (
  'class',
  'break',
  'lunch',
  'assembly'
);

-- Alert/Log severity
CREATE TYPE alert_severity AS ENUM (
  'info',
  'low',
  'medium',
  'high',
  'critical'
);

-- Alert/Log type
CREATE TYPE alert_type AS ENUM (
  'attendance',
  'behavior',
  'exit',
  'system',
  'notification'
);

COMMENT ON TYPE user_role IS 'User roles in the system - single table for all auth';
COMMENT ON TYPE attendance_status IS 'Student attendance status for each session';
COMMENT ON TYPE exit_status IS 'Exit request workflow status';
COMMENT ON TYPE behavior_type IS 'Positive or negative behavior incident';
COMMENT ON TYPE severity_level IS 'Behavior incident severity (1=minor, 2=moderate, 3=severe)';
