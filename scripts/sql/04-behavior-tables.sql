-- ============================================================================
-- DABT v2 - Supabase Schema Part 4: Behavior Management System
-- ============================================================================
-- Description: Behavior incidents tracking and management
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- BEHAVIOR_INCIDENTS TABLE
-- ============================================================================

CREATE TABLE behavior_incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Relationships
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id), -- Teacher who logged it
  
  -- Incident Details
  type behavior_type NOT NULL, -- positive or negative
  incident_type VARCHAR(100) NOT NULL, -- e.g., "disruption", "late", "phone_use", "helping_others"
  category VARCHAR(50), -- Optional grouping
  
  -- Severity (for negative incidents)
  severity_level severity_level NOT NULL DEFAULT 'level_1',
  
  -- Description
  description TEXT NOT NULL,
  description_ar TEXT,
  
  -- Context
  incident_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  location VARCHAR(100), -- Where it happened
  period_number INTEGER, -- Which class period
  subject VARCHAR(100), -- Which subject/class
  
  -- Witnesses
  witnesses TEXT[], -- Array of witness names or IDs
  
  -- Resolution
  resolution_status resolution_status DEFAULT 'pending',
  resolution_notes TEXT,
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  
  -- Follow-up
  parent_notified BOOLEAN DEFAULT false,
  parent_notified_at TIMESTAMPTZ,
  notification_method VARCHAR(50), -- email, sms, call, meeting
  
  -- Attachments
  attachment_urls TEXT[], -- Photos, documents, etc.
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT behavior_incidents_description_not_empty CHECK (LENGTH(TRIM(description)) > 0),
  CONSTRAINT behavior_incidents_resolved_time_valid CHECK (
    resolved_at IS NULL OR resolved_at >= incident_time
  ),
  CONSTRAINT behavior_incidents_resolution_complete CHECK (
    (resolution_status = 'resolved' AND resolved_by IS NOT NULL AND resolved_at IS NOT NULL) OR
    (resolution_status != 'resolved')
  )
);

COMMENT ON TABLE behavior_incidents IS 'Positive and negative behavior incidents with resolution workflow';
COMMENT ON COLUMN behavior_incidents.type IS 'positive: good behavior, negative: violation';
COMMENT ON COLUMN behavior_incidents.severity_level IS 'level_1: minor, level_2: moderate, level_3: severe';
COMMENT ON COLUMN behavior_incidents.resolution_status IS 'pending → in_progress → resolved';
COMMENT ON COLUMN behavior_incidents.incident_type IS 'Specific type: disruption, late, phone_use, helping_others, etc.';

-- ============================================================================
-- INDEXES FOR BEHAVIOR TABLES
-- ============================================================================

CREATE INDEX idx_behavior_incidents_school_id ON behavior_incidents(school_id);
CREATE INDEX idx_behavior_incidents_student_id ON behavior_incidents(student_id);
CREATE INDEX idx_behavior_incidents_created_by ON behavior_incidents(created_by);
CREATE INDEX idx_behavior_incidents_type ON behavior_incidents(type);
CREATE INDEX idx_behavior_incidents_severity ON behavior_incidents(severity_level);
CREATE INDEX idx_behavior_incidents_resolution_status ON behavior_incidents(resolution_status);
CREATE INDEX idx_behavior_incidents_incident_time ON behavior_incidents(incident_time DESC);
CREATE INDEX idx_behavior_incidents_school_student ON behavior_incidents(school_id, student_id);
CREATE INDEX idx_behavior_incidents_school_time ON behavior_incidents(school_id, incident_time DESC);
CREATE INDEX idx_behavior_incidents_school_type ON behavior_incidents(school_id, type);
CREATE INDEX idx_behavior_incidents_pending ON behavior_incidents(resolution_status) 
  WHERE resolution_status IN ('pending', 'in_progress');
CREATE INDEX idx_behavior_incidents_incident_type ON behavior_incidents(incident_type);

-- GIN index for array searches
CREATE INDEX idx_behavior_incidents_witnesses ON behavior_incidents USING gin(witnesses);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_behavior_incidents_updated_at BEFORE UPDATE ON behavior_incidents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Update Student Risk Score
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_student_risk_score(p_student_id INTEGER)
RETURNS DECIMAL AS $$
DECLARE
  v_risk_score DECIMAL(3,2);
  v_negative_count INTEGER;
  v_positive_count INTEGER;
  v_recent_negative INTEGER;
  v_severe_count INTEGER;
  v_attendance_rate DECIMAL;
BEGIN
  -- Count negative incidents (last 90 days)
  SELECT COUNT(*) INTO v_negative_count
  FROM behavior_incidents
  WHERE student_id = p_student_id
    AND type = 'negative'
    AND incident_time >= NOW() - INTERVAL '90 days';
  
  -- Count positive incidents (last 90 days)
  SELECT COUNT(*) INTO v_positive_count
  FROM behavior_incidents
  WHERE student_id = p_student_id
    AND type = 'positive'
    AND incident_time >= NOW() - INTERVAL '90 days';
  
  -- Count recent negative (last 30 days)
  SELECT COUNT(*) INTO v_recent_negative
  FROM behavior_incidents
  WHERE student_id = p_student_id
    AND type = 'negative'
    AND incident_time >= NOW() - INTERVAL '30 days';
  
  -- Count severe incidents (last 90 days)
  SELECT COUNT(*) INTO v_severe_count
  FROM behavior_incidents
  WHERE student_id = p_student_id
    AND type = 'negative'
    AND severity_level = 'level_3'
    AND incident_time >= NOW() - INTERVAL '90 days';
  
  -- Calculate attendance rate (last 30 days)
  SELECT 
    COALESCE(
      (COUNT(*) FILTER (WHERE status = 'present')::DECIMAL / NULLIF(COUNT(*), 0)),
      1.0
    ) INTO v_attendance_rate
  FROM attendance_logs
  WHERE student_id = p_student_id
    AND scanned_at >= NOW() - INTERVAL '30 days';
  
  -- Calculate risk score (0.0 - 1.0)
  -- Higher score = higher risk
  v_risk_score := LEAST(1.0, (
    (v_negative_count * 0.1) +
    (v_recent_negative * 0.15) +
    (v_severe_count * 0.25) +
    ((1.0 - v_attendance_rate) * 0.3) -
    (v_positive_count * 0.05)
  ));
  
  -- Ensure non-negative
  v_risk_score := GREATEST(0.0, v_risk_score);
  
  RETURN v_risk_score;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION calculate_student_risk_score IS 'Calculates student risk score (0.0-1.0) based on behavior and attendance';

-- ============================================================================
-- FUNCTION: Auto-update Student Risk Score on Behavior Change
-- ============================================================================

CREATE OR REPLACE FUNCTION update_student_risk_score_on_behavior()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the student's risk score
  UPDATE students
  SET 
    risk_score = calculate_student_risk_score(COALESCE(NEW.student_id, OLD.student_id)),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.student_id, OLD.student_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_student_risk_score
  AFTER INSERT OR UPDATE OR DELETE ON behavior_incidents
  FOR EACH ROW
  EXECUTE FUNCTION update_student_risk_score_on_behavior();

COMMENT ON FUNCTION update_student_risk_score_on_behavior IS 'Automatically recalculates student risk score when behavior incidents change';
