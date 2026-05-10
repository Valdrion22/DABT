-- Schedule Performance Optimization Migration
-- Adds critical indexes to improve schedule API query performance
-- Expected improvement: 50-80% reduction in query time

-- Index for teacher_schedules main query (teacher_profile_id, school_id, is_active, day_of_week)
-- This covers the WHERE clause in the schedule API query
CREATE INDEX IF NOT EXISTS idx_teacher_schedules_lookup 
ON public.teacher_schedules(teacher_profile_id, school_id, is_active, day_of_week)
WHERE is_active = true;

-- Index for teacher_schedules with period ordering
-- This helps with the ORDER BY period_id clause
CREATE INDEX IF NOT EXISTS idx_teacher_schedules_period_order 
ON public.teacher_schedules(teacher_profile_id, period_id)
WHERE is_active = true;

-- Index for students count aggregation by class and section
-- This dramatically speeds up student counting queries
CREATE INDEX IF NOT EXISTS idx_students_class_section_active 
ON public.students(school_id, class_id, section_id, is_active)
WHERE is_active = true AND is_deleted = false;

-- Index for attendance_sessions lookup by teacher and date
-- Improves the attendance data fetch in schedule API
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_teacher_date 
ON public.attendance_sessions(started_by, attendance_date, status)
WHERE status = 'finalized';

-- Composite index for attendance_sessions with all lookup fields
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_complete_lookup 
ON public.attendance_sessions(started_by, attendance_date, class_id, section_id, period_id, status);

-- Add comment for documentation
COMMENT ON INDEX idx_teacher_schedules_lookup IS 'Optimizes teacher schedule queries by teacher, school, and day';
COMMENT ON INDEX idx_students_class_section_active IS 'Speeds up student count aggregation by class and section';
COMMENT ON INDEX idx_attendance_sessions_teacher_date IS 'Improves attendance data retrieval for schedule display';
