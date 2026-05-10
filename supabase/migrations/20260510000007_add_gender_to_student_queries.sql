-- Add gender field to student queries and materialized view
-- This ensures gender information is available in the fast student search

-- ============================================================================
-- UPDATE MATERIALIZED VIEW TO INCLUDE GENDER
-- ============================================================================

-- Drop the existing materialized view
DROP MATERIALIZED VIEW IF EXISTS mv_students_with_details CASCADE;

-- Recreate with gender field
CREATE MATERIALIZED VIEW mv_students_with_details AS
SELECT 
  s.id,
  s.school_id,
  s.student_number,
  s.student_id_number,
  s.full_name_ar,
  s.full_name_en,
  s.photo_url,
  s.gender,  -- NEW: Include gender field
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

-- Recreate indexes on materialized view
CREATE UNIQUE INDEX idx_mv_students_id 
ON mv_students_with_details(id);

CREATE INDEX idx_mv_students_school 
ON mv_students_with_details(school_id, grade_name, section_name);

-- Add index for gender filtering
CREATE INDEX idx_mv_students_gender 
ON mv_students_with_details(school_id, gender) 
WHERE gender IS NOT NULL;

-- ============================================================================
-- UPDATE RPC FUNCTION TO INCLUDE GENDER
-- ============================================================================

-- Drop the existing function first (required when changing return type)
DROP FUNCTION IF EXISTS search_students_fast(uuid, text, uuid, uuid, integer);

-- Recreate with gender field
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
  gender public.gender,  -- NEW: Include gender in return type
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
    mv.gender,  -- NEW: Return gender field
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
-- REFRESH THE MATERIALIZED VIEW
-- ============================================================================

-- Initial refresh to populate the view with gender data
REFRESH MATERIALIZED VIEW mv_students_with_details;

-- Add comment
COMMENT ON COLUMN mv_students_with_details.gender IS 'Gender of the student (male/female) - used for school-specific filtering';
