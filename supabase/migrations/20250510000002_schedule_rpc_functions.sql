-- Schedule Performance RPC Functions
-- Server-side aggregation functions to reduce data transfer and improve performance

-- Function to get student counts aggregated by class and section
-- This replaces client-side counting with efficient database aggregation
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
    COUNT(*) as student_count
  FROM public.students s
  WHERE s.school_id = p_school_id
    AND s.is_active = true
    AND s.is_deleted = false
    AND s.class_id = ANY(p_class_ids)
    AND s.section_id = ANY(p_section_ids)
  GROUP BY s.class_id, s.section_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_student_counts_by_class_section(uuid, uuid[], uuid[]) TO authenticated;

-- Add comment for documentation
COMMENT ON FUNCTION public.get_student_counts_by_class_section IS 
'Aggregates student counts by class and section for schedule display. Returns only counts, not full student records.';

-- Function to get complete schedule data with attendance in one call
-- This can further optimize by combining multiple queries
CREATE OR REPLACE FUNCTION public.get_teacher_schedule_with_stats(
  p_teacher_id uuid,
  p_school_id uuid,
  p_date date,
  p_day_of_week integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_sessions jsonb;
  v_attendance jsonb;
  v_student_counts jsonb;
BEGIN
  -- Get all schedule sessions for the day
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', ts.id,
      'day_of_week', ts.day_of_week,
      'period_id', ts.period_id,
      'class_id', ts.class_id,
      'section_id', ts.section_id,
      'period_number', p.period_number,
      'period_name', p.name,
      'starts_at', p.starts_at,
      'ends_at', p.ends_at,
      'class_name', c.name,
      'grade_name', g.name,
      'section_name', sec.name
    ) ORDER BY p.period_number
  ) INTO v_sessions
  FROM public.teacher_schedules ts
  INNER JOIN public.periods p ON ts.period_id = p.id
  INNER JOIN public.classes c ON ts.class_id = c.id
  INNER JOIN public.grades g ON c.grade_id = g.id
  INNER JOIN public.sections sec ON ts.section_id = sec.id
  WHERE ts.teacher_profile_id = p_teacher_id
    AND ts.school_id = p_school_id
    AND ts.is_active = true
    AND (ts.day_of_week IS NULL OR ts.day_of_week = p_day_of_week);

  -- Get attendance data for the day
  SELECT jsonb_object_agg(
    att.class_id::text || '-' || att.section_id::text || '-' || att.period_id::text,
    jsonb_build_object(
      'id', att.id,
      'present_count', att.present_count,
      'expected_count', att.expected_count,
      'status', att.status
    )
  ) INTO v_attendance
  FROM public.attendance_sessions att
  WHERE att.started_by = p_teacher_id
    AND att.attendance_date = p_date
    AND att.status = 'finalized';

  -- Get student counts per class-section
  SELECT jsonb_object_agg(
    s.class_id::text || '-' || s.section_id::text,
    COUNT(*)
  ) INTO v_student_counts
  FROM public.students s
  WHERE s.school_id = p_school_id
    AND s.is_active = true
    AND s.is_deleted = false
    AND EXISTS (
      SELECT 1 FROM public.teacher_schedules ts
      WHERE ts.teacher_profile_id = p_teacher_id
        AND ts.class_id = s.class_id
        AND ts.section_id = s.section_id
        AND ts.is_active = true
    )
  GROUP BY s.class_id, s.section_id;

  -- Combine results
  v_result := jsonb_build_object(
    'sessions', COALESCE(v_sessions, '[]'::jsonb),
    'attendance', COALESCE(v_attendance, '{}'::jsonb),
    'student_counts', COALESCE(v_student_counts, '{}'::jsonb)
  );

  RETURN v_result;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_teacher_schedule_with_stats(uuid, uuid, date, integer) TO authenticated;

COMMENT ON FUNCTION public.get_teacher_schedule_with_stats IS 
'Returns complete schedule data with attendance and student counts in a single optimized query. Reduces round trips from 3+ to 1.';
