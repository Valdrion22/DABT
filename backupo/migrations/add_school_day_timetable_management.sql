-- ============================================================
-- SCHOOL DAY OVERRIDE + TIMETABLE MANAGEMENT SYSTEM
-- For Principal and Vice Principal
-- ============================================================

-- ============================================================
-- 1. SCHOOL DAY OVERRIDES TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS school_day_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  day_type VARCHAR(50) NOT NULL CHECK (day_type IN ('normal', 'full_holiday', 'short_day', 'custom_end_time', 'template')),
  template_id INTEGER REFERENCES schedule_templates(id) ON DELETE SET NULL,
  custom_end_time TIME,
  reason TEXT,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(school_id, date)
);

CREATE INDEX idx_school_day_overrides_school_date ON school_day_overrides(school_id, date);
CREATE INDEX idx_school_day_overrides_type ON school_day_overrides(school_id, day_type);

COMMENT ON TABLE school_day_overrides IS 'Principal-defined special school days (holidays, short days, custom schedules)';

-- ============================================================
-- 2. SCHEDULE TEMPLATES ENHANCEMENTS
-- ============================================================

-- Add template metadata
ALTER TABLE schedule_templates
  ADD COLUMN IF NOT EXISTS is_system_template BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;

COMMENT ON COLUMN schedule_templates.is_system_template IS 'True for ready-made templates, false for custom principal templates';
COMMENT ON COLUMN schedule_templates.description IS 'Template description for principal selection';

-- ============================================================
-- 3. TEACHER SCHEDULE OVERRIDES TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS teacher_schedule_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  -- Original assignment
  original_teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_period_id INTEGER REFERENCES schedule_templates(id) ON DELETE SET NULL,
  original_class_session_id INTEGER REFERENCES class_sessions(id) ON DELETE SET NULL,
  original_subject VARCHAR(100),
  original_grade VARCHAR(10),
  original_section VARCHAR(10),
  
  -- New assignment
  new_teacher_id UUID REFERENCES users(id) ON DELETE CASCADE,
  new_period_id INTEGER REFERENCES schedule_templates(id) ON DELETE SET NULL,
  new_class_session_id INTEGER REFERENCES class_sessions(id) ON DELETE SET NULL,
  new_subject VARCHAR(100),
  new_grade VARCHAR(10),
  new_section VARCHAR(10),
  
  -- Change metadata
  change_type VARCHAR(50) NOT NULL CHECK (change_type IN ('move', 'swap', 'reassign', 'cancel')),
  reason TEXT,
  notes TEXT,
  
  -- Audit
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_teacher_schedule_overrides_school_date ON teacher_schedule_overrides(school_id, date);
CREATE INDEX idx_teacher_schedule_overrides_original_teacher ON teacher_schedule_overrides(original_teacher_id, date);
CREATE INDEX idx_teacher_schedule_overrides_new_teacher ON teacher_schedule_overrides(new_teacher_id, date);

COMMENT ON TABLE teacher_schedule_overrides IS 'Principal-defined period moves, swaps, and reassignments for specific dates';

-- ============================================================
-- 4. SCHEDULE AUDIT LOG TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS schedule_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  changed_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  change_date DATE NOT NULL,
  change_type VARCHAR(50) NOT NULL CHECK (change_type IN ('day_override', 'template_create', 'template_update', 'period_move', 'period_swap', 'period_reassign')),
  
  -- What changed
  entity_type VARCHAR(50),
  entity_id TEXT,
  old_value JSONB,
  new_value JSONB,
  affected_entities JSONB,
  
  -- Why
  reason TEXT,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_schedule_audit_log_school_date ON schedule_audit_log(school_id, change_date);
CREATE INDEX idx_schedule_audit_log_changed_by ON schedule_audit_log(changed_by);
CREATE INDEX idx_schedule_audit_log_type ON schedule_audit_log(change_type);

COMMENT ON TABLE schedule_audit_log IS 'Audit trail for all schedule and timetable changes';

-- ============================================================
-- 5. RLS POLICIES
-- ============================================================

-- school_day_overrides
ALTER TABLE school_day_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS school_day_overrides_select ON school_day_overrides;
CREATE POLICY school_day_overrides_select ON school_day_overrides
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS school_day_overrides_modify ON school_day_overrides;
CREATE POLICY school_day_overrides_modify ON school_day_overrides
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'assistant_principal', 'admin')
    )
  );

-- teacher_schedule_overrides
ALTER TABLE teacher_schedule_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS teacher_schedule_overrides_select ON teacher_schedule_overrides;
CREATE POLICY teacher_schedule_overrides_select ON teacher_schedule_overrides
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS teacher_schedule_overrides_modify ON teacher_schedule_overrides;
CREATE POLICY teacher_schedule_overrides_modify ON teacher_schedule_overrides
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'assistant_principal', 'admin')
    )
  );

-- schedule_audit_log
ALTER TABLE schedule_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS schedule_audit_log_select ON schedule_audit_log;
CREATE POLICY schedule_audit_log_select ON schedule_audit_log
  FOR SELECT USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'assistant_principal', 'admin')
    )
  );

DROP POLICY IF EXISTS schedule_audit_log_insert ON schedule_audit_log;
CREATE POLICY schedule_audit_log_insert ON schedule_audit_log
  FOR INSERT WITH CHECK (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('principal', 'assistant_principal', 'admin')
    )
  );

-- ============================================================
-- 6. HELPER FUNCTIONS
-- ============================================================

-- Get effective schedule for a date (considering overrides)
CREATE OR REPLACE FUNCTION get_effective_schedule(
  p_school_id UUID,
  p_date DATE,
  p_day_of_week INTEGER
)
RETURNS TABLE (
  period_id INTEGER,
  period_number INTEGER,
  period_name VARCHAR,
  period_type period_type,
  start_time TIME,
  end_time TIME,
  duration_minutes INTEGER,
  is_active BOOLEAN
) AS $$
BEGIN
  -- Check if there's a day override
  IF EXISTS (
    SELECT 1 FROM school_day_overrides
    WHERE school_id = p_school_id AND date = p_date
  ) THEN
    -- Return override schedule
    RETURN QUERY
    SELECT
      st.id,
      st.period_number,
      st.period_name,
      st.period_type,
      st.start_time,
      st.end_time,
      st.duration_minutes,
      st.is_active
    FROM school_day_overrides sdo
    JOIN schedule_templates st ON st.id = sdo.template_id
    WHERE sdo.school_id = p_school_id AND sdo.date = p_date
    ORDER BY st.period_number;
  ELSE
    -- Return normal schedule
    RETURN QUERY
    SELECT
      st.id,
      st.period_number,
      st.period_name,
      st.period_type,
      st.start_time,
      st.end_time,
      st.duration_minutes,
      st.is_active
    FROM schedule_templates st
    WHERE st.school_id = p_school_id
      AND st.day_of_week = p_day_of_week
      AND st.is_active = true
      AND st.is_default = true
    ORDER BY st.period_number;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get teacher's effective schedule for a date (considering overrides)
CREATE OR REPLACE FUNCTION get_teacher_effective_schedule(
  p_teacher_id UUID,
  p_date DATE,
  p_day_of_week INTEGER
)
RETURNS TABLE (
  period_id INTEGER,
  period_number INTEGER,
  period_name VARCHAR,
  start_time TIME,
  end_time TIME,
  subject VARCHAR,
  grade VARCHAR,
  section VARCHAR,
  room VARCHAR,
  is_override BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  WITH base_schedule AS (
    SELECT
      cs.period_id,
      cs.subject,
      cs.grade,
      cs.section,
      cs.room,
      st.period_number,
      st.period_name,
      st.start_time,
      st.end_time
    FROM class_sessions cs
    JOIN schedule_templates st ON st.id = cs.period_id
    WHERE cs.teacher_id = p_teacher_id
      AND cs.day_of_week = p_day_of_week
      AND cs.is_active = true
  ),
  overrides AS (
    SELECT
      tso.new_period_id AS period_id,
      tso.new_subject AS subject,
      tso.new_grade AS grade,
      tso.new_section AS section,
      NULL AS room,
      st.period_number,
      st.period_name,
      st.start_time,
      st.end_time
    FROM teacher_schedule_overrides tso
    JOIN schedule_templates st ON st.id = tso.new_period_id
    WHERE tso.new_teacher_id = p_teacher_id
      AND tso.date = p_date
  )
  SELECT
    COALESCE(o.period_id, bs.period_id) AS period_id,
    COALESCE(o.period_number, bs.period_number) AS period_number,
    COALESCE(o.period_name, bs.period_name) AS period_name,
    COALESCE(o.start_time, bs.start_time) AS start_time,
    COALESCE(o.end_time, bs.end_time) AS end_time,
    COALESCE(o.subject, bs.subject) AS subject,
    COALESCE(o.grade, bs.grade) AS grade,
    COALESCE(o.section, bs.section) AS section,
    COALESCE(o.room, bs.room) AS room,
    (o.period_id IS NOT NULL) AS is_override
  FROM base_schedule bs
  FULL OUTER JOIN overrides o ON o.period_id = bs.period_id
  ORDER BY COALESCE(o.period_number, bs.period_number);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 7. SEED SYSTEM TEMPLATES
-- ============================================================

-- Insert ready-made templates (only if they don't exist)
INSERT INTO schedule_templates (
  school_id,
  template_name,
  period_number,
  period_name,
  period_type,
  start_time,
  end_time,
  day_of_week,
  is_active,
  is_default,
  is_system_template,
  description
)
SELECT
  s.id,
  'Six Short Periods',
  p.period_number,
  p.period_name,
  p.period_type::period_type,
  p.start_time::time,
  p.end_time::time,
  NULL,
  true,
  false,
  true,
  'Six 35-minute periods with shortened breaks'
FROM schools s
CROSS JOIN (VALUES
  (1, 'Period 1', 'class', '07:30', '08:05'),
  (2, 'Period 2', 'class', '08:10', '08:45'),
  (3, 'Break', 'break', '08:45', '09:00'),
  (4, 'Period 3', 'class', '09:00', '09:35'),
  (5, 'Period 4', 'class', '09:40', '10:15'),
  (6, 'Period 5', 'class', '10:20', '10:55'),
  (7, 'Period 6', 'class', '11:00', '11:35')
) AS p(period_number, period_name, period_type, start_time, end_time)
WHERE NOT EXISTS (
  SELECT 1 FROM schedule_templates
  WHERE school_id = s.id AND template_name = 'Six Short Periods'
);

-- ============================================================
-- 8. TRIGGERS
-- ============================================================

-- Update updated_at on school_day_overrides
CREATE OR REPLACE FUNCTION update_school_day_overrides_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_school_day_overrides_updated_at ON school_day_overrides;
CREATE TRIGGER update_school_day_overrides_updated_at
  BEFORE UPDATE ON school_day_overrides
  FOR EACH ROW
  EXECUTE FUNCTION update_school_day_overrides_updated_at();

-- Update updated_at on teacher_schedule_overrides
DROP TRIGGER IF EXISTS update_teacher_schedule_overrides_updated_at ON teacher_schedule_overrides;
CREATE TRIGGER update_teacher_schedule_overrides_updated_at
  BEFORE UPDATE ON teacher_schedule_overrides
  FOR EACH ROW
  EXECUTE FUNCTION update_school_day_overrides_updated_at();

-- ============================================================
-- COMPLETE
-- ============================================================
