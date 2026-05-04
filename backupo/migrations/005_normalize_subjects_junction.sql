-- ============================================
-- PHASE 3: Normalize Array Columns
-- ============================================
-- Fixes: Issue #8
-- Risk: MEDIUM (requires app code changes)
-- Rollback: See bottom of file

-- ============================================
-- 1. Create teacher_subjects junction table
-- ============================================

CREATE TABLE IF NOT EXISTS teacher_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject VARCHAR(100) NOT NULL,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT false, -- Main subject for this teacher
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent duplicate subject assignments
  UNIQUE(teacher_id, subject)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_teacher ON teacher_subjects(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_subject ON teacher_subjects(subject);
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_school ON teacher_subjects(school_id);
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_primary ON teacher_subjects(teacher_id, is_primary) WHERE is_primary = true;

-- Add RLS policies
ALTER TABLE teacher_subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view teacher subjects in their school"
  ON teacher_subjects FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Principals can manage teacher subjects"
  ON teacher_subjects FOR ALL
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
    )
  );

-- ============================================
-- 2. Migrate existing data from teachers.subjects[]
-- ============================================

-- Insert subjects from array into junction table
INSERT INTO teacher_subjects (teacher_id, subject, school_id, is_primary)
SELECT 
  t.id as teacher_id,
  unnest(t.subjects) as subject,
  t.school_id,
  false as is_primary -- Will need manual update for primary subjects
FROM teachers t
WHERE t.subjects IS NOT NULL 
  AND array_length(t.subjects, 1) > 0
ON CONFLICT (teacher_id, subject) DO NOTHING;

-- Mark first subject as primary for each teacher
WITH first_subjects AS (
  SELECT DISTINCT ON (teacher_id)
    id,
    teacher_id
  FROM teacher_subjects
  ORDER BY teacher_id, created_at
)
UPDATE teacher_subjects ts
SET is_primary = true
FROM first_subjects fs
WHERE ts.id = fs.id;

-- ============================================
-- 3. Create pulse_privileges lookup table
-- ============================================

CREATE TABLE IF NOT EXISTS pulse_privileges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL, -- 'early_dismissal', 'assembly_entry', etc.
  name_en VARCHAR(100) NOT NULL,
  name_ar VARCHAR(100) NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert standard privileges
INSERT INTO pulse_privileges (code, name_en, name_ar, description_en, description_ar, icon, color)
VALUES
  ('early_dismissal', 'Early Dismissal', 'الانصراف المبكر', 'Can leave school before regular dismissal time', 'يمكن مغادرة المدرسة قبل وقت الانصراف العادي', 'clock', 'blue'),
  ('assembly_entry', 'Assembly Entry', 'دخول الطابور', 'Can enter school during assembly time', 'يمكن دخول المدرسة أثناء وقت الطابور', 'users', 'green'),
  ('recess_entry', 'Recess Entry', 'دخول الفسحة', 'Can enter school during recess', 'يمكن دخول المدرسة أثناء الفسحة', 'coffee', 'yellow'),
  ('medical_priority', 'Medical Priority', 'أولوية طبية', 'Priority access for medical needs', 'أولوية الوصول للاحتياجات الطبية', 'heart', 'red'),
  ('library_access', 'Extended Library Access', 'وصول ممتد للمكتبة', 'Can access library during non-standard hours', 'يمكن الوصول للمكتبة خارج الأوقات العادية', 'book', 'purple')
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- 4. Create student_pulse_privileges junction table
-- ============================================

CREATE TABLE IF NOT EXISTS student_pulse_privileges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  privilege_code VARCHAR(50) NOT NULL REFERENCES pulse_privileges(code) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  granted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  reason TEXT,
  is_active BOOLEAN DEFAULT true,
  
  -- Prevent duplicate privilege assignments
  UNIQUE(student_id, privilege_code)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_student_pulse_student ON student_pulse_privileges(student_id);
CREATE INDEX IF NOT EXISTS idx_student_pulse_privilege ON student_pulse_privileges(privilege_code);
CREATE INDEX IF NOT EXISTS idx_student_pulse_school ON student_pulse_privileges(school_id);
CREATE INDEX IF NOT EXISTS idx_student_pulse_active ON student_pulse_privileges(student_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_student_pulse_expiring ON student_pulse_privileges(expires_at) WHERE expires_at IS NOT NULL AND is_active = true;

-- Add RLS policies
ALTER TABLE student_pulse_privileges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view pulse privileges in their school"
  ON student_pulse_privileges FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Principals can manage pulse privileges"
  ON student_pulse_privileges FOR ALL
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
    )
  );

-- ============================================
-- 5. Migrate existing pulse_privileges[] data
-- ============================================

-- Insert privileges from array into junction table
INSERT INTO student_pulse_privileges (student_id, privilege_code, school_id, is_active)
SELECT 
  s.id as student_id,
  unnest(s.pulse_privileges) as privilege_code,
  s.school_id,
  true as is_active
FROM students s
WHERE s.card_type = 'pulse'
  AND s.pulse_privileges IS NOT NULL 
  AND array_length(s.pulse_privileges, 1) > 0
ON CONFLICT (student_id, privilege_code) DO NOTHING;

-- ============================================
-- 6. Create helper views for backward compatibility
-- ============================================

-- View: teachers with subjects as array (for existing queries)
CREATE OR REPLACE VIEW teachers_with_subjects AS
SELECT 
  t.*,
  COALESCE(array_agg(ts.subject ORDER BY ts.is_primary DESC, ts.subject) FILTER (WHERE ts.subject IS NOT NULL), ARRAY[]::VARCHAR[]) as subjects_array
FROM teachers t
LEFT JOIN teacher_subjects ts ON t.id = ts.teacher_id
GROUP BY t.id;

-- View: students with pulse privileges as array (for existing queries)
CREATE OR REPLACE VIEW students_with_pulse_privileges AS
SELECT 
  s.*,
  COALESCE(array_agg(spp.privilege_code ORDER BY spp.privilege_code) FILTER (WHERE spp.privilege_code IS NOT NULL AND spp.is_active = true), ARRAY[]::VARCHAR[]) as pulse_privileges_array
FROM students s
LEFT JOIN student_pulse_privileges spp ON s.id = spp.student_id
GROUP BY s.id;

-- ============================================
-- 7. Create helper functions
-- ============================================

-- Function: Get teacher subjects as array
CREATE OR REPLACE FUNCTION get_teacher_subjects(teacher_uuid UUID)
RETURNS VARCHAR[] AS $$
  SELECT COALESCE(array_agg(subject ORDER BY is_primary DESC, subject), ARRAY[]::VARCHAR[])
  FROM teacher_subjects
  WHERE teacher_id = teacher_uuid;
$$ LANGUAGE SQL STABLE;

-- Function: Get student pulse privileges as array
CREATE OR REPLACE FUNCTION get_student_pulse_privileges(student_uuid UUID)
RETURNS VARCHAR[] AS $$
  SELECT COALESCE(array_agg(privilege_code ORDER BY privilege_code), ARRAY[]::VARCHAR[])
  FROM student_pulse_privileges
  WHERE student_id = student_uuid AND is_active = true;
$$ LANGUAGE SQL STABLE;

-- Function: Check if student has privilege
CREATE OR REPLACE FUNCTION student_has_privilege(student_uuid UUID, priv_code VARCHAR)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM student_pulse_privileges 
    WHERE student_id = student_uuid 
      AND privilege_code = priv_code 
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > NOW())
  );
$$ LANGUAGE SQL STABLE;

-- ============================================
-- 8. Add triggers for automatic expiry
-- ============================================

-- Trigger: Auto-deactivate expired pulse privileges
CREATE OR REPLACE FUNCTION deactivate_expired_pulse_privileges()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE student_pulse_privileges
  SET is_active = false
  WHERE expires_at IS NOT NULL 
    AND expires_at <= NOW() 
    AND is_active = true;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Run trigger daily (requires pg_cron extension)
-- Alternatively, run via cron job: SELECT deactivate_expired_pulse_privileges();

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- Check teacher subjects migration
SELECT 
  t.id,
  t.full_name_en,
  t.subjects as old_array,
  array_agg(ts.subject) as new_subjects
FROM teachers t
LEFT JOIN teacher_subjects ts ON t.id = ts.teacher_id
WHERE t.subjects IS NOT NULL
GROUP BY t.id, t.full_name_en, t.subjects;

-- Check pulse privileges migration
SELECT 
  s.id,
  s.full_name_en,
  s.pulse_privileges as old_array,
  array_agg(spp.privilege_code) as new_privileges
FROM students s
LEFT JOIN student_pulse_privileges spp ON s.id = spp.student_id
WHERE s.pulse_privileges IS NOT NULL
GROUP BY s.id, s.full_name_en, s.pulse_privileges;

-- Count records in new tables
SELECT 'teacher_subjects' as table_name, COUNT(*) as count FROM teacher_subjects
UNION ALL
SELECT 'pulse_privileges', COUNT(*) FROM pulse_privileges
UNION ALL
SELECT 'student_pulse_privileges', COUNT(*) FROM student_pulse_privileges;

-- ============================================
-- DEPRECATION NOTICE
-- ============================================

-- DO NOT drop teachers.subjects and students.pulse_privileges yet!
-- Keep for backward compatibility during transition period.
-- After app code is updated to use junction tables, run:

/*
-- Phase 3B: Remove deprecated columns (after app migration)
ALTER TABLE teachers DROP COLUMN IF EXISTS subjects;
ALTER TABLE students DROP COLUMN IF EXISTS pulse_privileges;
*/

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop views
DROP VIEW IF EXISTS teachers_with_subjects;
DROP VIEW IF EXISTS students_with_pulse_privileges;

-- Drop functions
DROP FUNCTION IF EXISTS get_teacher_subjects(UUID);
DROP FUNCTION IF EXISTS get_student_pulse_privileges(UUID);
DROP FUNCTION IF EXISTS student_has_privilege(UUID, VARCHAR);
DROP FUNCTION IF EXISTS deactivate_expired_pulse_privileges();

-- Drop tables
DROP TABLE IF EXISTS student_pulse_privileges;
DROP TABLE IF EXISTS pulse_privileges;
DROP TABLE IF EXISTS teacher_subjects;
*/
