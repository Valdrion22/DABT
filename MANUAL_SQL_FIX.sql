-- ============================================================================
-- MANUAL FIX: Run this SQL directly in Supabase SQL Editor
-- ============================================================================
-- Instructions:
-- 1. Go to https://supabase.com/dashboard/project/lbudxgidollrmxjkvehu/sql/new
-- 2. Copy and paste this entire file
-- 3. Click "Run" to execute
-- ============================================================================

-- Step 1: Drop existing functions if they exist
DROP FUNCTION IF EXISTS public.get_all_students_for_school(uuid);
DROP FUNCTION IF EXISTS public.get_students_fast(uuid, text, text);

-- Function 1: Get all students for a school (used by wizards)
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

GRANT EXECUTE ON FUNCTION public.get_all_students_for_school(uuid) TO authenticated;

COMMENT ON FUNCTION public.get_all_students_for_school IS 
'Get all active students for a school with grade and section names resolved. Used by behavior and exit wizards.';

-- Function 2: Get students by grade and section (fast lookup)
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

GRANT EXECUTE ON FUNCTION public.get_students_fast(uuid, text, text) TO authenticated;

COMMENT ON FUNCTION public.get_students_fast IS 
'Fast student lookup by grade and section for behavior and attendance forms.';

-- Verification: Test the functions
DO $$
DECLARE
  v_school_id uuid;
  v_count integer;
BEGIN
  -- Get first school
  SELECT id INTO v_school_id FROM public.schools LIMIT 1;
  
  IF v_school_id IS NULL THEN
    RAISE NOTICE '⚠ No schools found in database';
    RETURN;
  END IF;
  
  -- Test get_all_students_for_school
  SELECT COUNT(*) INTO v_count 
  FROM public.get_all_students_for_school(v_school_id);
  
  RAISE NOTICE '✓ get_all_students_for_school returned % students', v_count;
  
  -- Test get_students_fast (try grade 1, section أ)
  SELECT COUNT(*) INTO v_count 
  FROM public.get_students_fast(v_school_id, '1', 'أ');
  
  RAISE NOTICE '✓ get_students_fast returned % students for grade 1-أ', v_count;
  
  RAISE NOTICE '✅ All functions created successfully!';
END $$;
