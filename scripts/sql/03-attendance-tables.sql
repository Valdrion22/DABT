-- ============================================================================
-- DABT v2 - Supabase Schema Part 3: Attendance System
-- ============================================================================
-- Description: Scan sessions and attendance logs
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- SCAN_SESSIONS TABLE (Attendance Taking Sessions)
-- ============================================================================

CREATE TABLE scan_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Session Details
  session_name VARCHAR(255), -- e.g., "Period 1 - Math 10A"
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- Teacher & Class
  teacher_id UUID NOT NULL REFERENCES users(id),
  grade VARCHAR(10),
  section VARCHAR(10),
  subject VARCHAR(100),
  period_number INTEGER,
  
  -- Location
  room VARCHAR(50),
  location VARCHAR(100),
  
  -- Timing
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  
  -- Status
  status session_status DEFAULT 'active',
  
  -- Statistics (denormalized for performance)
  total_students INTEGER DEFAULT 0,
  present_count INTEGER DEFAULT 0,
  absent_count INTEGER DEFAULT 0,
  late_count INTEGER DEFAULT 0,
  
  -- Scanner Mode
  scan_mode VARCHAR(20) DEFAULT 'multi', -- 'single' or 'multi'
  
  -- Notes
  notes TEXT,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT scan_sessions_ended_after_started CHECK (ended_at IS NULL OR ended_at >= started_at),
  CONSTRAINT scan_sessions_counts_valid CHECK (
    present_count >= 0 AND 
    absent_count >= 0 AND 
    late_count >= 0 AND
    total_students >= 0
  )
);

COMMENT ON TABLE scan_sessions IS 'Attendance taking sessions - each time a teacher takes attendance';
COMMENT ON COLUMN scan_sessions.status IS 'active: ongoing, completed: finished, cancelled: aborted';
COMMENT ON COLUMN scan_sessions.scan_mode IS 'single: one at a time, multi: continuous scanning';

-- ============================================================================
-- ATTENDANCE_LOGS TABLE (Individual Student Attendance Records)
-- ============================================================================

CREATE TABLE attendance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Multi-Tenant
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Relationships
  session_id UUID NOT NULL REFERENCES scan_sessions(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Attendance Details
  status attendance_status NOT NULL DEFAULT 'present',
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Scanner Details
  scanned_by UUID NOT NULL REFERENCES users(id),
  scanner_location VARCHAR(100),
  scan_method VARCHAR(50) DEFAULT 'qr_code', -- qr_code, manual, nfc, etc.
  
  -- Additional Info
  notes TEXT,
  is_late BOOLEAN DEFAULT false,
  late_minutes INTEGER,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT attendance_logs_late_minutes_valid CHECK (late_minutes IS NULL OR late_minutes >= 0),
  CONSTRAINT attendance_logs_unique_student_session UNIQUE (session_id, student_id)
);

COMMENT ON TABLE attendance_logs IS 'Individual student attendance records per session';
COMMENT ON COLUMN attendance_logs.status IS 'present, absent, late, excused';
COMMENT ON COLUMN attendance_logs.scan_method IS 'How attendance was recorded: qr_code, manual, nfc';
COMMENT ON COLUMN attendance_logs.is_late IS 'Quick flag for late arrivals';

-- ============================================================================
-- INDEXES FOR ATTENDANCE TABLES
-- ============================================================================

-- Scan sessions indexes
CREATE INDEX idx_scan_sessions_school_id ON scan_sessions(school_id);
CREATE INDEX idx_scan_sessions_teacher_id ON scan_sessions(teacher_id);
CREATE INDEX idx_scan_sessions_date ON scan_sessions(session_date DESC);
CREATE INDEX idx_scan_sessions_status ON scan_sessions(status) WHERE status = 'active';
CREATE INDEX idx_scan_sessions_school_date ON scan_sessions(school_id, session_date DESC);
CREATE INDEX idx_scan_sessions_school_teacher_date ON scan_sessions(school_id, teacher_id, session_date DESC);

-- Attendance logs indexes
CREATE INDEX idx_attendance_logs_school_id ON attendance_logs(school_id);
CREATE INDEX idx_attendance_logs_session_id ON attendance_logs(session_id);
CREATE INDEX idx_attendance_logs_student_id ON attendance_logs(student_id);
CREATE INDEX idx_attendance_logs_scanned_at ON attendance_logs(scanned_at DESC);
CREATE INDEX idx_attendance_logs_status ON attendance_logs(status);
CREATE INDEX idx_attendance_logs_school_student ON attendance_logs(school_id, student_id);
CREATE INDEX idx_attendance_logs_school_scanned ON attendance_logs(school_id, scanned_at DESC);
CREATE INDEX idx_attendance_logs_late ON attendance_logs(is_late) WHERE is_late = true;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_scan_sessions_updated_at BEFORE UPDATE ON scan_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_logs_updated_at BEFORE UPDATE ON attendance_logs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Update Session Statistics
-- ============================================================================

CREATE OR REPLACE FUNCTION update_session_statistics()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the scan_session statistics when attendance_logs change
  UPDATE scan_sessions
  SET
    present_count = (
      SELECT COUNT(*) FROM attendance_logs 
      WHERE session_id = COALESCE(NEW.session_id, OLD.session_id) 
      AND status = 'present'
    ),
    absent_count = (
      SELECT COUNT(*) FROM attendance_logs 
      WHERE session_id = COALESCE(NEW.session_id, OLD.session_id) 
      AND status = 'absent'
    ),
    late_count = (
      SELECT COUNT(*) FROM attendance_logs 
      WHERE session_id = COALESCE(NEW.session_id, OLD.session_id) 
      AND status = 'late'
    ),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.session_id, OLD.session_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_session_statistics
  AFTER INSERT OR UPDATE OR DELETE ON attendance_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_session_statistics();

COMMENT ON FUNCTION update_session_statistics IS 'Automatically updates scan_session statistics when attendance_logs change';
