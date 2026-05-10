-- ============================================================================
-- Critical Fixes Migration - PART 2: Functions and Indexes
-- Run this AFTER part 1 has been committed
-- ============================================================================

-- ============================================================================
-- 1. Ensure RPC function exists for student counts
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
-- 2. Create missing /api/students/fast endpoint support
-- ============================================================================

-- Create a fast student lookup function for the API
CREATE OR REPLACE FUNCTION public.get_students_fast(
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
  photo_url text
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
    c.name as grade,
    sec.name as section,
    s.student_id_number,
    s.photo_url
  FROM public.students s
  JOIN public.classes c ON c.id = s.class_id
  JOIN public.sections sec ON sec.id = s.section_id
  WHERE s.school_id = p_school_id
    AND c.name = p_grade
    AND sec.name = p_section
    AND s.is_active = true
    AND s.is_deleted = false
  ORDER BY s.full_name_ar;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_students_fast(uuid, text, text) TO authenticated;

-- Add comment
COMMENT ON FUNCTION public.get_students_fast IS 
'Fast student lookup by grade and section for behavior and attendance forms.';

-- ============================================================================
-- 3. Add indexes for performance
-- ============================================================================

-- Index for fast student lookups
CREATE INDEX IF NOT EXISTS idx_students_class_section_lookup 
ON public.students(school_id, class_id, section_id, is_active, is_deleted)
WHERE is_active = true AND is_deleted = false;

-- Index for exit status queries
CREATE INDEX IF NOT EXISTS idx_exit_requests_status 
ON public.exit_requests(school_id, status, created_at DESC);

-- ============================================================================
-- 4. Refresh schema cache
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
END $$;
