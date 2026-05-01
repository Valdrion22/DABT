-- ============================================
-- PHASE 3: Consolidate Identity System
-- ============================================
-- Fixes: Issue #2
-- Risk: HIGH (BREAKING CHANGE - requires app refactor)
-- Rollback: See bottom of file

-- ============================================
-- CRITICAL WARNING
-- ============================================

/*
This migration consolidates the dual identity system:
- BEFORE: students/teachers have both `id` and `person_id`
- AFTER: single `id` column (UUID) for all entities

BREAKING CHANGES:
1. All foreign keys will reference UUID instead of INTEGER
2. QR codes must be regenerated (format changes from STUDENT:123 to STUDENT:uuid)
3. App code must be updated to use UUID everywhere
4. API responses will return UUID instead of person_id

MIGRATION STRATEGY:
- Phase A: Add UUID columns alongside existing IDs
- Phase B: Migrate data and update foreign keys
- Phase C: Drop old person_id columns (after app migration)

DO NOT RUN THIS IN PRODUCTION WITHOUT:
1. Full app code review and updates
2. QR code regeneration plan
3. Maintenance window (2-4 hours)
4. Database backup
5. Rollback plan tested
*/

-- ============================================
-- PHASE A: Add UUID columns
-- ============================================

-- Students: Keep existing id (UUID), deprecate person_id
-- No changes needed - students.id is already UUID

-- Teachers: Add new uuid column, keep person_id temporarily
ALTER TABLE teachers 
  ADD COLUMN IF NOT EXISTS uuid UUID DEFAULT gen_random_uuid() UNIQUE;

-- Update existing teachers to have UUIDs
UPDATE teachers SET uuid = gen_random_uuid() WHERE uuid IS NULL;

-- Make uuid NOT NULL after populating
ALTER TABLE teachers ALTER COLUMN uuid SET NOT NULL;

-- ============================================
-- PHASE B: Create mapping tables for transition
-- ============================================

-- Map old person_id to new UUID for students
CREATE TABLE IF NOT EXISTS student_id_mapping (
  person_id INTEGER PRIMARY KEY,
  student_uuid UUID NOT NULL REFERENCES students(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Populate mapping
INSERT INTO student_id_mapping (person_id, student_uuid)
SELECT person_id, id
FROM students
WHERE person_id IS NOT NULL
ON CONFLICT (person_id) DO NOTHING;

-- Map old person_id to new UUID for teachers
CREATE TABLE IF NOT EXISTS teacher_id_mapping (
  person_id INTEGER PRIMARY KEY,
  teacher_uuid UUID NOT NULL REFERENCES teachers(uuid),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Populate mapping
INSERT INTO teacher_id_mapping (person_id, teacher_uuid)
SELECT person_id, uuid
FROM teachers
WHERE person_id IS NOT NULL
ON CONFLICT (person_id) DO NOTHING;

-- ============================================
-- PHASE C: Create helper functions for transition
-- ============================================

-- Convert person_id to UUID for students
CREATE OR REPLACE FUNCTION get_student_uuid(p_person_id INTEGER)
RETURNS UUID AS $$
  SELECT student_uuid 
  FROM student_id_mapping 
  WHERE person_id = p_person_id;
$$ LANGUAGE SQL STABLE;

-- Convert person_id to UUID for teachers
CREATE OR REPLACE FUNCTION get_teacher_uuid(p_person_id INTEGER)
RETURNS UUID AS $$
  SELECT teacher_uuid 
  FROM teacher_id_mapping 
  WHERE person_id = p_person_id;
$$ LANGUAGE SQL STABLE;

-- Convert UUID to person_id for students (backward compatibility)
CREATE OR REPLACE FUNCTION get_student_person_id(p_uuid UUID)
RETURNS INTEGER AS $$
  SELECT person_id 
  FROM student_id_mapping 
  WHERE student_uuid = p_uuid;
$$ LANGUAGE SQL STABLE;

-- Convert UUID to person_id for teachers (backward compatibility)
CREATE OR REPLACE FUNCTION get_teacher_person_id(p_uuid UUID)
RETURNS INTEGER AS $$
  SELECT person_id 
  FROM teacher_id_mapping 
  WHERE teacher_uuid = p_uuid;
$$ LANGUAGE SQL STABLE;

-- ============================================
-- PHASE D: Create views for backward compatibility
-- ============================================

-- Students view with person_id (for old API endpoints)
CREATE OR REPLACE VIEW students_with_person_id AS
SELECT 
  s.*,
  sim.person_id as legacy_person_id
FROM students s
LEFT JOIN student_id_mapping sim ON s.id = sim.student_uuid;

-- Teachers view with person_id (for old API endpoints)
CREATE OR REPLACE VIEW teachers_with_person_id AS
SELECT 
  t.*,
  tim.person_id as legacy_person_id
FROM teachers t
LEFT JOIN teacher_id_mapping tim ON t.uuid = tim.teacher_uuid;

-- ============================================
-- PHASE E: Update scan_events to use UUID
-- ============================================

-- Add new UUID column for person reference
ALTER TABLE scan_events 
  ADD COLUMN IF NOT EXISTS person_uuid UUID;

-- Migrate existing person_id to person_uuid
-- Assumes person_id refers to students (most common case)
UPDATE scan_events se
SET person_uuid = sim.student_uuid
FROM student_id_mapping sim
WHERE se.person_id = sim.person_id
  AND se.person_uuid IS NULL;

-- For teacher scans (if any), update separately
-- UPDATE scan_events se
-- SET person_uuid = tim.teacher_uuid
-- FROM teacher_id_mapping tim
-- WHERE se.person_id = tim.person_id
--   AND se.person_uuid IS NULL;

-- ============================================
-- PHASE F: Update users table
-- ============================================

-- Users.person_id should reference either student or teacher UUID
-- Add type column to distinguish
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS person_type VARCHAR(20) CHECK (person_type IN ('student', 'teacher', 'staff'));

-- Add new UUID column
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS person_uuid UUID;

-- Migrate existing person_id to person_uuid
-- For teachers (most common user type)
UPDATE users u
SET 
  person_uuid = tim.teacher_uuid,
  person_type = 'teacher'
FROM teacher_id_mapping tim
WHERE u.person_id = tim.person_id
  AND u.person_uuid IS NULL
  AND u.role IN ('teacher', 'principal');

-- For students (if any have user accounts)
UPDATE users u
SET 
  person_uuid = sim.student_uuid,
  person_type = 'student'
FROM student_id_mapping sim
WHERE u.person_id = sim.person_id
  AND u.person_uuid IS NULL
  AND u.role = 'student';

-- ============================================
-- PHASE G: Create new QR code format
-- ============================================

-- Function to generate new UUID-based QR code
CREATE OR REPLACE FUNCTION generate_student_qr_code(student_uuid UUID)
RETURNS TEXT AS $$
BEGIN
  RETURN 'STUDENT:' || student_uuid::TEXT;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to parse UUID-based QR code
CREATE OR REPLACE FUNCTION parse_student_qr_code(qr_code TEXT)
RETURNS UUID AS $$
BEGIN
  IF qr_code LIKE 'STUDENT:%' THEN
    RETURN substring(qr_code from 9)::UUID;
  ELSE
    RETURN NULL;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to support legacy person_id QR codes during transition
CREATE OR REPLACE FUNCTION parse_legacy_qr_code(qr_code TEXT)
RETURNS UUID AS $$
DECLARE
  person_id_val INTEGER;
BEGIN
  IF qr_code LIKE 'STUDENT:%' THEN
    -- Try to parse as UUID first
    BEGIN
      RETURN substring(qr_code from 9)::UUID;
    EXCEPTION
      WHEN OTHERS THEN
        -- Fall back to person_id lookup
        person_id_val := substring(qr_code from 9)::INTEGER;
        RETURN get_student_uuid(person_id_val);
    END;
  ELSE
    RETURN NULL;
  END IF;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- PHASE H: Migration checklist
-- ============================================

/*
BEFORE RUNNING IN PRODUCTION:

1. App Code Updates:
   - Update all queries to use UUID instead of person_id
   - Update QR code generation to use UUID format
   - Update QR code parsing to support both formats (transition period)
   - Update API responses to return UUID
   - Update frontend to display UUID (or map to person_id for display)

2. QR Code Regeneration:
   - Generate new QR codes for all students using UUID
   - Print new cards
   - Distribute to students
   - Keep old cards valid during transition (use parse_legacy_qr_code)

3. Testing:
   - Test all attendance scanning with new QR codes
   - Test all exit request flows
   - Test all behavior incident logging
   - Test all API endpoints
   - Test backward compatibility with old QR codes

4. Deployment:
   - Schedule maintenance window
   - Run migration
   - Deploy updated app code
   - Monitor for errors
   - Keep rollback plan ready

5. Cleanup (after 2-4 weeks):
   - Drop person_id columns
   - Drop mapping tables
   - Drop legacy compatibility functions
   - Remove old QR code parsing logic
*/

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- Check mapping completeness
SELECT 
  'students' as entity,
  COUNT(*) as total,
  COUNT(sim.person_id) as mapped
FROM students s
LEFT JOIN student_id_mapping sim ON s.id = sim.student_uuid;

SELECT 
  'teachers' as entity,
  COUNT(*) as total,
  COUNT(tim.person_id) as mapped
FROM teachers t
LEFT JOIN teacher_id_mapping tim ON t.uuid = tim.teacher_uuid;

-- Check for unmapped records
SELECT 'unmapped_students' as issue, COUNT(*) as count
FROM students s
LEFT JOIN student_id_mapping sim ON s.id = sim.student_uuid
WHERE s.person_id IS NOT NULL AND sim.person_id IS NULL
UNION ALL
SELECT 'unmapped_teachers', COUNT(*)
FROM teachers t
LEFT JOIN teacher_id_mapping tim ON t.uuid = tim.teacher_uuid
WHERE t.person_id IS NOT NULL AND tim.person_id IS NULL;

-- Test QR code functions
SELECT 
  id,
  full_name_en,
  person_id as old_person_id,
  generate_student_qr_code(id) as new_qr_code,
  parse_student_qr_code(generate_student_qr_code(id)) as parsed_uuid
FROM students
LIMIT 5;

-- ============================================
-- PHASE I: Final cleanup (DO NOT RUN YET)
-- ============================================

/*
-- Only run after app is fully migrated and tested

-- Drop person_id columns
ALTER TABLE students DROP COLUMN IF EXISTS person_id;
ALTER TABLE teachers DROP COLUMN IF EXISTS person_id;
ALTER TABLE users DROP COLUMN IF EXISTS person_id;
ALTER TABLE scan_events DROP COLUMN IF EXISTS person_id;

-- Drop mapping tables
DROP TABLE IF EXISTS student_id_mapping;
DROP TABLE IF EXISTS teacher_id_mapping;

-- Drop legacy functions
DROP FUNCTION IF EXISTS get_student_person_id(UUID);
DROP FUNCTION IF EXISTS get_teacher_person_id(UUID);
DROP FUNCTION IF EXISTS parse_legacy_qr_code(TEXT);

-- Drop legacy views
DROP VIEW IF EXISTS students_with_person_id;
DROP VIEW IF EXISTS teachers_with_person_id;

-- Rename uuid to id for teachers (make consistent)
ALTER TABLE teachers RENAME COLUMN uuid TO id;
ALTER TABLE teachers DROP COLUMN IF EXISTS id; -- Drop old id if it exists
*/

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop new columns
ALTER TABLE teachers DROP COLUMN IF EXISTS uuid;
ALTER TABLE scan_events DROP COLUMN IF EXISTS person_uuid;
ALTER TABLE users DROP COLUMN IF EXISTS person_uuid;
ALTER TABLE users DROP COLUMN IF EXISTS person_type;

-- Drop mapping tables
DROP TABLE IF EXISTS student_id_mapping;
DROP TABLE IF EXISTS teacher_id_mapping;

-- Drop functions
DROP FUNCTION IF EXISTS get_student_uuid(INTEGER);
DROP FUNCTION IF EXISTS get_teacher_uuid(INTEGER);
DROP FUNCTION IF EXISTS get_student_person_id(UUID);
DROP FUNCTION IF EXISTS get_teacher_person_id(UUID);
DROP FUNCTION IF EXISTS generate_student_qr_code(UUID);
DROP FUNCTION IF EXISTS parse_student_qr_code(TEXT);
DROP FUNCTION IF EXISTS parse_legacy_qr_code(TEXT);

-- Drop views
DROP VIEW IF EXISTS students_with_person_id;
DROP VIEW IF EXISTS teachers_with_person_id;
*/

-- ============================================
-- NOTES
-- ============================================

/*
IDENTITY SYSTEM AFTER MIGRATION:

BEFORE (confusing):
- students.id (UUID) - primary key
- students.person_id (INTEGER) - used in QR codes, relationships
- teachers.id (UUID) - primary key
- teachers.person_id (INTEGER) - used in relationships
- teachers.user_id (UUID) - references users.id

AFTER (clean):
- students.id (UUID) - single identifier for everything
- teachers.id (UUID) - single identifier for everything
- users.person_uuid (UUID) - references student or teacher
- users.person_type (VARCHAR) - 'student' | 'teacher' | 'staff'

BENEFITS:
1. Single source of truth for identity
2. No confusion about which ID to use
3. Consistent UUID usage across all tables
4. Easier to understand relationships
5. Better foreign key integrity

TRADEOFFS:
1. QR codes must be regenerated (UUID longer than INTEGER)
2. App code must be updated
3. Migration complexity
4. Temporary dual-system during transition
*/
