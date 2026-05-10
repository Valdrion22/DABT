-- Migration: Optimize Student Queries for Behavior and Exit Wizards
-- Description: Add indexes and optimize queries for fast student loading
-- Date: 2026-05-10

-- ============================================================================
-- ENABLE REQUIRED EXTENSIONS
-- ============================================================================

-- Enable pg_trgm extension for trigram-based text search
-- Note: This extension must be enabled by a superuser or in Supabase dashboard
-- If you get an error, enable it manually in Supabase Dashboard > Database > Extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================================
-- INDEXES FOR FAST STUDENT LOOKUPS
-- ============================================================================

-- Index for active students by school (most common query)
CREATE INDEX IF NOT EXISTS idx_students_school_active 
ON students(school_id, is_active) 
WHERE is_active = true;

-- Index for student lookups by grade and section (wizard filters)
CREATE INDEX IF NOT EXISTS idx_students_grade_section 
ON students(school_id, grade_id, section_id, is_active) 
WHERE is_active = true;

-- Index for student name searches (Arabic) - Only if pg_trgm is enabled
-- If this fails, you can skip it and still get good performance
DO $$
BEGIN
  CREATE INDEX IF NOT EXISTS idx_students_name_ar_trgm 
  ON students USING gin(full_name_ar gin_trgm_ops);
EXCEPTION
  WHEN undefined_object THEN
    RAISE NOTICE 'Skipping trigram index on full_name_ar - pg_trgm extension not available';
END $$;

-- Index for student name searches (English) - Only if pg_trgm is enabled
DO $$
BEGIN
  CREATE INDEX IF NOT EXISTS idx_students_name_en_trgm 
  ON students USING gin(full_name_en gin_trgm_ops);
EXCEPTION
  WHEN undefined_object THEN
    RAISE NOTICE 'Skipping trigram index on full_name_en - pg_trgm extension not available';
END $$;

-- Index for student number searches
CREATE INDEX IF NOT EXISTS idx_students_number 
ON students(student_number) 
WHERE student_number IS NOT NULL;

-- Index for student ID number searches
CREATE INDEX IF NOT EXISTS idx_students_id_number 
ON students(student_id_number) 
WHERE student_id_number IS NOT NULL;

-- ============================================================================
-- INDEXES FOR BEHAVIOR RECORDS
-- ============================================================================

-- Index for behavior records by school and date
CREATE INDEX IF NOT EXISTS idx_behavior_records_school_date 
ON behavior_records(school_id, occurred_at DESC);

-- Index for behavior records by student
CREATE INDEX IF NOT EXISTS idx_behavior_records_student 
ON behavior_records(student_id, occurred_at DESC);

-- Index for behavior records by type and severity
CREATE INDEX IF NOT EXISTS idx_behavior_records_type_severity 
ON behavior_records(school_id, behavior_type, severity);

-- ============================================================================
-- INDEXES FOR EXIT REQUESTS
-- ============================================================================

-- Index for exit requests by school and status
CREATE INDEX IF NOT EXISTS idx_exit_requests_school_status 
ON exit_requests(school_id, status, requested_at DESC);

-- Index for exit requests by student
CREATE INDEX IF NOT EXISTS idx_exit_requests_student 
ON exit_requests(student_id, requested_at DESC);

-- Index for active exit requests (open or overdue)
CREATE INDEX IF NOT EXISTS idx_exit_requests_active 
ON exit_requests(school_id, status) 
WHERE status IN ('open', 'overdue');

-- ============================================================================
-- INDEXES FOR GRADES, CLASSES, SECTIONS (JOIN OPTIMIZATION)
-- ============================================================================

-- Index for grades by school
CREATE INDEX IF NOT EXISTS idx_grades_school 
ON grades(school_id, name) 
WHERE is_active = true;

-- Index for classes by school and grade
CREATE INDEX IF NOT EXISTS idx_classes_school_grade 
ON classes(school_id, grade_id) 
WHERE is_active = true;

-- Index for sections by school and class
CREATE INDEX IF NOT EXISTS idx_sections_school_class 
ON sections(school_id, class_id) 
WHERE is_active = true;

-- ============================================================================
-- MATERIALIZED VIEW FOR STUDENT PROFILE CACHE (OPTIONAL)
-- ============================================================================

-- Create or replace materialized view for fast student lookups
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_students_with_details AS
SELECT 
  s.id,
  s.school_id,
  s.student_number,
  s.student_id_number,
  s.full_name_ar,
  s.full_name_en,
  s.photo_url,
  s.is_active,
  s.grade_id,
  s.class_id,
  s.section_id,
  g.name as grade_name,
  c.name as class_name,
  sec.name as section_name,
  -- Aggregate behavior stats
  COALESCE(bs.total_behavior_incidents, 0) as total_behavior_incidents,
  COALESCE(es.total_exits, 0) as total_exits,
  -- Last activity timestamp
  GREATEST(
    COALESCE(bs.last_behavior_at, s.created_at),
    COALESCE(es.last_exit_at, s.created_at)
  ) as last_activity_at
FROM students s
LEFT JOIN grades g ON s.grade_id = g.id
LEFT JOIN classes c ON s.class_id = c.id
LEFT JOIN sections sec ON s.section_id = sec.id
LEFT JOIN LATERAL (
  SELECT 
    COUNT(*) as total_behavior_incidents,
    MAX(occurred_at) as last_behavior_at
  FROM behavior_records br
  WHERE br.student_id = s.id
) bs ON true
LEFT JOIN LATERAL (
  SELECT 
    COUNT(*) as total_exits,
    MAX(requested_at) as last_exit_at
  FROM exit_requests er
  WHERE er.student_id = s.id
) es ON true
WHERE s.is_active = true;

-- Index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_students_id 
ON mv_students_with_details(id);

CREATE INDEX IF NOT EXISTS idx_mv_students_school 
ON mv_students_with_details(school_id, grade_name, section_name);

-- ============================================================================
-- FUNCTION TO REFRESH MATERIALIZED VIEW
-- ============================================================================

CREATE OR REPLACE FUNCTION refresh_student_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_students_with_details;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION refresh_student_cache() TO authenticated;

-- ============================================================================
-- OPTIMIZED RPC FUNCTION FOR STUDENT SEARCH
-- ============================================================================

CREATE OR REPLACE FUNCTION search_students_fast(
  p_school_id uuid,
  p_search_term text DEFAULT NULL,
  p_grade_id uuid DEFAULT NULL,
  p_section_id uuid DEFAULT NULL,
  p_limit integer DEFAULT 500
)
RETURNS TABLE (
  id uuid,
  student_number text,
  student_id_number text,
  full_name_ar text,
  full_name_en text,
  photo_url text,
  grade_name text,
  class_name text,
  section_name text,
  total_behavior_incidents bigint,
  total_exits bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    mv.id,
    mv.student_number,
    mv.student_id_number,
    mv.full_name_ar,
    mv.full_name_en,
    mv.photo_url,
    mv.grade_name,
    mv.class_name,
    mv.section_name,
    mv.total_behavior_incidents,
    mv.total_exits
  FROM mv_students_with_details mv
  WHERE mv.school_id = p_school_id
    AND mv.is_active = true
    AND (p_grade_id IS NULL OR mv.grade_id = p_grade_id)
    AND (p_section_id IS NULL OR mv.section_id = p_section_id)
    AND (
      p_search_term IS NULL 
      OR mv.full_name_ar ILIKE '%' || p_search_term || '%'
      OR mv.full_name_en ILIKE '%' || p_search_term || '%'
      OR mv.student_number ILIKE '%' || p_search_term || '%'
      OR mv.student_id_number ILIKE '%' || p_search_term || '%'
    )
  ORDER BY mv.full_name_ar
  LIMIT p_limit;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION search_students_fast(uuid, text, uuid, uuid, integer) TO authenticated;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON INDEX idx_students_school_active IS 'Fast lookup for active students by school';
COMMENT ON INDEX idx_students_grade_section IS 'Fast filtering by grade and section in wizards';
COMMENT ON INDEX idx_students_name_ar_trgm IS 'Full-text search on Arabic names';
COMMENT ON INDEX idx_students_name_en_trgm IS 'Full-text search on English names';
COMMENT ON MATERIALIZED VIEW mv_students_with_details IS 'Cached student data with aggregated stats for fast loading';
COMMENT ON FUNCTION search_students_fast IS 'Optimized RPC function for student search with filters';
COMMENT ON FUNCTION refresh_student_cache IS 'Refresh the materialized view for student cache';
