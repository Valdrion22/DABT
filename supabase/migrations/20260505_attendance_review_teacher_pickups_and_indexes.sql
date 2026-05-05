-- Attendance review support: teacher pickups and grid performance indexes.

CREATE TABLE IF NOT EXISTS public.teacher_pickups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  picked_up_by UUID NOT NULL REFERENCES public.users(id),
  pickup_time TIMESTAMPTZ NOT NULL,
  return_time TIMESTAMPTZ,
  reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.teacher_pickups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view pickups for their school" ON public.teacher_pickups;
DROP POLICY IF EXISTS "Authorized users can create pickups" ON public.teacher_pickups;

CREATE POLICY "Users can view pickups for their school"
  ON public.teacher_pickups
  FOR SELECT
  TO authenticated
  USING (
    school_id IN (
      SELECT users.school_id
      FROM public.users
      WHERE users.id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Authorized users can create pickups"
  ON public.teacher_pickups
  FOR INSERT
  TO authenticated
  WITH CHECK (
    school_id IN (
      SELECT users.school_id
      FROM public.users
      WHERE users.id = (SELECT auth.uid())
    )
    AND picked_up_by = (SELECT auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_teacher_pickups_school_student_time
  ON public.teacher_pickups(school_id, student_id, pickup_time DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_school_date_student_period
  ON public.attendance_logs(school_id, date, student_id, period_number);

CREATE INDEX IF NOT EXISTS idx_exit_requests_school_student_requested
  ON public.exit_requests(school_id, student_id, requested_at DESC);

CREATE INDEX IF NOT EXISTS idx_health_cards_school_student_active
  ON public.health_cards(school_id, student_id, is_active);
