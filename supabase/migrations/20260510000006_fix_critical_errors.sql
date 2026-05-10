-- ============================================================================
-- Critical Fixes Migration - PART 1: Enum Fix
-- Fixes: 
-- 1. Missing 'approved' value in exit_status enum
-- 
-- NOTE: This must be run separately from the rest of the migration
-- because PostgreSQL requires enum values to be committed before use.
-- ============================================================================

-- ============================================================================
-- 1. Fix exit_status enum - Add 'approved' value
-- ============================================================================

-- Add 'approved' to the exit_status enum if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'approved' 
    AND enumtypid = 'public.exit_status'::regtype
  ) THEN
    ALTER TYPE public.exit_status ADD VALUE 'approved';
    RAISE NOTICE 'Added approved value to exit_status enum';
  ELSE
    RAISE NOTICE 'approved value already exists in exit_status enum';
  END IF;
END $$;

-- Verify the enum was updated
DO $$
DECLARE
  enum_values text[];
BEGIN
  SELECT array_agg(enumlabel::text ORDER BY enumsortorder)
  INTO enum_values
  FROM pg_enum
  WHERE enumtypid = 'public.exit_status'::regtype;
  
  RAISE NOTICE 'exit_status enum values: %', enum_values;
END $$;

-- ============================================================================
-- 2. Ensure RPC function exists for student counts
-- ============================================================================

-- Drop and recreate to ensure it's in the schema cache
DROP FUNCTION IF EXISTS public.get_student_counts_by_class_section(uuid, uuid[], uuid[]);

CREATE OR REPLACE FUNCTION public.get_student_counts_by_class_section(
  p_school_id uuid,
  p_class_ids uuid[],
  p_section_ids uuid[]
)
RETURNS TABLE (
  class_id uuid,
  section_id uuid,
  student_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.class_id,
    s.section_id,
    COUNT(s.id) as student_count
  FROM public.students s
  WHERE s.school_id = p_school_id
    AND s.class_id = ANY(p_class_ids)
    AND s.section_id = ANY(p_section_ids)
    AND s.is_active = true
    AND s.is_deleted = false
  GROUP BY s.class_id, s.section_id;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_student_counts_by_class_section(uuid, uuid[], uuid[]) TO authenticated;

-- Add comment
COMMENT ON FUNCTION public.get_student_counts_by_class_section IS 
'Aggregates student counts by class and section for schedule display. Returns only counts, not full student records.';

-- ============================================================================
-- 3. Create missing /api/students/fast endpoint support
-- ============================================================================

-- Drop existing functions first to allow return type changes
DROP FUNCTION IF EXISTS public.get_students_fast(uuid, text, text);
DROP FUNCTION IF EXISTS public.get_all_students_for_school(uuid);

-- Create a fast student lookup function for the API
CREATE FUNCTION public.get_students_fast(
  p_school_id uuid,
  p_grade text,
  p_section text
)
RETURNS TABLE (
  id uuid,
  full_name_ar text,
  full_name_en text,
  grade text,
  section text,
  student_id_number text,
  photo_url text,
  student_number text,
  gender text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.full_name_ar,
    s.full_name_en,
    g.name as grade,
    sec.name as section,
    s.student_id_number,
    s.photo_url,
    s.student_number,
    s.gender::text
  FROM public.students s
  JOIN public.grades g ON g.id = s.grade_id
  JOIN public.sections sec ON sec.id = s.section_id
  WHERE s.school_id = p_school_id
    AND g.name = p_grade
    AND sec.name = p_section
    AND s.is_active = true
    AND COALESCE(s.is_deleted, false) = false
  ORDER BY s.full_name_ar;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_students_fast(uuid, text, text) TO authenticated;

-- Add comment
COMMENT ON FUNCTION public.get_students_fast IS 
'Fast student lookup by grade and section for behavior and attendance forms.';

-- ============================================================================
-- 3b. Create function to get ALL students for a school (for wizards)
-- ============================================================================

CREATE FUNCTION public.get_all_students_for_school(
  p_school_id uuid
)
RETURNS TABLE (
  id uuid,
  full_name_ar text,
  full_name_en text,
  grade text,
  section text,
  student_id_number text,
  student_number text,
  photo_url text,
  gender text,
  grade_id uuid,
  class_id uuid,
  section_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.full_name_ar,
    s.full_name_en,
    g.name as grade,
    sec.name as section,
    s.student_id_number,
    s.student_number,
    s.photo_url,
    s.gender::text,
    s.grade_id,
    s.class_id,
    s.section_id
  FROM public.students s
  LEFT JOIN public.grades g ON g.id = s.grade_id
  LEFT JOIN public.sections sec ON sec.id = s.section_id
  WHERE s.school_id = p_school_id
    AND s.is_active = true
    AND COALESCE(s.is_deleted, false) = false
  ORDER BY g.sort_order NULLS LAST, sec.sort_order NULLS LAST, s.full_name_ar;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_all_students_for_school(uuid) TO authenticated;

-- Add comment
COMMENT ON FUNCTION public.get_all_students_for_school IS 
'Get all active students for a school with grade and section names resolved. Used by behavior and exit wizards.';

-- ============================================================================
-- 3c. Ensure materialized view exists for search_students_fast
-- ============================================================================

-- Check if materialized view exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_matviews WHERE matviewname = 'mv_students_with_details'
  ) THEN
    -- Create the materialized view
    CREATE MATERIALIZED VIEW mv_students_with_details AS
    SELECT 
      s.id,
      s.school_id,
      s.student_number,
      s.student_id_number,
      s.full_name_ar,
      s.full_name_en,
      s.photo_url,
      s.gender,
      s.is_active,
      s.grade_id,
      s.class_id,
      s.section_id,
      g.name as grade_name,
      c.name as class_name,
      sec.name as section_name,
      COALESCE(
        (SELECT COUNT(*) FROM behavior_records br WHERE br.student_id = s.id),
        0
      ) as total_behavior_incidents,
      COALESCE(
        (SELECT COUNT(*) FROM exit_requests er WHERE er.student_id = s.id),
        0
      ) as total_exits
    FROM students s
    LEFT JOIN grades g ON g.id = s.grade_id
    LEFT JOIN classes c ON c.id = s.class_id
    LEFT JOIN sections sec ON sec.id = s.section_id
    WHERE s.is_active = true
      AND COALESCE(s.is_deleted, false) = false;

    -- Create indexes on the materialized view
    CREATE INDEX idx_mv_students_school_id ON mv_students_with_details(school_id);
    CREATE INDEX idx_mv_students_grade_section ON mv_students_with_details(grade_id, section_id);
    CREATE INDEX idx_mv_students_name_ar ON mv_students_with_details USING gin(full_name_ar gin_trgm_ops);
    CREATE INDEX idx_mv_students_name_en ON mv_students_with_details USING gin(full_name_en gin_trgm_ops);
    
    RAISE NOTICE '✓ Created mv_students_with_details materialized view';
  ELSE
    -- Refresh the existing view
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_students_with_details;
    RAISE NOTICE '✓ Refreshed mv_students_with_details materialized view';
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '⚠ Could not create/refresh materialized view: %', SQLERRM;
END $$;

-- ============================================================================
-- 4. Add indexes for performance
-- ============================================================================

-- Index for fast student lookups
CREATE INDEX IF NOT EXISTS idx_students_class_section_lookup 
ON public.students(school_id, class_id, section_id, is_active, is_deleted)
WHERE is_active = true AND is_deleted = false;

-- Index for exit status queries (without 'approved' in WHERE clause to avoid enum commit issue)
CREATE INDEX IF NOT EXISTS idx_exit_requests_status 
ON public.exit_requests(school_id, status, created_at DESC);

-- ============================================================================
-- 5. Refresh schema cache
-- ============================================================================

-- Force a schema cache refresh by updating pg_stat_statements if available
DO $$
BEGIN
  -- This will help ensure the schema cache is refreshed
  PERFORM pg_notify('pgrst', 'reload schema');
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Could not send schema reload notification: %', SQLERRM;
END $$;

-- ============================================================================
-- Verification queries
-- ============================================================================

-- Verify functions exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'get_student_counts_by_class_section'
  ) THEN
    RAISE NOTICE '✓ get_student_counts_by_class_section function exists';
  ELSE
    RAISE WARNING '✗ get_student_counts_by_class_section function missing';
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'get_students_fast'
  ) THEN
    RAISE NOTICE '✓ get_students_fast function exists';
  ELSE
    RAISE WARNING '✗ get_students_fast function missing';
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'get_all_students_for_school'
  ) THEN
    RAISE NOTICE '✓ get_all_students_for_school function exists';
  ELSE
    RAISE WARNING '✗ get_all_students_for_school function missing';
  END IF;
END $$;
