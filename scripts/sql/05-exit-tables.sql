-- ============================================================================
-- DABT v2 - Supabase Schema Part 5: Exit Request System
-- ============================================================================
-- Description: Student exit passes and destination management
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- EXIT_DESTINATIONS TABLE (Predefined Exit Locations)
-- ============================================================================

CREATE TABLE exit_destinations (
  id VARCHAR(50) PRIMARY KEY, -- e.g., 'clinic', 'office', 'library'
  
  -- Multi-Tenant
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Destination Details
  name_en VARCHAR(100) NOT NULL,
  name_ar VARCHAR(100) NOT NULL,
  category destination_category NOT NULL,
  
  -- Settings
  default_duration_minutes INTEGER DEFAULT 15,
  requires_approval BOOLEAN DEFAULT false,
  max_concurrent_students INTEGER DEFAULT 5,
  
  -- Display
  icon VARCHAR(50), -- Icon name for UI
  color VARCHAR(20), -- Color code for UI
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT exit_destinations_duration_valid CHECK (default_duration_minutes > 0),
  CONSTRAINT exit_destinations_max_students_valid CHECK (max_concurrent_students > 0)
);

COMMENT ON TABLE exit_destinations IS 'Predefined exit locations (clinic, office, library, etc.)';
COMMENT ON COLUMN exit_destinations.requires_approval IS 'Whether principal approval is needed';
COMMENT ON COLUMN exit_destinations.max_concurrent_students IS 'Maximum students allowed at this destination simultaneously';

-- ============================================================================
-- EXIT_REQUESTS TABLE
-- ============================================================================

CREATE TABLE exit_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Relationships
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  destination_id VARCHAR(50) NOT NULL REFERENCES exit_destinations(id),
  
  -- Request Details
  requested_by UUID NOT NULL REFERENCES users(id), -- Teacher who created request
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT,
  
  -- Approval Workflow
  status exit_status DEFAULT 'pending',
  approved_by UUID REFERENCES users(id), -- Principal who approved
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Timing
  expected_duration_minutes INTEGER DEFAULT 15,
  expected_return_at TIMESTAMPTZ,
  returned_at TIMESTAMPTZ,
  actual_duration_minutes INTEGER,
  
  -- Emergency Flag
  is_emergency BOOLEAN DEFAULT false,
  emergency_notes TEXT,
  
  -- Location Tracking
  departure_location VARCHAR(100),
  return_location VARCHAR(100),
  
  -- Notes
  notes TEXT,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT exit_requests_duration_valid CHECK (expected_duration_minutes > 0),
  CONSTRAINT exit_requests_approved_time_valid CHECK (
    approved_at IS NULL OR approved_at >= requested_at
  ),
  CONSTRAINT exit_requests_returned_time_valid CHECK (
    returned_at IS NULL OR returned_at >= requested_at
  ),
  CONSTRAINT exit_requests_approval_complete CHECK (
    (status = 'approved' AND approved_by IS NOT NULL AND approved_at IS NOT NULL) OR
    (status != 'approved')
  ),
  CONSTRAINT exit_requests_rejection_reason CHECK (
    (status = 'rejected' AND rejection_reason IS NOT NULL) OR
    (status != 'rejected')
  )
);

COMMENT ON TABLE exit_requests IS 'Student exit pass requests with approval workflow';
COMMENT ON COLUMN exit_requests.status IS 'pending → approved/rejected → returned/overdue';
COMMENT ON COLUMN exit_requests.is_emergency IS 'Emergency exits bypass normal approval workflow';
COMMENT ON COLUMN exit_requests.expected_return_at IS 'Calculated: requested_at + expected_duration_minutes';

-- ============================================================================
-- INDEXES FOR EXIT TABLES
-- ============================================================================

-- Exit destinations indexes
CREATE INDEX idx_exit_destinations_school_id ON exit_destinations(school_id);
CREATE INDEX idx_exit_destinations_category ON exit_destinations(category);
CREATE INDEX idx_exit_destinations_active ON exit_destinations(is_active) WHERE is_active = true;

-- Exit requests indexes
CREATE INDEX idx_exit_requests_school_id ON exit_requests(school_id);
CREATE INDEX idx_exit_requests_student_id ON exit_requests(student_id);
CREATE INDEX idx_exit_requests_destination_id ON exit_requests(destination_id);
CREATE INDEX idx_exit_requests_requested_by ON exit_requests(requested_by);
CREATE INDEX idx_exit_requests_approved_by ON exit_requests(approved_by);
CREATE INDEX idx_exit_requests_status ON exit_requests(status);
CREATE INDEX idx_exit_requests_requested_at ON exit_requests(requested_at DESC);
CREATE INDEX idx_exit_requests_school_status ON exit_requests(school_id, status);
CREATE INDEX idx_exit_requests_school_requested ON exit_requests(school_id, requested_at DESC);
CREATE INDEX idx_exit_requests_active ON exit_requests(status) 
  WHERE status IN ('pending', 'approved');
CREATE INDEX idx_exit_requests_overdue ON exit_requests(status, expected_return_at) 
  WHERE status = 'approved' AND returned_at IS NULL;
CREATE INDEX idx_exit_requests_emergency ON exit_requests(is_emergency) WHERE is_emergency = true;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_exit_destinations_updated_at BEFORE UPDATE ON exit_destinations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exit_requests_updated_at BEFORE UPDATE ON exit_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Calculate Expected Return Time
-- ============================================================================

CREATE OR REPLACE FUNCTION set_expected_return_time()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate expected return time if not set
  IF NEW.expected_return_at IS NULL THEN
    NEW.expected_return_at := NEW.requested_at + (NEW.expected_duration_minutes || ' minutes')::INTERVAL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_expected_return_time
  BEFORE INSERT OR UPDATE ON exit_requests
  FOR EACH ROW
  EXECUTE FUNCTION set_expected_return_time();

-- ============================================================================
-- FUNCTION: Calculate Actual Duration on Return
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_actual_duration()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate actual duration when student returns
  IF NEW.returned_at IS NOT NULL AND OLD.returned_at IS NULL THEN
    NEW.actual_duration_minutes := EXTRACT(EPOCH FROM (NEW.returned_at - NEW.requested_at)) / 60;
    NEW.status := 'returned';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_actual_duration
  BEFORE UPDATE ON exit_requests
  FOR EACH ROW
  EXECUTE FUNCTION calculate_actual_duration();

-- ============================================================================
-- FUNCTION: Mark Overdue Exit Requests
-- ============================================================================

CREATE OR REPLACE FUNCTION mark_overdue_exits()
RETURNS INTEGER AS $$
DECLARE
  v_updated_count INTEGER;
BEGIN
  -- Mark exit requests as overdue if past expected return time
  UPDATE exit_requests
  SET 
    status = 'overdue',
    updated_at = NOW()
  WHERE status = 'approved'
    AND returned_at IS NULL
    AND expected_return_at < NOW()
    AND expected_return_at IS NOT NULL;
  
  GET DIAGNOSTICS v_updated_count = ROW_COUNT;
  
  RETURN v_updated_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION mark_overdue_exits IS 'Marks approved exit requests as overdue if past expected return time. Run periodically via cron.';

-- ============================================================================
-- FUNCTION: Get Current Students at Destination
-- ============================================================================

CREATE OR REPLACE FUNCTION get_students_at_destination(
  p_school_id UUID,
  p_destination_id VARCHAR(50)
)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM exit_requests
  WHERE school_id = p_school_id
    AND destination_id = p_destination_id
    AND status = 'approved'
    AND returned_at IS NULL;
  
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_students_at_destination IS 'Returns count of students currently at a specific destination';
