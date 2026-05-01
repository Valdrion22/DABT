-- Compatibility layer for legacy code that queried tables that don't exist:
--   schedules    -> view over class_sessions JOIN schedule_templates
--   classes      -> view over DISTINCT (grade, section) of class_sessions
--   exit_cards   -> real table for student permanent exit permits

-- schedules: compatibility view.
DROP VIEW IF EXISTS public.schedules CASCADE;
CREATE VIEW public.schedules
WITH (security_invoker = true)
AS
SELECT
  cs.id,
  cs.created_at,
  cs.updated_at,
  cs.school_id,
  cs.teacher_id,
  cs.day_of_week,
  cs.grade,
  cs.section,
  cs.subject,
  cs.room,
  cs.period_id,
  cs.is_active,
  cs.academic_year,
  cs.term,
  st.period_number,
  st.period_name,
  st.start_time,
  st.end_time,
  st.duration_minutes
FROM public.class_sessions cs
LEFT JOIN public.schedule_templates st ON st.id = cs.period_id;

GRANT SELECT ON public.schedules TO authenticated, anon, service_role;

COMMENT ON VIEW public.schedules IS 'Compat view: joins class_sessions with schedule_templates so legacy code querying "schedules" works.';

-- classes: compatibility view (teacher_id picks first scheduled teacher for the grade/section).
DROP VIEW IF EXISTS public.classes CASCADE;
CREATE VIEW public.classes
WITH (security_invoker = true)
AS
SELECT
  (cs.school_id::text || '|' || cs.grade::text || '|' || cs.section::text) AS id,
  cs.school_id,
  cs.grade,
  cs.section,
  ('الصف ' || cs.grade || ' / ' || cs.section) AS name_ar,
  ('Grade ' || cs.grade || ' / ' || cs.section) AS name_en,
  (
    SELECT cs2.teacher_id
    FROM public.class_sessions cs2
    WHERE cs2.school_id = cs.school_id
      AND cs2.grade = cs.grade
      AND cs2.section = cs.section
      AND cs2.is_active = true
    ORDER BY cs2.day_of_week, cs2.period_id
    LIMIT 1
  ) AS teacher_id,
  bool_or(cs.is_active) AS active,
  MIN(cs.created_at) AS created_at
FROM public.class_sessions cs
GROUP BY cs.school_id, cs.grade, cs.section;

GRANT SELECT ON public.classes TO authenticated, anon, service_role;

COMMENT ON VIEW public.classes IS 'Compat view: distinct (grade, section) from class_sessions with synthetic id and labels.';

-- exit_cards: real table.
CREATE TABLE IF NOT EXISTS public.exit_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id integer NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  reason_ar varchar(255),
  reason_en varchar(255),
  destination varchar(100),
  is_active boolean NOT NULL DEFAULT true,
  valid_from date,
  valid_until date,
  issued_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_exit_cards_student_active
  ON public.exit_cards(student_id, is_active)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_exit_cards_school
  ON public.exit_cards(school_id);

ALTER TABLE public.exit_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS exit_cards_select ON public.exit_cards;
CREATE POLICY exit_cards_select ON public.exit_cards
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS exit_cards_modify ON public.exit_cards;
CREATE POLICY exit_cards_modify ON public.exit_cards
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM public.users
      WHERE id = auth.uid() AND role IN ('principal','admin','student_affairs','attendance_officer')
    )
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.exit_cards TO authenticated;

COMMENT ON TABLE public.exit_cards IS 'Student permanent exit permits (recurring permission, e.g. medical appt every Tuesday).';
