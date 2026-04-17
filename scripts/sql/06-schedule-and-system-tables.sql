-- ============================================================================
-- DABT v2 - Supabase Schema Part 6: Schedule and System Tables
-- ============================================================================
-- Description: Class schedules, periods, and system logging
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- SCHEDULE_TEMPLATES TABLE (Period Definitions)
-- ============================================================================

CREATE TABLE schedule_templates (
  id SERIAL PRIMARY KEY,
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Template Details
  template_name VARCHAR(100) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  
  -- Period Details
  period_number INTEGER NOT NULL,
  period_name VARCHAR(100) NOT NULL, -- e.g., "Period 1", "Break", "Lunch"
  period_type period_type NOT NULL,
  
  -- Timing
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration_minutes INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (end_time - start_time)) / 60
  ) STORED,
  
  -- Days
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday, NULL=all days
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT schedule_templates_end_after_start CHECK (end_time > start_time),
  CONSTRAINT schedule_templates_period_number_positive CHECK (period_number > 0),
  CONSTRAINT schedule_templates_unique_school_period UNIQUE (school_id, template_name, period_number, day_of_week)
);

COMMENT ON TABLE schedule_templates IS 'Defines class periods and their timing';
COMMENT ON COLUMN schedule_templates.period_type IS 'class, break, lunch, assembly';
COMMENT ON COLUMN schedule_templates.day_of_week IS '0=Sunday, 6=Saturday, NULL=applies to all days';

-- ============================================================================
-- CLASS_SESSIONS TABLE (Teacher-Class Assignments)
-- ============================================================================

CREATE TABLE class_sessions (
  id SERIAL PRIMARY KEY,
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Teacher Assignment
  teacher_id UUID NOT NULL REFERENCES users(id),
  
  -- Class Details
  subject VARCHAR(100) NOT NULL,
  grade VARCHAR(10) NOT NULL,
  section VARCHAR(10) NOT NULL,
  room VARCHAR(50),
  
  -- Schedule
  period_id INTEGER REFERENCES schedule_templates(id),
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  
  -- Academic Term
  term VARCHAR(50), -- e.g., "Fall 2026", "Spring 2026"
  academic_year VARCHAR(20), -- e.g., "2026-2027"
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT class_sessions_unique_teacher_period_day UNIQUE (teacher_id, period_id, day_of_week, academic_year, term)
);

COMMENT ON TABLE class_sessions IS 'Teacher class assignments - which teacher teaches which class when';
COMMENT ON COLUMN class_sessions.day_of_week IS '0=Sunday, 1=Monday, ..., 6=Saturday';

-- ============================================================================
-- ALERT_LOG TABLE (System-wide Activity and Alerts)
-- ============================================================================

CREATE TABLE alert_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Alert Details
  alert_type alert_type NOT NULL,
  severity alert_severity DEFAULT 'info',
  
  -- Content
  title VARCHAR(255) NOT NULL,
  message TEXT,
  title_ar VARCHAR(255),
  message_ar TEXT,
  
  -- Context
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
  related_entity_type VARCHAR(50), -- 'exit_request', 'behavior_incident', 'scan_session', etc.
  related_entity_id UUID,
  
  -- Metadata
  metadata JSONB, -- Flexible storage for additional data
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id),
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  
  -- Constraints
  CONSTRAINT alert_log_title_not_empty CHECK (LENGTH(TRIM(title)) > 0)
);

COMMENT ON TABLE alert_log IS 'Unified system activity log and alerts';
COMMENT ON COLUMN alert_log.alert_type IS 'attendance, behavior, exit, system, notification';
COMMENT ON COLUMN alert_log.severity IS 'info, low, medium, high, critical';
COMMENT ON COLUMN alert_log.metadata IS 'Flexible JSONB storage for event-specific data';

-- ============================================================================
-- INDEXES FOR SCHEDULE AND SYSTEM TABLES
-- ============================================================================

-- Schedule templates indexes
CREATE INDEX idx_schedule_templates_school_id ON schedule_templates(school_id);
CREATE INDEX idx_schedule_templates_period_number ON schedule_templates(period_number);
CREATE INDEX idx_schedule_templates_day_of_week ON schedule_templates(day_of_week);
CREATE INDEX idx_schedule_templates_active ON schedule_templates(is_active) WHERE is_active = true;
CREATE INDEX idx_schedule_templates_default ON schedule_templates(is_default) WHERE is_default = true;

-- Class sessions indexes
CREATE INDEX idx_class_sessions_school_id ON class_sessions(school_id);
CREATE INDEX idx_class_sessions_teacher_id ON class_sessions(teacher_id);
CREATE INDEX idx_class_sessions_period_id ON class_sessions(period_id);
CREATE INDEX idx_class_sessions_day_of_week ON class_sessions(day_of_week);
CREATE INDEX idx_class_sessions_grade_section ON class_sessions(grade, section);
CREATE INDEX idx_class_sessions_active ON class_sessions(is_active) WHERE is_active = true;
CREATE INDEX idx_class_sessions_teacher_day ON class_sessions(teacher_id, day_of_week);

-- Alert log indexes
CREATE INDEX idx_alert_log_school_id ON alert_log(school_id);
CREATE INDEX idx_alert_log_type ON alert_log(alert_type);
CREATE INDEX idx_alert_log_severity ON alert_log(severity);
CREATE INDEX idx_alert_log_student_id ON alert_log(student_id);
CREATE INDEX idx_alert_log_teacher_id ON alert_log(teacher_id);
CREATE INDEX idx_alert_log_created_at ON alert_log(created_at DESC);
CREATE INDEX idx_alert_log_unread ON alert_log(is_read) WHERE is_read = false;
CREATE INDEX idx_alert_log_unresolved ON alert_log(is_resolved) WHERE is_resolved = false;
CREATE INDEX idx_alert_log_school_type_date ON alert_log(school_id, alert_type, created_at DESC);
CREATE INDEX idx_alert_log_metadata ON alert_log USING gin(metadata);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_schedule_templates_updated_at BEFORE UPDATE ON schedule_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_class_sessions_updated_at BEFORE UPDATE ON class_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Get Current Period
-- ============================================================================

CREATE OR REPLACE FUNCTION get_current_period(
  p_school_id UUID,
  p_current_time TIME DEFAULT CURRENT_TIME,
  p_day_of_week INTEGER DEFAULT EXTRACT(DOW FROM CURRENT_DATE)
)
RETURNS TABLE (
  period_id INTEGER,
  period_name VARCHAR(100),
  period_number INTEGER,
  start_time TIME,
  end_time TIME,
  period_type period_type
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    st.id,
    st.period_name,
    st.period_number,
    st.start_time,
    st.end_time,
    st.period_type
  FROM schedule_templates st
  WHERE st.school_id = p_school_id
    AND st.is_active = true
    AND (st.day_of_week = p_day_of_week OR st.day_of_week IS NULL)
    AND p_current_time BETWEEN st.start_time AND st.end_time
  ORDER BY st.period_number
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_current_period IS 'Returns the current period based on time and day of week';

-- ============================================================================
-- FUNCTION: Get Teacher Schedule for Day
-- ============================================================================

CREATE OR REPLACE FUNCTION get_teacher_schedule(
  p_teacher_id UUID,
  p_day_of_week INTEGER DEFAULT EXTRACT(DOW FROM CURRENT_DATE)
)
RETURNS TABLE (
  period_number INTEGER,
  period_name VARCHAR(100),
  start_time TIME,
  end_time TIME,
  subject VARCHAR(100),
  grade VARCHAR(10),
  section VARCHAR(10),
  room VARCHAR(50)
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    st.period_number,
    st.period_name,
    st.start_time,
    st.end_time,
    cs.subject,
    cs.grade,
    cs.section,
    cs.room
  FROM class_sessions cs
  JOIN schedule_templates st ON cs.period_id = st.id
  WHERE cs.teacher_id = p_teacher_id
    AND cs.day_of_week = p_day_of_week
    AND cs.is_active = true
    AND st.is_active = true
  ORDER BY st.period_number;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_teacher_schedule IS 'Returns a teacher''s schedule for a specific day';
