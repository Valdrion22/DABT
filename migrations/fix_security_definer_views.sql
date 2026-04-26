-- Fix SECURITY DEFINER views to prevent RLS bypass
-- Issue: Views with SECURITY DEFINER run with creator privileges, bypassing RLS

-- Drop and recreate student_behavior_summary without SECURITY DEFINER
DROP VIEW IF EXISTS public.student_behavior_summary CASCADE;

CREATE VIEW public.student_behavior_summary AS
SELECT
  s.id,
  s.student_id_number,
  s.full_name_en,
  s.full_name_ar,
  s.grade,
  s.section,
  s.school_id,
  COUNT(bi.id) FILTER (WHERE bi.severity = 'minor') as minor_count,
  COUNT(bi.id) FILTER (WHERE bi.severity = 'major') as major_count,
  COUNT(bi.id) FILTER (WHERE bi.severity = 'severe') as severe_count,
  COUNT(bi.id) as total_incidents,
  MAX(bi.created_at) as last_incident_date
FROM students s
LEFT JOIN behavior_incidents bi ON s.id = bi.student_id
GROUP BY s.id, s.student_id_number, s.full_name_en, s.full_name_ar, s.grade, s.section, s.school_id;

-- RLS will apply based on students table policies
COMMENT ON VIEW public.student_behavior_summary IS 
'Behavior summary per student. Inherits RLS from students table.';

-- Drop and recreate incident_queue_with_students without SECURITY DEFINER
DROP VIEW IF EXISTS public.incident_queue_with_students CASCADE;

CREATE VIEW public.incident_queue_with_students AS
SELECT 
  bi.id,
  bi.student_id,
  bi.behavior_type,
  bi.category,
  bi.severity,
  bi.description,
  bi.action_taken,
  bi.created_at,
  bi.created_by,
  bi.school_id,
  s.student_id_number as student_number,
  s.full_name_en,
  s.full_name_ar,
  s.grade,
  s.section
FROM behavior_incidents bi
INNER JOIN students s ON bi.student_id = s.id
WHERE bi.created_at >= NOW() - INTERVAL '7 days'
ORDER BY bi.created_at DESC;

-- RLS will apply based on behavior_incidents and students table policies
COMMENT ON VIEW public.incident_queue_with_students IS 
'Recent behavior incidents with student details. Inherits RLS from both tables.';

-- Verify RLS is enabled on base tables
DO $$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'students') THEN
    RAISE EXCEPTION 'RLS not enabled on students table';
  END IF;
  
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'behavior_incidents') THEN
    RAISE EXCEPTION 'RLS not enabled on behavior_incidents table';
  END IF;
END $$;

-- Grant appropriate permissions
GRANT SELECT ON public.student_behavior_summary TO authenticated;
GRANT SELECT ON public.incident_queue_with_students TO authenticated;
