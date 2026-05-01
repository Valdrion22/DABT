-- Create schedule_templates and class_sessions tables.
-- Required by schedule/classes features. Schema matches src/lib/supabase/types.ts.

-- period_type enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'period_type') THEN
    CREATE TYPE period_type AS ENUM ('class', 'break', 'lunch', 'assembly');
  END IF;
END$$;

-- schedule_templates: defines bell-schedule periods per school/day.
CREATE TABLE IF NOT EXISTS schedule_templates (
  id SERIAL PRIMARY KEY,
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  template_name varchar(100) NOT NULL,
  period_number integer NOT NULL,
  period_name varchar(100) NOT NULL,
  period_type period_type NOT NULL DEFAULT 'class',
  start_time time NOT NULL,
  end_time time NOT NULL,
  day_of_week integer,
  duration_minutes integer,
  is_active boolean DEFAULT true,
  is_default boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- class_sessions: a teacher's recurring class on a given day/period.
CREATE TABLE IF NOT EXISTS class_sessions (
  id SERIAL PRIMARY KEY,
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  grade varchar(10) NOT NULL,
  section varchar(10) NOT NULL,
  subject varchar(100) NOT NULL,
  day_of_week integer NOT NULL,
  period_id integer REFERENCES schedule_templates(id) ON DELETE SET NULL,
  room varchar(50),
  academic_year varchar(20),
  term varchar(20),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Indexes (also created by add_performance_indexes.sql but harmless to repeat)
CREATE INDEX IF NOT EXISTS idx_schedule_templates_school_day
  ON schedule_templates(school_id, day_of_week, is_active)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_schedule_templates_time
  ON schedule_templates(school_id, day_of_week, start_time, end_time)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_class_sessions_teacher_day
  ON class_sessions(teacher_id, day_of_week, is_active)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_class_sessions_school_grade
  ON class_sessions(school_id, grade, section, is_active)
  WHERE is_active = true;

-- RLS
ALTER TABLE schedule_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_sessions ENABLE ROW LEVEL SECURITY;

-- Read: any authenticated user in the same school.
DROP POLICY IF EXISTS schedule_templates_select ON schedule_templates;
CREATE POLICY schedule_templates_select ON schedule_templates
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS schedule_templates_modify ON schedule_templates;
CREATE POLICY schedule_templates_modify ON schedule_templates
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'admin')
    )
  );

DROP POLICY IF EXISTS class_sessions_select ON class_sessions;
CREATE POLICY class_sessions_select ON class_sessions
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS class_sessions_modify ON class_sessions;
CREATE POLICY class_sessions_modify ON class_sessions
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'admin', 'teacher')
    )
  );

COMMENT ON TABLE schedule_templates IS 'Bell-schedule periods per school/day. Referenced by class_sessions.period_id.';
COMMENT ON TABLE class_sessions IS 'Recurring teacher class on a given day/period. Drives schedule + classes views.';
