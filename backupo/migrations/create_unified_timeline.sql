-- ============================================
-- UNIFIED TIMELINE SYSTEM
-- Single source of truth for all student events
-- ============================================

-- Create student_events table
CREATE TABLE IF NOT EXISTS student_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Event classification
  event_type TEXT NOT NULL CHECK (event_type IN (
    'attendance',
    'exit',
    'behavior',
    'admin_referral',
    'health_card',
    'exit_card',
    'late_return',
    'scan'
  )),
  event_subtype TEXT, -- 'present', 'late', 'approved', 'level_3', etc.
  
  -- Event data
  event_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  title TEXT NOT NULL,
  title_ar TEXT,
  description TEXT,
  description_ar TEXT,
  
  -- Related entities
  related_entity_type TEXT, -- 'attendance_log', 'exit_request', 'behavior_incident', etc.
  related_entity_id TEXT,
  
  -- Actor
  actor_id UUID REFERENCES users(id),
  actor_name TEXT,
  
  -- Metadata (flexible JSON for event-specific data)
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Status
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'alert', 'resolved')),
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'low', 'medium', 'high', 'critical')),
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_events_student_timestamp 
  ON student_events(student_id, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_school_timestamp 
  ON student_events(school_id, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_type 
  ON student_events(event_type, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_status 
  ON student_events(status, event_timestamp DESC) WHERE status != 'completed';

CREATE INDEX IF NOT EXISTS idx_student_events_related 
  ON student_events(related_entity_type, related_entity_id);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_student_events_student_type_timestamp 
  ON student_events(student_id, event_type, event_timestamp DESC);

-- RLS Policies
ALTER TABLE student_events ENABLE ROW LEVEL SECURITY;

-- Teachers can view events for their school
CREATE POLICY "Teachers can view school events"
  ON student_events FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- System can insert events
CREATE POLICY "System can insert events"
  ON student_events FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Only admins can update/delete
CREATE POLICY "Admins can update events"
  ON student_events FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND school_id = student_events.school_id
      AND role IN ('principal', 'admin')
    )
  );

-- ============================================
-- TRIGGERS: Auto-populate timeline from existing tables
-- ============================================

-- Trigger function for attendance logs
CREATE OR REPLACE FUNCTION create_attendance_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO student_events (
    school_id,
    student_id,
    event_type,
    event_subtype,
    event_timestamp,
    title,
    title_ar,
    description,
    related_entity_type,
    related_entity_id,
    actor_id,
    metadata,
    status
  )
  VALUES (
    NEW.school_id,
    NEW.student_id,
    'attendance',
    NEW.status,
    NEW.scanned_at,
    CASE NEW.status
      WHEN 'present' THEN 'Marked Present'
      WHEN 'late' THEN 'Marked Late'
      WHEN 'absent' THEN 'Marked Absent'
      WHEN 'excused' THEN 'Marked Excused'
    END,
    CASE NEW.status
      WHEN 'present' THEN 'تم تسجيل الحضور'
      WHEN 'late' THEN 'تم تسجيل التأخير'
      WHEN 'absent' THEN 'تم تسجيل الغياب'
      WHEN 'excused' THEN 'تم تسجيل الغياب بعذر'
    END,
    CASE 
      WHEN NEW.is_late THEN 'Late by ' || NEW.late_minutes || ' minutes'
      ELSE NULL
    END,
    'attendance_log',
    NEW.id::TEXT,
    NEW.marked_by_user_id,
    jsonb_build_object(
      'session_id', NEW.session_id,
      'scanner_location', NEW.scanner_location,
      'scan_method', NEW.scan_method,
      'is_late', NEW.is_late,
      'late_minutes', NEW.late_minutes
    ),
    'completed'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER attendance_log_event_trigger
  AFTER INSERT ON attendance_logs
  FOR EACH ROW
  EXECUTE FUNCTION create_attendance_event();

-- Trigger function for exit requests
CREATE OR REPLACE FUNCTION create_exit_event()
RETURNS TRIGGER AS $$
DECLARE
  student_name TEXT;
  destination_name TEXT;
BEGIN
  -- Get student name
  SELECT full_name_en INTO student_name FROM students WHERE id = NEW.student_id;
  
  -- Get destination name
  SELECT name_en INTO destination_name FROM exit_destinations WHERE id = NEW.destination_id;
  
  -- Create event based on status change
  IF TG_OP = 'INSERT' THEN
    INSERT INTO student_events (
      school_id,
      student_id,
      event_type,
      event_subtype,
      event_timestamp,
      title,
      title_ar,
      description,
      related_entity_type,
      related_entity_id,
      actor_id,
      metadata,
      status,
      severity
    )
    VALUES (
      NEW.school_id,
      NEW.student_id,
      'exit',
      'created',
      NEW.requested_at,
      'Exit Request Created',
      'تم إنشاء طلب خروج',
      'Destination: ' || COALESCE(destination_name, NEW.destination_custom, 'Unknown'),
      'exit_request',
      NEW.id::TEXT,
      NEW.teacher_id,
      jsonb_build_object(
        'destination_id', NEW.destination_id,
        'destination_custom', NEW.destination_custom,
        'duration_minutes', NEW.duration_minutes,
        'requires_scan_return', NEW.requires_scan_return
      ),
      'completed',
      'info'
    );
  ELSIF TG_OP = 'UPDATE' THEN
    -- Status changed to returned
    IF OLD.status != 'returned' AND NEW.status = 'returned' THEN
      INSERT INTO student_events (
        school_id,
        student_id,
        event_type,
        event_subtype,
        event_timestamp,
        title,
        title_ar,
        description,
        related_entity_type,
        related_entity_id,
        metadata,
        status
      )
      VALUES (
        NEW.school_id,
        NEW.student_id,
        'exit',
        'returned',
        NEW.actual_return_at,
        'Student Returned',
        'عاد الطالب',
        'Return method: ' || NEW.return_verification_method,
        'exit_request',
        NEW.id::TEXT,
        jsonb_build_object(
          'expected_return_at', NEW.expected_return_at,
          'actual_return_at', NEW.actual_return_at,
          'return_verification_method', NEW.return_verification_method,
          'return_verified_by', NEW.return_verified_by
        ),
        'completed'
      );
    END IF;
    
    -- Status changed to overdue
    IF OLD.status != 'overdue' AND NEW.status = 'overdue' THEN
      INSERT INTO student_events (
        school_id,
        student_id,
        event_type,
        event_subtype,
        event_timestamp,
        title,
        title_ar,
        description,
        related_entity_type,
        related_entity_id,
        metadata,
        status,
        severity
      )
      VALUES (
        NEW.school_id,
        NEW.student_id,
        'late_return',
        NEW.overdue_level,
        NOW(),
        'Late Return - ' || UPPER(NEW.overdue_level),
        'تأخر في العودة - ' || 
          CASE NEW.overdue_level
            WHEN 'yellow' THEN 'تحذير'
            WHEN 'orange' THEN 'عاجل'
            WHEN 'red' THEN 'حرج'
          END,
        'Expected: ' || NEW.expected_return_at::TEXT,
        'exit_request',
        NEW.id::TEXT,
        jsonb_build_object(
          'expected_return_at', NEW.expected_return_at,
          'overdue_level', NEW.overdue_level,
          'destination', COALESCE(destination_name, NEW.destination_custom)
        ),
        'alert',
        CASE NEW.overdue_level
          WHEN 'yellow' THEN 'low'
          WHEN 'orange' THEN 'medium'
          WHEN 'red' THEN 'high'
        END::TEXT
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER exit_request_event_trigger
  AFTER INSERT OR UPDATE ON exit_requests
  FOR EACH ROW
  EXECUTE FUNCTION create_exit_event();

-- Trigger function for behavior incidents
CREATE OR REPLACE FUNCTION create_behavior_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO student_events (
    school_id,
    student_id,
    event_type,
    event_subtype,
    event_timestamp,
    title,
    title_ar,
    description,
    related_entity_type,
    related_entity_id,
    actor_id,
    metadata,
    status,
    severity
  )
  VALUES (
    NEW.school_id,
    NEW.student_id,
    'behavior',
    NEW.severity_level,
    NEW.incident_time,
    CASE NEW.type
      WHEN 'positive' THEN 'Positive Behavior'
      WHEN 'negative' THEN 'Behavior Incident - ' || NEW.severity_level
    END,
    CASE NEW.type
      WHEN 'positive' THEN 'سلوك إيجابي'
      WHEN 'negative' THEN 'ملاحظة سلوكية - ' || 
        CASE NEW.severity_level
          WHEN 'level_1' THEN 'المستوى 1'
          WHEN 'level_2' THEN 'المستوى 2'
          WHEN 'level_3' THEN 'المستوى 3'
        END
    END,
    NEW.violation_type || ' - ' || NEW.violation_category,
    'behavior_incident',
    NEW.id::TEXT,
    NEW.teacher_id,
    jsonb_build_object(
      'type', NEW.type,
      'violation_type', NEW.violation_type,
      'violation_category', NEW.violation_category,
      'severity_level', NEW.severity_level,
      'period_number', NEW.period_number,
      'subject', NEW.subject
    ),
    CASE NEW.resolution_status
      WHEN 'pending' THEN 'pending'
      WHEN 'in_progress' THEN 'pending'
      WHEN 'resolved' THEN 'resolved'
    END,
    CASE NEW.severity_level
      WHEN 'level_1' THEN 'low'
      WHEN 'level_2' THEN 'medium'
      WHEN 'level_3' THEN 'high'
    END::TEXT
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER behavior_incident_event_trigger
  AFTER INSERT ON behavior_incidents
  FOR EACH ROW
  EXECUTE FUNCTION create_behavior_event();

-- Trigger function for administrative referrals
CREATE OR REPLACE FUNCTION create_admin_referral_event()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO student_events (
      school_id,
      student_id,
      event_type,
      event_subtype,
      event_timestamp,
      title,
      title_ar,
      description,
      related_entity_type,
      related_entity_id,
      actor_id,
      metadata,
      status,
      severity
    )
    VALUES (
      NEW.school_id,
      NEW.student_id,
      'admin_referral',
      'created',
      NEW.referred_at,
      'Administrative Referral',
      'إحالة إدارية',
      NEW.reason,
      'administrative_referral',
      NEW.id::TEXT,
      NEW.teacher_id,
      jsonb_build_object(
        'reason', NEW.reason,
        'behavior_record_id', NEW.behavior_record_id
      ),
      'pending',
      'high'
    );
  ELSIF TG_OP = 'UPDATE' AND OLD.arrival_status != NEW.arrival_status THEN
    -- Student arrived
    IF NEW.arrival_status = 'arrived' THEN
      INSERT INTO student_events (
        school_id,
        student_id,
        event_type,
        event_subtype,
        event_timestamp,
        title,
        title_ar,
        description,
        related_entity_type,
        related_entity_id,
        metadata,
        status
      )
      VALUES (
        NEW.school_id,
        NEW.student_id,
        'admin_referral',
        'arrived',
        NEW.arrived_at,
        'Student Arrived at Admin Office',
        'وصل الطالب إلى المكتب الإداري',
        NULL,
        'administrative_referral',
        NEW.id::TEXT,
        jsonb_build_object(
          'referred_at', NEW.referred_at,
          'arrived_at', NEW.arrived_at
        ),
        'completed'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER admin_referral_event_trigger
  AFTER INSERT OR UPDATE ON administrative_referrals
  FOR EACH ROW
  EXECUTE FUNCTION create_admin_referral_event();

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get student timeline with pagination
CREATE OR REPLACE FUNCTION get_student_timeline(
  p_student_id INTEGER,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0,
  p_event_types TEXT[] DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  event_type TEXT,
  event_subtype TEXT,
  event_timestamp TIMESTAMPTZ,
  title TEXT,
  title_ar TEXT,
  description TEXT,
  description_ar TEXT,
  status TEXT,
  severity TEXT,
  metadata JSONB,
  actor_name TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.id,
    e.event_type,
    e.event_subtype,
    e.event_timestamp,
    e.title,
    e.title_ar,
    e.description,
    e.description_ar,
    e.status,
    e.severity,
    e.metadata,
    e.actor_name
  FROM student_events e
  WHERE e.student_id = p_student_id
    AND (p_event_types IS NULL OR e.event_type = ANY(p_event_types))
  ORDER BY e.event_timestamp DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get event counts by type
CREATE OR REPLACE FUNCTION get_student_event_counts(
  p_student_id INTEGER,
  p_start_date TIMESTAMPTZ DEFAULT NULL,
  p_end_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (
  event_type TEXT,
  count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.event_type,
    COUNT(*)::BIGINT
  FROM student_events e
  WHERE e.student_id = p_student_id
    AND (p_start_date IS NULL OR e.event_timestamp >= p_start_date)
    AND (p_end_date IS NULL OR e.event_timestamp <= p_end_date)
  GROUP BY e.event_type
  ORDER BY COUNT(*) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE student_events;

COMMENT ON TABLE student_events IS 'Unified timeline of all student events across the system';
